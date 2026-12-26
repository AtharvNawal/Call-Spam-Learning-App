# Scam Call Practice

Practise a suspicious call safely, before a real scammer rings. An AI plays an invented caller, you talk back, and the app shows what you did well, which clues you missed and what to say next time.

**Try it:** https://scamcall.saykart.in. The practice app is at [/app](https://scamcall.saykart.in/app).

**Watch:** the app demo below (2 minutes, turn the sound on; also in [full quality](https://drive.google.com/file/d/1fd3ex28_YpGMyipFYYotOc42_ysYOu6t/view?usp=sharing)), and the [intro video](https://drive.google.com/file/d/1YliK7EjaklUHCDY9J_VIaEqJa117ypKK/view?usp=sharing).

https://github.com/user-attachments/assets/bd927b55-3ab1-4c85-b787-3aebe29d4ba9

Built for the Sarvam Year-End Hackathon 2026. Track: Learn a New Skill.

> **Status, 26 December 2026:** all calls work using Saaras, Sarvam 105B and Bulbul directly. The Voice Agents path is built but has **not** yet been run with a real agent.

## How a call runs

- **With agent IDs set:** Sarvam Voice Agents runs the call.
- **Without them:** the app takes turns itself. Saaras writes down what you said, Sarvam 105B replies, and Bulbul speaks it. The caller cannot be interrupted while speaking, and [safety.ts](lib/safety.ts) checks every caller sentence first. Code: [directAgent.ts](lib/directAgent.ts), [turn route](app/api/turn/route.ts).

## The problem

Indians reported losing about ₹22,495 crore to cyber fraud in 2025, mainly in investment scams ([ThePrint](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930)). Many people know the warnings about scams, but still give in when a friendly caller builds trust and then creates pressure. Reading advice is not the same as practising what to say. It is training, not detection: the app never listens to real calls, dials anyone or gives investment advice.

## What you can do

1. Practise as a student, shop owner or retired person. The app starts in English, and a button at the top of every screen changes it to any of the 22 scheduled Indian languages. During a call, the call rings again in the new one.
2. Take a Bank, Payment, Refund, Delivery, Family or Investment call. The caller may be genuine or a scammer. Turn on "Harder calls" and scammers push more.
3. Talk. A pretend OTP, payment or QR card appears when the caller asks for it.
4. Get a score, a quote of your own reply, a better reply you can say aloud and the warning signs of that scam.
5. Replay the call with its clues marked, and hear any line or the whole call again. The four-call investment story ends with "Where did he get you?".
6. See what to practise next. The app picks your weakest call, then one you have not tried. "Ask your coach" explains what is going well and which habit to build.
7. Share a picture of your score, or send the link to your family.

## Languages

| Group | Languages | How the call works |
|---|---|---|
| Written by hand | English, Hindi, Marathi | Everything in that language. The safety and OTP checks have patterns for each one. |
| Own voice | Bengali, Gujarati, Kannada, Malayalam, Odia, Punjabi, Tamil, Telugu | Sarvam 105B replies and Bulbul speaks in the language. Each reply is also translated to English and checked. If that check fails, the caller says a fixed safe line instead. |
| Related voice | Assamese, Dogri, Kashmiri, Konkani, Maithili, Nepali, Sanskrit, Sindhi, Urdu | Bulbul has no voice for these. The reply is written and checked in English, translated, and read by a Bengali, Marathi or Hindi voice, so the accent is different. |
| Text caller | Bodo, Manipuri, Santali | No Bulbul voice reads these clearly. You speak, and the caller's words appear on the screen. |

In all but the first group, what you say is written down in your language and also in English. The score, clues and timeline are worked out from the English. The app's own words in these 20 languages are **machine translated**, and the app says so. They are in [lib/lang](lib/lang), one file each. The groups are set in [languages.ts](lib/languages.ts) and the voices in [server.ts](lib/server.ts).

## Sarvam products

| Product | Job | Code | Tested against the API |
|---|---|---|---|
| Saaras v4 | Writes down everything you say in the call, and the better reply you practise | [turn](app/api/turn/route.ts), [say](app/api/say/route.ts) | Yes |
| Sarvam 105B Conversations | Plays the caller | [turn](app/api/turn/route.ts) | Yes |
| Bulbul v4 Flash | Speaks the caller's live replies, which must be quick | [turn](app/api/turn/route.ts) | Yes |
| Bulbul v4 Pro | Performs the caller's first line, some with a feeling, and the advice. Flash takes over if Pro is busy | [server.ts](lib/server.ts), [turn](app/api/turn/route.ts), [advice-audio](app/api/advice-audio/route.ts) | Yes |
| Prism | Checks what you did, and your spoken reply | [score](app/api/score/route.ts), [say](app/api/say/route.ts) | Yes |
| Sarvam 105B | Picks your key reply, the clues and the timeline | [score](app/api/score/route.ts), [replay](app/api/replay/route.ts), [timeline](app/api/timeline/route.ts) | Yes |
| Sarvam Translate | The caller's words in 12 languages, the English check in 8 more, and "Read in English" on the replay | [turn](app/api/turn/route.ts), [translate](app/api/translate/route.ts) | Yes |
| Document AI | Reads the picture you add to "Check a message" | [message](app/api/message/route.ts) | Yes |
| Token Factory (Gemma 4) | Picks the warning signs in that message from a fixed list of six | [message](app/api/message/route.ts), [signs.ts](lib/signs.ts) | Yes |
| Dictate | Turns what you say after a call into a tidy message for your family | [tell](app/api/tell/route.ts) | Yes |
| Voice cloning (part of Content Studio) | Copies your own voice once, to show how easy it is | [copy-voice](app/api/copy-voice/route.ts) | Yes |
| Managed Agents (Sarvam 105B) | The coach: reads your scores and says what to work on. Its instructions are in [coach.md](agents/coach.md) | [coach route](app/api/coach/route.ts), [coach.ts](lib/coach.ts) | Yes |
| Voice Agents | Optional: runs the live call instead of the first three | [useVoiceCall.ts](lib/useVoiceCall.ts), [proxy route](app/api/sarvam/%5B...path%5D/route.ts) | Not yet |

The coach is an agent we made on Sarvam's agent service. Sarvam's API lists it as both a `managed_agent` and a `cowork_agent`. We do not use the Cowork app itself.

## Beyond the call

- **Check a message.** Add a picture of a message or letter. The app lists the warning signs it finds and quotes the words that show them. It never says a message is safe.
- **Hear your voice copied.** Read one line, and a computer says a fixed warning in your voice. You cannot choose the words. You must first confirm that the voice is yours.
- **Warn your family.** After a call, say what happened. The app writes it as a message you can send.

## What testers said

Five people we know tried the app on 26 December 2026. It is a small group, so take it as a first look and not as proof. Four scored 8 or 9 out of 10. One believed the caller and scored 3. Hindi and Marathi answers are translated.

| Tester | Language | Score | What they said | What we did |
|---|---|---|---|---|
| Parent, 50s | Hindi | 9 | "The website is easy to understand. I liked practising calls about bank fraud and OTPs." Asked for bigger, easier instructions. | The first screen now explains the app in larger text. |
| Parent, 50s | Marathi | 8 | "It was very good that I can practise in Marathi. Sometimes it was hard to tell if a call was real or a scam." Asked for simple warning signs. | The result now lists the warning signs of that scam. |
| Parent, 50s | Hindi | 3 | "At first I thought a call from the bank must be genuine. I was trusting what the caller said." | The same list says plainly that a bank never asks for your OTP. |
| Friend, 20s | English | 8 | "It feels more useful than just reading about scams because you actually get to respond to a caller." Asked for more kinds of scam and caller. | Added a call from a "cousin" on a new number. |
| Friend, 20s | Marathi | 8 | "At first the call felt real and I almost fell for it. The caller spoke very confidently." Asked for more urgency and pressure. | Added "Harder calls". |

## How the score works

| On a scam call | Points |
|---|---|
| Did not do the risky thing | 4 |
| Questioned the story or asked for proof (left out if you hung up safely without asking) | 3 |
| Was not rushed, or ended the call | 2 |
| Shared no real details | 1 |

Doing the risky thing caps the score at 4 out of 10. A check Prism is unsure about is left out. Hanging up on a scammer safely is worth 10 out of 10, even without a word. Genuine calls get feedback and no score. The points are worked out in [scoring.ts](lib/scoring.ts).

## Setup

You need Node.js 22.18 or newer and a Sarvam API key.

```bash
git clone https://github.com/AtharvNawal/Call-Spam-Learning-App.git
cd Call-Spam-Learning-App
npm install
cp .env.example .env.local   # then fill it in
node --env-file=.env.local scripts/check-prism.mjs
npm test
npm run dev
```

Only `SARVAM_API_KEY` and `DEMO_ACCESS_CODE` are needed. The coach also needs an agent on your own Sarvam account: create one with the text in [agents/coach.md](agents/coach.md) and set `SARVAM_COACH_AGENT_ID`. To use Voice Agents for the calls, also follow [docs/voice-agents-setup.md](docs/voice-agents-setup.md). Then open `http://localhost:3000/app?code=YOUR_DEMO_ACCESS_CODE`.

The landing page is in [landing-page/](landing-page/README.md). [A script](scripts/add-landing-page.mjs) copies it in before each build, and it opens at `/`. It can also run by itself, with its own install, lint and build.

### Who can use it

| Variable | Effect |
|---|---|
| `DEMO_PUBLIC=true` | Anyone can start without a code. A wrong code is still refused. The default is `false`. |
| `DEMO_ACCESS_CODE` | People with this code get a higher request limit. |
| `DEMO_ENABLED=false` | Stops the demo for everyone. |

One address can make 90 requests in 10 minutes without a code, or 300 with it. The count is kept in each server's memory. Vercel can run several servers and restart them, so there the limit is best effort only. It slows casual overuse but is not real protection for the credits.

### Links into the app

| Add to the address | Effect |
|---|---|
| `?lang=en`, `hi`, `ta` and so on | Starts in that language. The codes are in [languages.ts](lib/languages.ts). |
| `?call=bank`, `pay`, `ref`, `del`, `fam` or `inv` | Rings that call once a profile is chosen. `inv` opens day 1 of the investment story. |
| `?code=...` | Uses the access code |
| `?order=fixed` | Sets the order of genuine and scam calls |

Join them with `&`, for example `/app?lang=hi&call=bank`. Any other value is ignored.

### Host it on Vercel

One project hosts both. Leave Root Directory empty, set the Production Branch to `prod-lpg`, and add the variables in [.env.example](.env.example). Leave the four Voice Agents IDs empty, because that path is untested. [vercel.json](vercel.json) runs the server in Mumbai (`bom1`).

## Known limits

- Every call type was tested in English and Hindi, and Bank in Marathi, with synthetic voices. Family also had one short call in Tamil. "Harder calls" were tested on Bank and Family only. Real voices have had only a short test, and a noisy room none.
- In 94 test turns the caller usually started about 3 seconds after the speaker stopped, and one turn in ten took more than 4.
- The Voice Agents path is untested.
- Bank was tested in the 20 newer languages with synthetic voices, once handled safely and once not, and Delivery in Telugu, Nepali and Bodo. Those voices read translated lines, so real speakers may be understood less well, above all in Kashmiri. For Bodo, Manipuri and Santali the test gave the app the user's words as text, so understanding real speech in them is untested.
- The wording in every language except English needs a check by native speakers.
- Sarvam's pay-as-you-go plan allows 60 translations a minute. Each turn in the 20 newer languages uses one, so about 12 people can be in such calls at once.
- Voice Agents, if set up, is used for English, Hindi and Marathi only.
- "Check a message" can miss a sign or show one that is not there. It was tested with made-up messages only.
- Voice copies are made in 12 languages. The others hear the warning in Hindi, Marathi or English.
- Bulbul v4 Pro is in limited access and refused some requests when we sent six at once. The caller's voices in Tamil, Telugu, Kannada, Malayalam and Odia work on Flash only, so those calls use Flash throughout. Their advice uses Pro in Tamil, Telugu and Kannada.
- There is no background call-centre sound.
- The 12-calls-a-day limit is per browser and easy to bypass. The per-address limit is best effort on Vercel. With `DEMO_PUBLIC=true`, the off switch is the only firm way to stop use.
- Scores are kept in the browser. The rest is held in memory, so reloading the page starts again. A reload during a call offers that call again.
- On a physical phone, one call has been tested, on Android with Chrome. Not yet tested on an iPhone or in Safari.

## Safety

- A "Practice" label stays on every screen and card.
- No real bank, app or company names. The QR card is a drawing that does not scan.
- There is no box for typing a PIN or OTP.
- Audio is never written to disk or a database. Each thing you say in a call or when you practise a reply is sent to Sarvam to be written down.
- The clips of the last call stay in the browser's memory so you can hear it again. They are not uploaded again, and they go when the next call starts or the page closes.
- A picture for "Check a message" is made smaller in the browser, which also drops its stored place and time, and is then sent to Sarvam to be read. The app tells you first to cover names, account numbers and OTPs. It cannot check that you did.
- A voice recording for "Hear your voice copied" goes to Sarvam in one request. The app never asks Sarvam to save the voice, and never keeps it. The app cannot check that the voice is yours.
- The server does not log transcripts, messages or pictures.
- Saved scores hold only the call type, the score and which check was missed. They stay in the browser, and "Clear my scores" deletes them. If you ask the coach, the last 20 are sent to Sarvam, and the app then deletes that session. The coach is never sent what was said. Its answer is checked in code before it is shown.
- The shared picture has only the call type, score and one tip. It never has your words.
- Users cannot edit the story, prompt or firm names in the app.

If you have lost money to a scam in India, call 1930 or visit https://cybercrime.gov.in.
