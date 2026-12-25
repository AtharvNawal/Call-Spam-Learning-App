"""Calls in progress. Transcripts stay in memory only and are deleted after scoring."""

import secrets
import time
from collections import defaultdict
from dataclasses import dataclass, field

from scenarios import Scenario

TTL_SECONDS = 15 * 60
CONNECT_SECONDS = 60


@dataclass
class Session:
    id: str
    scenario: Scenario
    created: float = field(default_factory=time.time)
    transcript: list[dict] = field(default_factory=list)
    live: bool = True
    started: bool = False  # a bot has been launched for this call
    peer_id: str | None = None

    def add(self, speaker: str, text: str) -> None:
        if text and text.strip():
            self.transcript.append({"speaker": speaker, "text": text.strip()})


class SessionStore:
    def __init__(self) -> None:
        self._sessions: dict[str, Session] = {}
        self._calls: dict[str, list[float]] = defaultdict(list)

    def create(self, scenario: Scenario) -> Session:
        session = Session(id=secrets.token_urlsafe(16), scenario=scenario)
        self._sessions[session.id] = session
        return session

    def get(self, call_id: str) -> Session | None:
        self.purge()
        return self._sessions.get(call_id)

    def delete(self, call_id: str) -> None:
        self._sessions.pop(call_id, None)

    def purge(self) -> None:
        cutoff = time.time() - TTL_SECONDS
        for key in [k for k, s in self._sessions.items() if s.created < cutoff]:
            del self._sessions[key]

    def live_count(self) -> int:
        self.purge()
        # A call that never connected stops holding a line after a minute
        waiting = time.time() - CONNECT_SECONDS
        return sum(
            1 for s in self._sessions.values() if s.live and (s.started or s.created > waiting)
        )

    def allow(self, visitor: str, limit: int) -> bool:
        """Count a call against the visitor's daily cap."""
        day_ago = time.time() - 86400
        recent = [t for t in self._calls[visitor] if t > day_ago]
        allowed = len(recent) < limit
        if allowed:
            recent.append(time.time())
        self._calls[visitor] = recent
        return allowed
