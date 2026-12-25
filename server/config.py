import os

from dotenv import load_dotenv

load_dotenv()


def _int(name: str, default: int) -> int:
    return int(os.getenv(name) or default)


SARVAM_API_KEY = os.getenv("SARVAM_API_KEY", "")
DAILY_API_KEY = os.getenv("DAILY_API_KEY", "")
# "webrtc" connects the browser straight to this server; "daily" relays through Daily
TRANSPORT = os.getenv("TRANSPORT") or "webrtc"
STUN_SERVER = "stun:stun.l.google.com:19302"
ALLOWED_ORIGINS = [
    o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",") if o.strip()
]
MAX_CALL_SECONDS = _int("MAX_CALL_SECONDS", 150)
MAX_CALLS_PER_VISITOR_PER_DAY = _int("MAX_CALLS_PER_VISITOR_PER_DAY", 20)
MAX_CONCURRENT_CALLS = _int("MAX_CONCURRENT_CALLS", 6)
TRUST_PROXY = os.getenv("TRUST_PROXY") == "1"
PRISM_YES = float(os.getenv("PRISM_YES") or 0.70)
PRISM_NO = float(os.getenv("PRISM_NO") or 0.30)

LLM_MODEL = "sarvam-105b-conversations"
STT_MODEL = "saaras:v4"
TTS_MODEL = "bulbul:v4-flash"
PRISM_MODEL = "sarvam-prism"
COACH_VOICE = "aarti_hi_customer"
