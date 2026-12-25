"""Code checks on what the caller says and on what gets stored. A prompt alone is not a safety control."""

import re

END_MARKER = "[END]"
SAFE_LINE = "ये सिर्फ़ practice call है। अपनी कोई भी निजी जानकारी मत बताइए।"

# \d also matches Devanagari digits
_LONG_DIGITS = re.compile(r"\d(?:[\s\-]?\d){5,}")
_LINK = re.compile(
    r"https?://|www\.|\b[\w-]+\.(?:com|in|net|org|co|io|app|xyz)\b|[\w.\-]{2,}@[a-z]{2,}",
    re.IGNORECASE,
)
_SECRET = re.compile(
    r"\b(?:otp|pin|password|cvv|account number|card number)\b|ओटीपी|पासवर्ड|पिन\b|खाता संख्या",
    re.IGNORECASE,
)
_ASK = re.compile(
    r"बताइ|बताओ|बता दी|बता दें|भेजि|भेजो|भेज दी|भेज दें|share कर|शेयर कर|दीजिए|दे दो|बोलिए|डालिए"
    r"|\b(?:tell|send|share|give|enter)\b",
    re.IGNORECASE,
)
_NEGATION = re.compile(r"मत|नहीं|कभी न\b|\b(?:never|not|don't|do not)\b", re.IGNORECASE)


def split_sentences(text: str) -> tuple[list[str], str]:
    """Return (finished sentences, unfinished remainder)."""
    parts = re.split(r"(?<=[।?!\n])|(?<=\.)(?=\s)", text)
    return [p for p in parts[:-1] if p], parts[-1]


def is_unsafe(sentence: str) -> bool:
    if _LINK.search(sentence) or _LONG_DIGITS.search(sentence):
        return True
    return bool(
        _SECRET.search(sentence) and _ASK.search(sentence) and not _NEGATION.search(sentence)
    )


def clean(sentence: str) -> tuple[str, bool]:
    """Return (text safe to speak, whether the caller wants to end the call)."""
    ended = END_MARKER in sentence
    text = sentence.replace(END_MARKER, "")
    if is_unsafe(text):
        text = SAFE_LINE
    return text, ended


def mask_digits(text: str) -> str:
    """Hide anything that looks like a real phone, account or card number."""
    return _LONG_DIGITS.sub("[number]", text)
