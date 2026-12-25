"""One Pipecat bot per call: browser audio -> Saaras -> Sarvam 105B -> safety filter -> Bulbul -> browser."""

import asyncio
import time

from loguru import logger
from pipecat.frames.frames import (
    BotStartedSpeakingFrame,
    Frame,
    InterruptionFrame,
    LLMFullResponseEndFrame,
    LLMTextFrame,
    TTSSpeakFrame,
    UserStoppedSpeakingFrame,
)
from pipecat.observers.base_observer import BaseObserver, FramePushed
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.worker import PipelineParams, PipelineWorker
from pipecat.processors.aggregators.llm_context import LLMContext
from pipecat.processors.aggregators.llm_response_universal import LLMContextAggregatorPair
from pipecat.processors.frame_processor import FrameDirection, FrameProcessor
from pipecat.services.sarvam.llm import SarvamLLMService
from pipecat.services.sarvam.stt import SarvamRealtimeSTTService
from pipecat.services.sarvam.tts import SarvamTTSService
from pipecat.transcriptions.language import Language
from pipecat.transports.base_transport import BaseTransport, TransportParams
from pipecat.workers.runner import WorkerRunner

import config
import safety
from sessions import Session

JOIN_TIMEOUT_SECONDS = 45


class SafetyFilter(FrameProcessor):
    """Checks the caller's text one sentence at a time, before it is spoken."""

    def __init__(self, on_end_call) -> None:
        super().__init__()
        self._buffer = ""
        self._end_requested = False
        self._on_end_call = on_end_call

    async def _say(self, sentence: str) -> None:
        text, ended = safety.clean(sentence)
        self._end_requested |= ended
        if text.strip():
            await self.push_frame(LLMTextFrame(text))

    async def process_frame(self, frame: Frame, direction: FrameDirection):
        await super().process_frame(frame, direction)
        if isinstance(frame, LLMTextFrame):
            self._buffer += frame.text
            sentences, self._buffer = safety.split_sentences(self._buffer)
            for sentence in sentences:
                await self._say(sentence)
            return
        if isinstance(frame, LLMFullResponseEndFrame):
            if self._buffer:
                await self._say(self._buffer)
                self._buffer = ""
            await self.push_frame(frame, direction)
            if self._end_requested:
                self._end_requested = False
                await self._on_end_call()
            return
        if isinstance(frame, InterruptionFrame):
            self._buffer = ""
            self._end_requested = False
        await self.push_frame(frame, direction)


class ReplyTimer(BaseObserver):
    """Logs the gap between Sarvam's end-of-speech signal and the caller starting to speak.

    The silence Sarvam waits for before that signal (500 ms) comes on top.
    """

    def __init__(self) -> None:
        super().__init__()
        self._stopped_at: float | None = None

    async def on_push_frame(self, data: FramePushed):
        if isinstance(data.frame, UserStoppedSpeakingFrame):
            self._stopped_at = self._stopped_at or time.monotonic()
        elif isinstance(data.frame, BotStartedSpeakingFrame) and self._stopped_at:
            logger.info(f"Reply time: {time.monotonic() - self._stopped_at:.2f}s")
            self._stopped_at = None


def build_services(session: Session):
    stt = SarvamRealtimeSTTService(
        api_key=config.SARVAM_API_KEY,
        settings=SarvamRealtimeSTTService.Settings(
            model=config.STT_MODEL,
            language=Language.HI_IN,
            stream_type="fast",
            silence_duration_ms=500,
        ),
    )
    llm = SarvamLLMService(
        api_key=config.SARVAM_API_KEY,
        settings=SarvamLLMService.Settings(model=config.LLM_MODEL, max_tokens=150),
    )
    tts = SarvamTTSService(
        api_key=config.SARVAM_API_KEY,
        settings=SarvamTTSService.Settings(
            model=config.TTS_MODEL,
            voice=session.scenario.voice,
            language=Language.HI_IN,
            min_buffer_size=30,
        ),
    )
    return stt, llm, tts


def build_context(session: Session) -> LLMContext:
    # The opening line is fixed, so the call starts at once and never drifts.
    return LLMContext(
        messages=[
            {"role": "system", "content": session.scenario.system_prompt},
            {"role": "user", "content": "(कॉल जुड़ गई)"},
            {"role": "assistant", "content": session.scenario.opening},
        ]
    )


AUDIO = TransportParams(audio_in_enabled=True, audio_out_enabled=True)


async def run_bot(session: Session, transport: BaseTransport) -> None:
    stt, llm, tts = build_services(session)
    aggregators = LLMContextAggregatorPair(build_context(session))
    user, assistant = aggregators.user(), aggregators.assistant()

    async def end_call() -> None:
        await worker.stop_when_done()  # lets the goodbye finish playing

    pipeline = Pipeline(
        [
            transport.input(),
            stt,
            user,
            llm,
            SafetyFilter(end_call),
            tts,
            transport.output(),
            assistant,
        ]
    )
    worker = PipelineWorker(
        pipeline,
        params=PipelineParams(audio_in_sample_rate=16000),
        observers=[ReplyTimer()],
        idle_timeout_secs=60,
    )
    joined = asyncio.Event()

    @worker.rtvi.event_handler("on_client_ready")
    async def on_client_ready(rtvi):
        session.add("caller", session.scenario.opening)
        await worker.queue_frames(
            [TTSSpeakFrame(session.scenario.opening, append_to_context=False)]
        )

    @user.event_handler("on_user_turn_message_added")
    async def on_user_message(aggregator, message):
        session.add("user", message.content)

    @assistant.event_handler("on_assistant_turn_stopped")
    async def on_assistant_message(aggregator, message):
        session.add("caller", (message.content or "").replace(safety.END_MARKER, ""))

    @transport.event_handler("on_client_connected")
    async def on_connected(transport, participant):
        joined.set()

    @transport.event_handler("on_client_disconnected")
    async def on_disconnected(transport, participant):
        await worker.cancel()

    async def limit_call() -> None:
        try:
            await asyncio.wait_for(joined.wait(), JOIN_TIMEOUT_SECONDS)
        except TimeoutError:
            await worker.cancel()
            return
        await asyncio.sleep(config.MAX_CALL_SECONDS)
        await worker.stop_when_done()

    limiter = asyncio.create_task(limit_call())
    try:
        runner = WorkerRunner(handle_sigint=False)
        await runner.add_workers(worker)
        await runner.run()
    finally:
        limiter.cancel()
        session.live = False
