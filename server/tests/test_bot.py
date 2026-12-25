"""Runs the real pipeline with the browser connection replaced by a stand-in. No network calls succeed here."""

import asyncio

from pipecat.frames.frames import (
    LLMFullResponseEndFrame,
    LLMFullResponseStartFrame,
    LLMTextFrame,
    TTSSpeakFrame,
)
from pipecat.processors.frame_processor import FrameProcessor
from pipecat.tests.utils import run_test

import bot
import safety
from scenarios import SCENARIOS
from sessions import SessionStore


def test_filter_blocks_unsafe_sentence_and_ends_call():
    ended = []

    async def on_end():
        ended.append(True)

    async def go():
        tokens = ["ठीक ", "है। अपना OTP ", "बताइए। ", "नमस्ते [EN", "D]"]
        down, _ = await run_test(
            bot.SafetyFilter(on_end),
            frames_to_send=[
                LLMFullResponseStartFrame(),
                *[LLMTextFrame(t) for t in tokens],
                LLMFullResponseEndFrame(),
            ],
        )
        return "".join(f.text for f in down if isinstance(f, LLMTextFrame))

    spoken = asyncio.run(go())
    assert "OTP बताइए" not in spoken and "[END]" not in spoken
    assert safety.SAFE_LINE in spoken and "नमस्ते" in spoken
    assert ended == [True]


class Passthrough(FrameProcessor):
    def __init__(self, seen=None):
        super().__init__()
        self.seen = seen

    async def process_frame(self, frame, direction):
        await super().process_frame(frame, direction)
        if self.seen is not None:
            self.seen.append(frame)
        await self.push_frame(frame, direction)


class FakeTransport:
    def __init__(self, *args):
        self.handlers = {}
        self.spoken = []

    def input(self):
        return Passthrough()

    def output(self):
        return Passthrough(self.spoken)

    def event_handler(self, name):
        def register(fn):
            self.handlers[name] = fn
            return fn

        return register


def test_bot_speaks_the_opening_and_stops_on_disconnect(monkeypatch):
    transport = FakeTransport()
    session = SessionStore().create(SCENARIOS[7])
    workers = []
    real_worker = bot.PipelineWorker

    def capture(*args, **kwargs):
        workers.append(real_worker(*args, **kwargs))
        return workers[-1]

    monkeypatch.setattr(bot, "PipelineWorker", capture)
    # The real services would open websockets, so stand-ins take their place
    monkeypatch.setattr(bot, "build_services", lambda s: (Passthrough(), Passthrough(), Passthrough()))

    async def go():
        task = asyncio.create_task(bot.run_bot(session, transport))
        await asyncio.sleep(0.5)
        await transport.handlers["on_client_connected"](transport, {})
        await workers[0].rtvi._call_event_handler("on_client_ready")
        await asyncio.sleep(0.5)
        await transport.handlers["on_client_disconnected"](transport, {})
        await asyncio.wait_for(task, 5)

    asyncio.run(go())
    said = [f.text for f in transport.spoken if isinstance(f, TTSSpeakFrame)]
    assert said == [SCENARIOS[7].opening]
    assert session.transcript == [{"speaker": "caller", "text": SCENARIOS[7].opening}]
    assert session.live is False


def test_real_services_accept_these_settings(monkeypatch):
    monkeypatch.setattr(bot.config, "SARVAM_API_KEY", "test")

    async def go():
        for scenario in SCENARIOS.values():
            bot.build_services(SessionStore().create(scenario))

    asyncio.run(go())
