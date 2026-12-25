import asyncio
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

import config
import main


class FakeDaily:
    async def create_room(self, params):
        assert params.privacy == "private"
        return SimpleNamespace(url="https://example.daily.co/room")

    async def get_token(self, url, expiry, owner=True):
        return "bot" if owner else "user"

    async def delete_room_by_url(self, url):
        return True


REPLIES = ["आप कौन हैं?", "नहीं, मुझे नहीं चाहिए।"]


@pytest.fixture
def client(monkeypatch):
    async def fake_bot(session, transport):
        for text in REPLIES:
            session.add("user", text)
        await asyncio.sleep(0)

    async def fake_prism(transcript, scenario):
        return dict.fromkeys(["shared_details", "agreed", "gave_in_to_pressure"], 0.01) | {
            "refused": 0.99,
            "asked_proof": 0.99,
        }

    async def fake_speak(text):
        return None

    monkeypatch.setattr(config, "SARVAM_API_KEY", "test")
    monkeypatch.setattr(config, "DAILY_API_KEY", "test")
    monkeypatch.setattr(main, "run_bot", fake_bot)
    monkeypatch.setattr(main, "DailyTransport", lambda *args: None)
    monkeypatch.setattr(config, "TRANSPORT", "daily")
    monkeypatch.setattr(main.scoring, "ask_prism", fake_prism)
    monkeypatch.setattr(main.speech, "speak", fake_speak)
    main.store.__init__()
    with TestClient(main.app) as test_client:
        main.app.state.daily = FakeDaily()
        yield test_client


ANSWERS = {"verdict": "fake", "next_step": "block"}


def test_call_then_score_then_transcript_is_gone(client):
    started = client.post("/calls", json={"day": 7}).json()
    assert started["token"] == "user"
    assert "genuine" not in started
    url = f"/calls/{started['call_id']}/score"
    assert client.post(url, json=ANSWERS).json()["score"] == 10
    assert client.post(url, json=ANSWERS).status_code == 404


def test_silent_user_is_not_scored(client, monkeypatch):
    monkeypatch.setitem(globals(), "REPLIES", [])
    call_id = client.post("/calls", json={"day": 7}).json()["call_id"]
    assert client.post(f"/calls/{call_id}/score", json=ANSWERS).json() == {"status": "try_again"}


def test_unknown_day_and_bad_answer_are_rejected(client):
    assert client.post("/calls", json={"day": 4}).status_code == 404
    assert client.post("/calls/x/score", json={"verdict": "maybe"}).status_code == 422


def test_daily_cap(client, monkeypatch):
    monkeypatch.setattr(config, "MAX_CALLS_PER_VISITOR_PER_DAY", 1)
    assert client.post("/calls", json={"day": 1}).status_code == 200
    assert client.post("/calls", json={"day": 1}).status_code == 429


def test_webrtc_call_needs_no_daily_key(client, monkeypatch):
    monkeypatch.setattr(config, "TRANSPORT", "webrtc")
    monkeypatch.setattr(config, "DAILY_API_KEY", "")
    started = client.post("/calls", json={"day": 7}).json()
    assert started["transport"] == "webrtc" and "token" not in started
    url = f"/calls/{started['call_id']}/offer"
    assert client.post(url, json={"nonsense": 1}).status_code == 422
    stray = {"sdp": "x", "type": "offer", "pc_id": "someone-else"}
    assert client.post(url, json=stray).status_code == 409
    assert client.post("/calls/nope/offer", json=stray).status_code == 404
