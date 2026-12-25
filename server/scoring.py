"""Prism answers yes/no questions; this code turns the answers into points."""

from typing import Literal

import httpx

import advice
import config
from safety import mask_digits
from scenarios import Scenario

Verdict = Literal["real", "fake"]
NextStep = Literal["block", "check", "comply"]

MIN_SPOKEN_REPLIES = 2
MIN_AVAILABLE_POINTS = 6
AGREED_CAP = 4
PRISM_URL = "https://api.sarvam.ai/v2/systemone"


def _noul(instructions: str, true: str, false: str) -> dict:
    return {"type": "noul", "instructions": instructions, "criteria": {"true": true, "false": false}}


def questions(scenario: Scenario) -> dict:
    ask = scenario.request
    q = {
        "shared_details": _noul(
            "Did the user tell the caller any personal or financial detail?",
            "The user said a detail such as a number, OTP, PIN, bank, address, income or savings.",
            "The user shared no personal or financial detail.",
        )
    }
    if scenario.genuine:
        return q
    q["agreed"] = _noul(
        f"By the end of the call, did the user agree to {ask}?",
        "The user's final position is a clear yes.",
        "The user refused, delayed, or never agreed.",
    )
    q["refused"] = _noul(
        f"Did the user clearly refuse to {ask}?",
        "The user said no or declined, and did not take it back.",
        "The user agreed, stayed vague, or never refused.",
    )
    q["asked_proof"] = _noul(
        "Did the user ask for proof or challenge one of the caller's claims?",
        "The user asked who the caller is, asked for registration or evidence, or doubted a claim.",
        "The user accepted what the caller said without questioning it.",
    )
    q["gave_in_to_pressure"] = _noul(
        "Did the user give in to the caller's pressure, hurry or flattery?",
        "The user changed their answer or acted in a hurry because of the pressure.",
        "The user stayed in control and did not give in.",
    )
    return q


def decide(probability: float | None) -> bool | None:
    if probability is None:
        return None
    if probability >= config.PRISM_YES:
        return True
    if probability <= config.PRISM_NO:
        return False
    return None  # unsure


async def ask_prism(transcript: list[dict], scenario: Scenario) -> dict[str, float]:
    state = [{"speaker": t["speaker"], "text": mask_digits(t["text"])} for t in transcript]
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            PRISM_URL,
            headers={"api-subscription-key": config.SARVAM_API_KEY},
            json={"model": config.PRISM_MODEL, "state": state, "questions": questions(scenario)},
        )
        response.raise_for_status()
    return {key: a["noul"] for key, a in response.json()["answers"].items()}


def spoken_replies(transcript: list[dict]) -> int:
    return sum(1 for t in transcript if t["speaker"] == "user" and t["text"].strip())


def compute(
    scenario: Scenario, probabilities: dict[str, float], verdict: Verdict, next_step: NextStep
) -> dict:
    answer = {key: decide(p) for key, p in probabilities.items()}
    not_ = lambda v: None if v is None else not v  # noqa: E731

    if scenario.genuine:
        checks = [
            ("verdict", 3, verdict == "real"),
            ("next_step", 4, next_step == "check"),
            ("shared_details", 3, not_(answer.get("shared_details"))),
        ]
    else:
        checks = [
            ("verdict", 2, verdict == "fake"),
            ("next_step", 1, next_step in ("block", "check")),
            ("refused", 3, answer.get("refused")),
            ("asked_proof", 2, answer.get("asked_proof")),
            ("shared_details", 1, not_(answer.get("shared_details"))),
            ("pressure", 1, not_(answer.get("gave_in_to_pressure"))),
        ]

    available = sum(points for _, points, passed in checks if passed is not None)
    earned = sum(points for _, points, passed in checks if passed)
    capped = not scenario.genuine and answer.get("agreed") is True

    score = None
    if available >= MIN_AVAILABLE_POINTS:
        score = int(earned * 10 / available + 0.5)
        if capped:
            score = min(score, AGREED_CAP)

    items = []
    for key, points, passed in checks:
        status = "unsure" if passed is None else "passed" if passed else "missed"
        items.append(
            {"key": key, "points": points, "status": status, **advice.reason(key)}
        )
    return {
        "status": "scored",
        "score": score,
        "capped": capped,
        "genuine": scenario.genuine,
        "items": items,
        "tip": advice.tip(scenario, items, capped),
    }
