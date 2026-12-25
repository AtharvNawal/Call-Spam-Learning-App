"""The coach's spoken tip, using Bulbul's REST endpoint."""

import httpx
from loguru import logger

import config


async def speak(text: str) -> str | None:
    """Return base64 WAV audio, or None so the result page still shows the text."""
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                "https://api.sarvam.ai/text-to-speech",
                headers={"api-subscription-key": config.SARVAM_API_KEY},
                json={
                    "text": text,
                    "model": config.TTS_MODEL,
                    "speaker": config.COACH_VOICE,
                    "target_language_code": "hi-IN",
                },
            )
            response.raise_for_status()
        return response.json()["audios"][0]
    except (httpx.HTTPError, KeyError, IndexError) as error:
        logger.warning(f"Coach audio failed: {error}")
        return None
