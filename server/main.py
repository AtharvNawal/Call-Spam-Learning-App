"""API: start a practice call, then score it. Keys never leave this server."""

import asyncio
import time
from contextlib import asynccontextmanager

import aiohttp
import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from loguru import logger
from pipecat.transports.daily.transport import DailyParams, DailyTransport
from pipecat.transports.daily.utils import (
    DailyRESTHelper,
    DailyRoomParams,
    DailyRoomProperties,
)
from pipecat.transports.smallwebrtc.connection import IceServer
from pipecat.transports.smallwebrtc.request_handler import (
    IceCandidate,
    SmallWebRTCPatchRequest,
    SmallWebRTCRequest,
    SmallWebRTCRequestHandler,
)
from pipecat.transports.smallwebrtc.transport import SmallWebRTCTransport
from pydantic import BaseModel

import config
import scoring
import speech
from bot import AUDIO, run_bot
from scenarios import SCENARIOS
from sessions import Session, SessionStore

store = SessionStore()
tasks: set[asyncio.Task] = set()


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with aiohttp.ClientSession() as http:
        app.state.daily = DailyRESTHelper(daily_api_key=config.DAILY_API_KEY, aiohttp_session=http)
        app.state.webrtc = SmallWebRTCRequestHandler(
            ice_servers=[IceServer(urls=config.STUN_SERVER)]
        )
        yield
        await app.state.webrtc.close()
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)


app = FastAPI(lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Content-Type"],
)


class StartCall(BaseModel):
    day: int


class ScoreCall(BaseModel):
    verdict: scoring.Verdict
    next_step: scoring.NextStep


def visitor_id(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if config.TRUST_PROXY and forwarded:
        return forwarded.split(",")[-1].strip()
    return request.client.host if request.client else "unknown"


def missing_keys() -> list[str]:
    needed = ["SARVAM_API_KEY"] + (["DAILY_API_KEY"] if config.TRANSPORT == "daily" else [])
    return [name for name in needed if not getattr(config, name)]


def launch(session: Session, transport, cleanup=None) -> None:
    """Run the bot in the background for one call."""
    session.started = True

    async def run() -> None:
        try:
            await run_bot(session, transport)
        except Exception:
            logger.exception("Bot failed")
        finally:
            session.live = False
            if cleanup:
                await cleanup()

    task = asyncio.create_task(run())
    tasks.add(task)
    task.add_done_callback(tasks.discard)


async def start_daily(session: Session) -> dict:
    daily: DailyRESTHelper = app.state.daily
    lifetime = config.MAX_CALL_SECONDS + 120
    try:
        room = await daily.create_room(
            DailyRoomParams(
                privacy="private",
                properties=DailyRoomProperties(exp=time.time() + lifetime, eject_at_room_exp=True),
            )
        )
        bot_token = await daily.get_token(room.url, lifetime)
        user_token = await daily.get_token(room.url, lifetime, owner=False)
    except Exception as error:
        store.delete(session.id)
        logger.error(f"Daily room setup failed: {error}")
        raise HTTPException(502, "Could not set up the call")

    async def cleanup() -> None:
        try:
            await daily.delete_room_by_url(room.url)
        except Exception as error:
            logger.warning(f"Could not delete room: {error}")

    params = DailyParams(audio_in_enabled=True, audio_out_enabled=True)
    transport = DailyTransport(room.url, bot_token, session.scenario.caller, params)
    launch(session, transport, cleanup)
    return {"room_url": room.url, "token": user_token}


@app.get("/health")
async def health():
    return {"ok": True, "transport": config.TRANSPORT, "keys": not missing_keys()}


@app.post("/calls")
async def start_call(body: StartCall, request: Request):
    scenario = SCENARIOS.get(body.day)
    if not scenario:
        raise HTTPException(404, "Unknown call")
    if missing_keys():
        raise HTTPException(503, f"Server is missing {' and '.join(missing_keys())}")
    if store.live_count() >= config.MAX_CONCURRENT_CALLS:
        raise HTTPException(429, "All lines are busy. Try again in a minute.")
    if not store.allow(visitor_id(request), config.MAX_CALLS_PER_VISITOR_PER_DAY):
        raise HTTPException(429, "Daily practice limit reached. Come back tomorrow.")

    session = store.create(scenario)
    connection = await start_daily(session) if config.TRANSPORT == "daily" else {}

    # Never say here whether the caller is genuine.
    return {
        "call_id": session.id,
        "transport": config.TRANSPORT,
        "caller": scenario.caller,
        "max_seconds": config.MAX_CALL_SECONDS,
        **connection,
    }


def waiting_session(call_id: str) -> Session:
    session = store.get(call_id)
    if not session or not session.live or config.TRANSPORT != "webrtc":
        raise HTTPException(404, "No such call")
    return session


@app.post("/calls/{call_id}/offer")
async def offer(call_id: str, body: dict):
    """WebRTC handshake: the browser sends its offer and gets the bot's answer."""
    session = waiting_session(call_id)
    try:
        offered = SmallWebRTCRequest.from_dict(body)
    except TypeError:
        raise HTTPException(422, "Bad offer")
    # One bot per call: only the same connection may renegotiate
    if session.started and (not offered.pc_id or offered.pc_id != session.peer_id):
        raise HTTPException(409, "This call is already connected")
    if not session.started and offered.pc_id:
        raise HTTPException(409, "Unknown connection")
    session.started = True  # claimed before any await, so a second offer cannot race in

    async def on_connection(connection) -> None:
        launch(session, SmallWebRTCTransport(connection, AUDIO))

    answer = await app.state.webrtc.handle_web_request(offered, on_connection)
    session.peer_id = answer["pc_id"]
    return answer


@app.patch("/calls/{call_id}/offer")
async def ice_candidates(call_id: str, body: dict):
    session = waiting_session(call_id)
    if body.get("pc_id") != session.peer_id:
        raise HTTPException(404, "No such connection")
    try:
        candidates = [IceCandidate(**c) for c in body["candidates"]]
    except (KeyError, TypeError):
        raise HTTPException(422, "Bad candidates")
    await app.state.webrtc.handle_patch_request(
        SmallWebRTCPatchRequest(pc_id=session.peer_id, candidates=candidates)
    )
    return {"ok": True}


@app.post("/calls/{call_id}/score")
async def score_call(call_id: str, body: ScoreCall):
    session = store.get(call_id)
    if not session:
        raise HTTPException(404, "This call has expired. Please take it again.")

    # Give the bot a moment to store the last thing the user said.
    for _ in range(20):
        if not session.live:
            break
        await asyncio.sleep(0.25)

    if scoring.spoken_replies(session.transcript) < scoring.MIN_SPOKEN_REPLIES:
        store.delete(call_id)
        return {"status": "try_again"}

    try:
        probabilities = await scoring.ask_prism(session.transcript, session.scenario)
    except (httpx.HTTPError, KeyError) as error:
        logger.error(f"Prism failed: {error}")
        raise HTTPException(502, "Scoring failed. Please try again.")

    result = scoring.compute(session.scenario, probabilities, body.verdict, body.next_step)
    store.delete(call_id)  # the transcript is gone from here on
    result["tip_audio"] = await speech.speak(result["tip"])
    return result
