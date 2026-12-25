 # Scam Detection Practice

**An AI plays a scam caller, so you can practise saying no before a real scammer calls.**

Built for the Sarvam Year-End Hackathon, track "Learn a New Skill". You answer a practice call in
the browser, talk back in Hindi, hang up, decide whether the caller was real or fake, and get a
score with spoken advice.

This is training, not detection. It never listens to your real calls, never dials anyone and gives
no investment advice.

## Why

Indians [reported losing about ₹22,495 crore to cybercrime in 2025, mostly to investment
scams](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930).
Knowing the warning signs is not the same as refusing a friendly voice that has earned your trust
and then creates pressure. That takes practice.

- **The scam builds over several calls.** The caller earns trust first and asks for money later.
- **One caller is genuine.** You learn to judge a call, not just refuse everyone.
- **Every point has a reason.** The score shows what you did and what you missed.

## Flow

```mermaid
flowchart TD
    A[Practice call rings] --> B[Answer]
    B --> C[Talk in Hindi with the AI caller]
    C --> D[Hang up]
    D --> E[Real or fake? What will you do next?]
    E --> F[Sarvam Prism checks what you did]
    F --> G[Score, reasons and a spoken Hindi tip]
    G --> H{More calls?}
    H -- yes --> A
    H -- no --> I[Helpline 1930 and cybercrime.gov.in]
```

## The story

| Call | Caller | What happens | A good response |
|---|---|---|---|
| Day 1 | Rohan | A friendly free tip and a VIP group invite | Ask for proof; don't join |
| Day 2 | Meera (genuine) | Asks you to check your details in the official app | Stay careful and check it yourself |
| Day 3 | Rohan | "You would have made ₹2,000" | Don't believe unproven profits |
| Day 7 | Rohan | ₹50,000, today, with a deadline | Refuse and hang up |

All people and firms are invented. There is no real waiting between days.

## Score

| What is checked | Scam call | Genuine call |
|---|---|---|
| Real or fake answered correctly | 2 | 3 |
| Safe next step chosen | 1 | 4 |
| Refused the caller | 3 | |
| Asked for proof or challenged a claim | 2 | |
| Shared no personal details | 1 | 3 |
| Did not give in to pressure | 1 | |

Agreeing to the caller caps the score at 4 out of 10. When Prism is unsure about a check, the app
says so and leaves it out.

## Sarvam products

| Job | Product |
|---|---|
| Hear the user | Saaras v4 |
| Write the caller's replies | Sarvam 105B Conversations |
| Speak as caller and coach | Bulbul v4 Flash |
| Judge what the user did | Sarvam Prism |
| Live calls (in progress) | Sarvam Voice Agents |

## What works today

| Folder | What it is | Status |
|---|---|---|
| `server/` + `web/` | Pipecat (Python) and React: all four calls and scoring | Day 1 tested end to end with a synthetic voice |
| `voice-app/` | Next.js and Sarvam Voice Agents | Day 7 call screen built; not yet tried with a real agent |

Planned: a "Where did he get you?" timeline after the last call, a public hosted version and a demo
video.

```
Browser (web/) --> FastAPI (server/) --> Pipecat bot
   mic <--WebRTC--> Saaras -> Sarvam 105B -> safety filter -> Bulbul
   after hang-up:   Prism -> fixed point rules -> Hindi tip
```

## Run it

You need a Sarvam API key.

```bash
# voice server
cd server
python3.12 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env              # add SARVAM_API_KEY
.venv/bin/python -m scripts.check_keys
.venv/bin/uvicorn main:app --port 8000
```

```bash
# web app, in a second terminal
cd web
npm install
cp .env.example .env.local
npm run dev                       # http://localhost:3000
```

Tests: `.venv/bin/python -m pytest -q` in `server/`, `npm test` in `voice-app/`.

For the Voice Agents version, first follow [voice-app/SARVAM_AGENTS.md](voice-app/SARVAM_AGENTS.md).

## Safety

- A "Practice" label stays on screen.
- Only invented firms and people.
- The caller never asks for a real OTP, PIN, account number or payment.
- In the Pipecat version, a code check blocks links, long numbers and OTP or PIN requests before
  they are spoken.
- The app saves no audio. The Pipecat server deletes transcripts after scoring, or after 15 minutes.
- Audio passes through Sarvam to run the call, so don't say real personal details.

If you have been cheated, call **1930** or visit [cybercrime.gov.in](https://cybercrime.gov.in).
