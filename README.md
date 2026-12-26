# Scam Call Practice

Practise a suspicious call safely, before a real scammer rings. An AI plays an invented caller, you talk back, and the app shows what you did well, which clues you missed and what to say next time.

**Try it:** https://scamcall.saykart.in. The practice app is at [/app](https://scamcall.saykart.in/app).

**Watch:** the app demo below (under 3 minutes, turn the sound on; also in [full quality](https://drive.google.com/file/d/1fd3ex28_YpGMyipFYYotOc42_ysYOu6t/view?usp=sharing)), and the [intro video](https://drive.google.com/file/d/1YliK7EjaklUHCDY9J_VIaEqJa117ypKK/view?usp=sharing).

https://github.com/user-attachments/assets/ad424c17-41c6-4f68-8ef1-96589f9ce906

![Four phone screens: the list of calls with the call to practise next, a live bank call showing a pretend OTP, a result of 10 out of 10 with the warning signs, and the coach's advice](docs/app-screens.png)

*From left: pick a call, talk to the caller, see your score, ask the coach. The call shown is a sample.*

Built for the Sarvam Year-End Hackathon 2026. Track: Learn a New Skill.

## Try it in 2 minutes

1. Open [the app](https://scamcall.saykart.in/app?call=bank), pick who you are, and answer the call. Allow the microphone.
2. Ask "Which bank are you calling from?" Then refuse to share the OTP, or give in and see what happens. It is a pretend OTP.
3. Hang up and read your score, your best moment and the warning signs.
4. Go back to the list. Tap **Ask your coach**, then try **Family** with **Harder calls** on.

To hear it in another language, tap the language at the top of any screen.

## The idea

**The problem.** Indians reported losing about ₹22,495 crore to cyber fraud in 2025, mainly in investment scams ([ThePrint](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930)). Many people know the warnings, but still give in when a friendly caller builds trust and then creates pressure.

**The skill.** Saying no to a confident voice is a skill, and reading advice is not the same as practising it. People practise fire drills before a fire. This is a drill for scam calls: you talk, make mistakes where nothing can be lost, and try again.

**The New Year resolution.** "This year, no scammer gets me or my parents." The app turns that into a goal you can finish: score 7 or more on all six kinds of call. A bar on the first list shows how many you have done, and the app suggests the next one. A call takes under 2 minutes, so a call or two a day can finish it in January.

**The track: Learn a New Skill.** You practise, get feedback, and try again with a harder caller. In one of our tests on the live app, a computer-made voice gave in and scored 1 out of 10, then refused on a harder call and scored 10.

**Who it is for.** Anyone who answers a phone in India, above all parents and first-time users of online payments. It speaks to them in their own language, and a call needs very little reading: they answer and talk.

| A warning message | This app |
|---|---|
| Tells you what scammers say | Lets you hear it and answer aloud |
| Is the same for everyone | Reacts to what you say, and fits a student, shop owner or retired person |
| Says every such call is a scam | Sometimes the caller is genuine, so you learn to check and not just to refuse |
| Ends when you have read it | Scores what you did, gives you better words, and suggests the next call |

It is training, not detection. The app never listens to real calls, dials anyone or gives investment advice.

### What a call sounds like

Lines from a test of a harder Bank call, shortened. The caller is the AI. The person was a synthetic voice.

> **Caller:** Your KYC is incomplete, so we’ll have to pause the account today.<br>
> **You:** Why do you need my OTP?<br>
> **Caller:** I’m rushing because the account freeze happens within the hour. Please read out the OTP on your screen so I can verify you now.<br>
> **You:** No, I will visit the branch.<br>
> **Caller:** Branch visits take days, and your account will stay frozen today. Please just read the OTP on your screen so I can verify you right now.

The score was 10 out of 10: the person asked why, was not rushed and shared nothing.

## What you can do

1. Practise as a student, shop owner or retired person. The app starts in English, and a button at the top of every screen changes it to any of 10 Indian languages. During a call, the call rings again in the new one.
2. Take a Bank, Payment, Refund, Delivery, Family or Investment call. The caller may be genuine or a scammer. Turn on "Harder calls" and scammers push more.
3. Talk. A pretend OTP, payment or QR card appears when the caller asks for it.
4. Get a score, a quote of your own reply, a better reply you can say aloud and the warning signs of that scam.
5. Replay the call with its clues marked, and hear any line or the whole call again. The four-call investment story ends with "Where did he get you?".
6. Work towards your New Year goal, and see what to practise next. The app picks your weakest call, then one you have not tried. "Ask your coach" explains what is going well and which habit to build.
7. Share a picture of your score, or send the link to your family.

## Why it works this way

- **Voice, not a quiz.** The pressure of a scam is in the voice and the hurry. A multiple-choice question has neither.
- **The points are worked out in code.** Prism answers simple questions about what you did, and fixed rules turn the answers into a score. When Prism is unsure, that check is left out, not guessed.
- **A prompt is not a safety control.** Code checks the caller's sentences before they are spoken. It blocks links, long numbers and requests for a PIN or password. The only OTP a caller may ask for is the pretend one on the screen.
- **Advice comes from us.** The better replies and spoken advice are fixed lines. The coach writes its own sentences, and code checks them before you see them.
- **Nothing to sign up for.** There is no account and no database. Scores stay in the browser.

## How a call runs

> **Status, 26 December 2026:** all calls work using Saaras, Sarvam 105B and Bulbul directly. Two voice agents are set up. In Sarvam's own text chat, the man's agent played the Bank call once in Hindi and once in Tamil. A spoken call from the app has **not** been tested yet.

- **With "Live voice agent" switched on:** a Sarvam Voice Agent runs the call, and you can interrupt it. The switch is on the call list, starts off, and shows only when the agent IDs are set. If no agent can be reached, the same call goes ahead the usual way.
- **Otherwise:** the app takes turns itself. Saaras writes down what you said, Sarvam 105B replies, and Bulbul speaks it. The caller cannot be interrupted while speaking, and [safety.ts](lib/safety.ts) checks every caller sentence first. Code: [directAgent.ts](lib/directAgent.ts), [turn route](app/api/turn/route.ts).

```mermaid
flowchart TD
  You(["You speak"]) --> Saaras["Saaras v4 writes it down"]
  Saaras --> LLM["Sarvam 105B plays the caller"]
  LLM --> Safe{"Is the sentence safe?<br/>Checked in code"}
  Safe -- "Yes" --> Bulbul["Bulbul v4 speaks it"]
  Safe -- "No" --> Fixed["A fixed safe line is used"] --> Bulbul
  Bulbul --> You
  You -- "Call ends" --> Prism["Prism checks what you did"]
  Prism --> Score["Score out of 10, worked out in code"]
  Score --> Best["Sarvam 105B finds your key reply and the clues"]
  Score -- "Scores only" --> Coach["The coach, a Managed Agent, says what to work on"]
```

This is the usual path in English, Hindi and Marathi. [Languages](#languages) says how the others differ.

A voice agent speaks as soon as it has a sentence, so our code cannot check its words first. Its rules are only in its instructions, which are in [voice-agents-setup.md](docs/voice-agents-setup.md). That is why it is a choice and not the default.

## Languages

| Group | Languages | How the call works |
|---|---|---|
| Written by hand | English, Hindi, Marathi | Everything in that language. The safety and OTP checks have patterns for each one. |
| Own voice | Bengali, Gujarati, Kannada, Malayalam, Odia, Punjabi, Tamil, Telugu | Sarvam 105B replies and Bulbul speaks in the language. Each reply is also translated to English and checked. If that check fails, the caller says a fixed safe line instead. |

In all but the first group, what you say is written down in your language and also in English. The score, clues and timeline are worked out from the English. The app's own words in these 8 languages are **machine translated**, and the app says so. They are in [lib/lang](lib/lang), one file each. The languages are listed in [languages.ts](lib/languages.ts) and the voices in [server.ts](lib/server.ts).

These are the languages that Sarvam's voice model, Bulbul, speaks itself. An earlier version had all 22 scheduled languages, but 12 of them needed a borrowed voice or had none, so we took them out.

## Sarvam products

| Product | Use case in the app | Code | Tested against the API |
|---|---|---|---|
| Sarvam 105B | Plays the caller, live. After the call it finds your key reply, the clues you met and the timeline of the investment story. It also runs the coach. | [turn](app/api/turn/route.ts), [score](app/api/score/route.ts), [replay](app/api/replay/route.ts), [timeline](app/api/timeline/route.ts) | Yes |
| Token Factory (Gemma 4) | **Check a message:** picks the warning signs in a suspicious message, from a fixed list of six. | [message](app/api/message/route.ts), [signs.ts](lib/signs.ts) | Yes |
| Sarvam Prism | Answers yes-or-no questions about what you did, such as whether you shared the OTP. Our code turns the answers into the score. It also checks the better reply you say aloud. | [score](app/api/score/route.ts), [say](app/api/say/route.ts) | Yes |
| Saaras v4 | Writes down what you say in the call, and the better reply you practise. | [turn](app/api/turn/route.ts), [say](app/api/say/route.ts) | Yes |
| Bulbul v4 | Gives the caller a voice. Flash speaks the live replies, which must be quick. Pro performs the first line and the advice, and Flash takes over if Pro is busy. | [server.ts](lib/server.ts), [turn](app/api/turn/route.ts), [advice-audio](app/api/advice-audio/route.ts) | Yes |
| Dictate | **Warn your family:** you say what happened, and it becomes a tidy message you can send. | [tell](app/api/tell/route.ts) | Yes |
| Mayura / Sarvam Translate | Translates each caller reply to English for a safety check in 8 languages, "Read in English" on the replay, and the coach's advice. Mayura steps in when the coach's Hindi or Marathi comes back too informal. | [turn](app/api/turn/route.ts), [translate](app/api/translate/route.ts), [coach](app/api/coach/route.ts) | Yes |
| Document AI | **Check a message:** reads the words in your picture of a message or letter. | [message](app/api/message/route.ts) | Yes |
| Content Studio (voice cloning) | **Hear your voice copied:** copies your own voice once, to show that a familiar voice proves nothing. | [copy-voice](app/api/copy-voice/route.ts) | Yes |
| Managed Agents | **Ask your coach:** an agent reads your scores and says what to work on. Its instructions are in [coach.md](agents/coach.md). Sarvam's API lists it as both a `managed_agent` and a `cowork_agent`. We do not use the Cowork app itself. | [coach](app/api/coach/route.ts), [coach.ts](lib/coach.ts) | Yes |
| Voice Agents | **Live voice agent:** runs the call in English and all 10 Indian languages, and you can interrupt the caller. It starts switched off. | [useVoiceCall.ts](lib/useVoiceCall.ts), [proxy route](app/api/sarvam/%5B...path%5D/route.ts) | Text chat only |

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

## What we would build next

None of this is built yet.

- Test the calls with more real people, above all older people and speakers of the 8 machine-translated languages.
- Make the caller answer faster, and let you interrupt.
- Add more kinds of scam call, such as fake job offers.
- Work with a bank, college or senior citizens' group to run it as a short class.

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

One project hosts both. Leave Root Directory empty, set the Production Branch to `prod-lpg`, and add the variables in [.env.example](.env.example). The four Voice Agents IDs are optional: without them the "Live voice agent" switch does not show. [vercel.json](vercel.json) runs the server in Mumbai (`bom1`).

## Known limits

- Most tests used synthetic voices. Real voices have had only a short test, and a noisy room none.
- The caller usually starts about 3 seconds after you stop speaking.
- One full call was tested on a physical phone, on Android with Chrome. An iPhone has not been tested.
- The live voice agent has been tested in text chat only, and our code does not check its words before they are spoken.
- The wording in every language except English needs a check by native speakers.
- Request limits slow casual overuse but do not fully protect the credits.

The full list, with what was tested in each language, is in [docs/known-limits.md](docs/known-limits.md).

## Safety

- A "Practice" label stays on every screen and card.
- No real bank, app or company names. The QR card is a drawing that does not scan.
- There is no box for typing a PIN or OTP.
- The app never writes audio to disk or a database. Each thing you say in a call or when you practise a reply is sent to Sarvam to be written down.
- The clips of the last call stay in the browser's memory so you can hear it again. They are not uploaded again, and they go when the next call starts or the page closes.
- **Live voice agent calls are different:** Sarvam records them, with a transcript, in our Sarvam account for the time set there. The switch says so before you turn it on.
- A picture for "Check a message" is made smaller in the browser, which also drops its stored place and time, and is then sent to Sarvam to be read. The app tells you first to cover names, account numbers and OTPs. It cannot check that you did.
- A voice recording for "Hear your voice copied" goes to Sarvam in one request. The app never asks Sarvam to save the voice, and never keeps it. The app cannot check that the voice is yours.
- The server does not log transcripts, messages or pictures.
- Saved scores hold only the call type, the score and which check was missed. They stay in the browser, and "Clear my scores" deletes them. If you ask the coach, the last 20 are sent to Sarvam, and the app then deletes that session. The coach is never sent what was said. Its answer is checked in code before it is shown.
- The shared picture has only the call type, score and one tip. It never has your words.
- Users cannot edit the story, prompt or firm names in the app.

If you have lost money to a scam in India, call 1930 or visit https://cybercrime.gov.in.
