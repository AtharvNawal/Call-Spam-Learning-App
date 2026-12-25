# Scam Call Practice

A flight simulator for scam calls: an AI caller tries to win your trust in Hindi, and you practise
questioning, refusing and hanging up. Built for the Sarvam Year-End Hackathon. It is training, not
detection: it never listens to real calls, dials anyone or gives investment advice.

## Sarvam models

| Job | Model |
|---|---|
| Hear the user | `saaras:v4` (realtime) |
| Write the caller's replies | `sarvam-105b-conversations` |
| Speak as caller and coach | `bulbul:v4-flash` |
| Judge what the user did | `sarvam-prism` |

## How it works

    React app (web/) --POST /calls--> FastAPI (server/) --> Pipecat bot
    mic <--WebRTC--> Saaras -> 105B -> safety filter -> Bulbul
    Browser --POST /calls/{id}/score--> Prism -> fixed point rules -> Hindi tip; transcript deleted

## Run it

You need a Sarvam API key, set in `server/.env`. By default the browser connects straight to the
server over WebRTC. To relay through Daily instead, set `TRANSPORT=daily` and `DAILY_API_KEY`.

    cd server
    python3.12 -m venv .venv
    .venv/bin/pip install -r requirements.txt
    cp .env.example .env              # add your Sarvam key
    .venv/bin/python -m scripts.check_keys
    .venv/bin/uvicorn main:app --port 8000

In a second terminal:

    cd web
    npm install
    cp .env.example .env.local
    npm run dev                       # http://localhost:3000

## Test

    cd server && .venv/bin/python -m pytest -q
    cd web && npm run build

Tune the Prism cut-offs (`PRISM_YES`, `PRISM_NO`) on your own transcripts:

    cd server && .venv/bin/python -m scripts.score_transcript transcripts/day7_refusal.json

## Deploy

- **web/** (React + Vite, output in `dist/`) on any static host. Set `VITE_SERVER_URL` to the server's HTTPS address.
- **server/** on a host that keeps one Python process running (calls live in memory, so use a single
  instance). Direct WebRTC needs a host that allows UDP; if yours does not, or calls fail on
  mobile data, use `TRANSPORT=daily`. Start with `uvicorn main:app --host 0.0.0.0 --port $PORT`. Set the keys,
  `ALLOWED_ORIGINS` to the web address, and `TRUST_PROXY=1` if the host sets `X-Forwarded-For`.

## Safety rules

- A "Practice" label is on every screen. All people and firms are invented.
- Caller prompts are fixed on the server; users cannot write their own scripts.
- A code check blocks links, long numbers and requests for an OTP or PIN before they are spoken.
- No audio is saved. Transcripts stay in memory and are deleted after scoring (or after 15 minutes).
- The last screen shows the 1930 helpline and cybercrime.gov.in.

Audio passes through Sarvam (and Daily, if used) to run the call, so do not say real personal details.
