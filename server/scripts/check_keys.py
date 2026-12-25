"""One small request to each service. Run from server/: python -m scripts.check_keys"""

import asyncio
import base64
import time

import aiohttp
import httpx
from pipecat.transports.daily.utils import DailyRESTHelper, DailyRoomParams, DailyRoomProperties

import config
import speech


async def check(name: str, job) -> bool:
    start = time.monotonic()
    try:
        detail = await job()
        print(f"OK    {name} ({time.monotonic() - start:.2f}s) {detail}")
        return True
    except Exception as error:
        body = getattr(getattr(error, "response", None), "text", "")
        print(f"FAIL  {name}: {error} {body[:200]}")
        return False


async def main() -> None:
    use_daily = config.TRANSPORT == "daily"
    needed = ["SARVAM_API_KEY"] + (["DAILY_API_KEY"] if use_daily else [])
    missing = [n for n in needed if not getattr(config, n)]
    if missing:
        raise SystemExit(f"{' and '.join(missing)} empty. Add to server/.env and save the file.")

    headers = {"api-subscription-key": config.SARVAM_API_KEY}
    audio: list[bytes] = []

    async with httpx.AsyncClient(timeout=30, headers=headers) as client:

        async def llm():
            r = await client.post(
                "https://api.sarvam.ai/v1/chat/completions",
                json={
                    "model": config.LLM_MODEL,
                    "max_tokens": 60,
                    "messages": [{"role": "user", "content": "एक वाक्य में नमस्ते कहिए।"}],
                },
            )
            r.raise_for_status()
            return r.json()["choices"][0]["message"]["content"]

        async def tts():
            wav = await speech.speak("नहीं, मुझे नहीं चाहिए।")
            if not wav:
                raise RuntimeError("no audio returned")
            audio.append(base64.b64decode(wav))
            return f"{len(audio[0])} bytes"

        async def stt():
            r = await client.post(
                "https://api.sarvam.ai/speech-to-text",
                files={"file": ("check.wav", audio[0], "audio/wav")},
                data={"model": config.STT_MODEL, "language_code": "hi-IN"},
            )
            r.raise_for_status()
            return r.json()["transcript"]

        async def prism():
            r = await client.post(
                "https://api.sarvam.ai/v2/systemone",
                json={
                    "model": config.PRISM_MODEL,
                    "state": "नहीं, मुझे नहीं चाहिए।",
                    "questions": {"refused": {"type": "noul", "instructions": "Did they refuse?"}},
                },
            )
            r.raise_for_status()
            return f"refused={r.json()['answers']['refused']['noul']}"

        async def daily():
            async with aiohttp.ClientSession() as http:
                helper = DailyRESTHelper(daily_api_key=config.DAILY_API_KEY, aiohttp_session=http)
                room = await helper.create_room(
                    DailyRoomParams(
                        privacy="private",
                        properties=DailyRoomProperties(exp=time.time() + 60),
                    )
                )
                await helper.delete_room_by_url(room.url)
                return "room created and deleted"

        results = [await check("Sarvam 105B", llm), await check("Bulbul", tts)]
        if audio:
            results.append(await check("Saaras", stt))
        results.append(await check("Prism", prism))
        if use_daily:
            results.append(await check("Daily", daily))

    raise SystemExit(0 if all(results) else 1)


if __name__ == "__main__":
    asyncio.run(main())
