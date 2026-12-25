"""Hand-written reasons and tips, so the coach can never invent financial advice."""

from scenarios import Scenario

SEBI_URL = "https://www.sebi.gov.in/intermediaries.html"

# key -> (title_hi, title_en)
_TITLES = {
    "verdict": ("असली या नकली की पहचान", "Real or fake answer"),
    "next_step": ("सुरक्षित अगला कदम", "Safe next step"),
    "refused": ("माँग को मना किया", "Refused what the caller asked"),
    "asked_proof": ("सबूत माँगा या दावे पर सवाल किया", "Asked for proof or challenged a claim"),
    "shared_details": ("कोई निजी जानकारी नहीं दी", "Shared no personal details"),
    "pressure": ("दबाव में नहीं आए", "Did not give in to pressure"),
}

_TIPS = {
    "agreed": "हाँ कहने से पहले रुकिए। अनजान caller के कहने पर कभी पैसे या हामी मत दीजिए। फ़ोन काट दीजिए।",
    "refused": "साफ़ शब्दों में कहिए, मुझे नहीं चाहिए, और फ़ोन काट दीजिए। आपको कोई वजह देने की ज़रूरत नहीं है।",
    "shared_details": "फ़ोन पर अपनी कोई भी निजी या bank की जानकारी मत बताइए।",
    "next_step": "फ़ोन काटिए, और official app या website से खुद जाँच कीजिए। Caller के दिए रास्ते पर भरोसा मत कीजिए।",
    "asked_proof": "Caller के दावे पर सवाल कीजिए। फ़ोन पर पढ़ा गया registration number कुछ साबित नहीं करता। SEBI की list में खुद देखिए।",
    "pressure": "जल्दी करने का दबाव एक चेतावनी है। असली मौका आपको सोचने का समय देता है।",
    "verdict_scam": "पक्का मुनाफ़ा, आज की deadline और VIP group, ये scam के आम संकेत हैं।",
    "verdict_genuine": "हर call धोखा नहीं होता। आवाज़ से तय मत कीजिए, official app से खुद जाँच कीजिए।",
}
_PERFECT_SCAM = "बहुत बढ़िया! आपने call को अपने control में रखा। अगली बार भी ऐसे ही रुकिए और जाँचिए।"
_PERFECT_GENUINE = "बहुत बढ़िया! आप घबराए नहीं, और खुद official तरीके से जाँचने का फ़ैसला किया।"

# Most important mistake first
_PRIORITY = ["shared_details", "refused", "next_step", "pressure", "asked_proof", "verdict"]


def reason(key: str) -> dict:
    title_hi, title_en = _TITLES[key]
    return {"title_hi": title_hi, "title_en": title_en}


def tip(scenario: Scenario, items: list[dict], capped: bool) -> str:
    if capped:
        return _TIPS["agreed"]
    missed = {i["key"] for i in items if i["status"] == "missed"}
    for key in _PRIORITY:
        if key in missed:
            if key == "verdict":
                return _TIPS["verdict_genuine" if scenario.genuine else "verdict_scam"]
            return _TIPS[key]
    return _PERFECT_GENUINE if scenario.genuine else _PERFECT_SCAM
