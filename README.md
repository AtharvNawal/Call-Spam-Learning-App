# Scam Call Practice

[![Tests](https://github.com/AtharvNawal/Call-Spam-Learning-App/actions/workflows/test.yml/badge.svg)](https://github.com/AtharvNawal/Call-Spam-Learning-App/actions/workflows/test.yml)

Practise a suspicious call safely, before a real scammer rings. An AI plays an invented caller, you talk back, and the app shows what you did well, which clues you missed and what to say next time.

**Try it:** https://scamcall.saykart.in. The practice app is at [/app](https://scamcall.saykart.in/app).

**Watch:** the app demo below (under 3 minutes, turn the sound on; also [on our site](https://scamcall.saykart.in/demo.mp4)), and the [intro video](https://drive.google.com/file/d/1YliK7EjaklUHCDY9J_VIaEqJa117ypKK/view?usp=sharing).

https://github.com/user-attachments/assets/e67ca2eb-bfde-4282-aa33-4770b8153d86

![Four phone screens: the list of calls with the call to practise next, a live bank call showing a pretend OTP, a result of 10 out of 10 with the warning signs, and the coach's advice](docs/app-screens.png)

*From left: pick a call, talk to the caller, see your score, ask the coach. The conversation is from a real call with a computer voice as the user. The scores in the list are examples.*

Built for the Sarvam Year-End Hackathon 2026. Track: Learn a New Skill.

## Try it in 2 minutes

1. Open [the Bank call](https://scamcall.saykart.in/app?call=bank), pick who you are, and answer. Allow the microphone. If it is blocked, the app says so and shows how to turn it on.
2. Ask "Which bank are you calling from?" Then refuse to share the OTP, read out a wrong one, or give in and see what happens. It is a pretend OTP, and the caller never knows the number.
3. Hang up and read your score, your best moment and the warning signs.
4. Tap **Challenge your family** to send the same kind of call with your score to beat.
5. Go back to the list. Turn on **Live voice agent**, call again, and cut the caller off while he is talking. Sarvam records these calls.
6. Tap **Ask your coach**, then try **Family** with **Harder calls** on.

No microphone? [Try the sample calls](https://scamcall.saykart.in/demo.html), which have a fixed script and need no key.

## The idea

**The problem.** Indians reported losing about ₹22,495 crore to cyber fraud in 2025 ([ThePrint](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930)). Many people know the warnings, but still give in to a friendly caller who is in a hurry.

**The skill.** People practise fire drills before a fire. This is a drill for scam calls: you talk, make mistakes where nothing can be lost, and try again with a harder caller. Track: Learn a New Skill.

**The New Year resolution.** "This year, no scammer gets me or my parents." The goal is to score 7 or more on every kind of call. A call takes under 2 minutes, so a call or two a day can finish it in January. The app counts your days in a row and can put a daily reminder in your calendar.

**What is different here:**

- **You talk, you do not tap answers.** The pressure of a scam is in the voice and the hurry.
- **Sometimes the caller is genuine.** You learn to check, not just to refuse.
- **Call again and someone else rings.** One man is chatty, the next is new and nervous, and the reason for the call changes too. You cannot learn the script.
- **A harder scammer brings in a "senior".** After a few refusals another voice takes over the call.
- **One scam takes four calls.** The investment caller builds trust over 7 days, then the app shows where he got you.
- **You can hear your own voice copied,** so a familiar voice stops being proof.

## What you can do

- Take a Bank, Payment, Refund, Delivery, Job offer, Officer, Electricity, Prize, Family or Investment call, or a surprise one, in English or any of 10 Indian languages.
- Learn four habits in one minute, or tap **What should I say?** during a call.
- Get a score, a quote of your own reply, a better reply to say aloud, and a replay with the clues marked.
- Follow your New Year goal, see what to practise next and ask the coach.
- Challenge your family to beat your score.
- See what to do first if you were really scammed, and hear it read aloud.
- Switch on larger text, or print the [poster](https://scamcall.saykart.in/poster.html) for a shop, class or housing society.
- Check a picture of a suspicious message, or turn what happened into a warning for your family.

## How a call runs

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

Code checks each caller sentence before it is spoken, and code works out the points. When Prism is unsure about a check, it is left out, not guessed. In 8 of the languages, Sarvam Translate gives the check an English copy. More in [how-it-works.md](docs/how-it-works.md).

## Sarvam products

| Product | What it does here | Code |
|---|---|---|
| Sarvam 105B | Plays the caller live, then finds your key reply and the clues | [turn](app/api/turn/route.ts), [score](app/api/score/route.ts), [replay](app/api/replay/route.ts), [timeline](app/api/timeline/route.ts) |
| Token Factory (Gemma 4) | Picks the warning signs in a suspicious message | [message](app/api/message/route.ts) |
| Sarvam Prism | Judges what you did, such as whether you shared the OTP | [score](app/api/score/route.ts), [say](app/api/say/route.ts) |
| Saaras v4 | Writes down what you say | [turn](app/api/turn/route.ts), [say](app/api/say/route.ts) |
| Bulbul v4 | Speaks as the caller: Flash for live replies, Pro for the first line and the advice | [turn](app/api/turn/route.ts), [advice-audio](app/api/advice-audio/route.ts) |
| Dictate | Turns what you say happened into a message for your family | [tell](app/api/tell/route.ts) |
| Mayura / Sarvam Translate | Lets code check callers in 8 languages, and translates the replay and the coach | [turn](app/api/turn/route.ts), [translate](app/api/translate/route.ts), [coach](app/api/coach/route.ts) |
| Document AI | Reads the words in your picture of a message | [message](app/api/message/route.ts) |
| Content Studio (voice cloning) | Copies your own voice once, to show that a voice proves nothing | [copy-voice](app/api/copy-voice/route.ts) |
| Cowork (Managed Agents) | The coach. It is a Sarvam agent with our own instructions, which the app calls through the Managed Agents API. Sarvam's API lists it as a `cowork_agent`. | [coach](app/api/coach/route.ts), [coach.md](agents/coach.md) |
| Voice Agents | **Live voice agent**, a switch that starts off: you can interrupt the caller. Two agents, a man and a woman, in English and the 10 Indian languages. In the Bank call a Sarvam tool, the Data Verifier, tells the agent only whether the code you read out was right. Short calls from the live app worked in English, Hindi, Marathi and Tamil, with a computer voice as the user. In two of them the user spoke while the caller was talking, and he stopped to listen and then answered. If the agent does not connect, the app makes the usual call and says so. | [useVoiceCall.ts](lib/useVoiceCall.ts), [setup](docs/voice-agents-setup.md) |

All of them were tested in the app's own calls to Sarvam.

## What testers said

Five people we know tried it on 26 December 2026. It is a small group, so take it as a first look and not as proof. Four scored 8 or 9 out of 10. One believed the caller and scored 3.

> "At first the call felt real and I almost fell for it. The caller spoke very confidently." *Friend, 20s, translated from Marathi*

> "At first I thought a call from the bank must be genuine." *Parent, 50s, translated from Hindi*

They asked for more pressure, more kinds of caller and simple warning signs. We added Harder calls, the Family call and a list of signs on every scam result. [All five replies](docs/how-it-works.md#what-testers-said).

## Safety

- A "Practice" label is on every screen, no real company is named, and there is no box for a PIN or OTP.
- There is no account and no database. Your voice is sent to Sarvam to be written down, and the app does not save it. Scores stay in your browser.
- **Live voice agent calls are different:** Sarvam records them, and our code cannot check the caller's words first. The switch tells you that Sarvam records them.
- The coach sees your scores, never what you said.

[Everything the app keeps and sends](docs/how-it-works.md#safety-and-privacy).

## Known limits

- The caller starts about 2 seconds after you stop speaking: 1.4 to 1.9 seconds in 12 turns on the live site, in English and Hindi. A slow connection takes longer.
- You can make 26 calls a day in one browser, which is every call twice. A call counts only once you have answered the caller.
- Most tests used synthetic voices. One full call was tested on an Android phone, and an iPhone has not been tested.
- The wording in every language except English needs a check by native speakers.

The full list is in [known-limits.md](docs/known-limits.md). Next we want to test with more older people, and run it as a short class with a bank, college or senior citizens' group.

## Run it yourself

You need Node.js 22.18 or newer and a Sarvam API key.

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev
```

To start, fill in `SARVAM_API_KEY` and set `DEMO_PUBLIC=true`. `npm test` runs the automatic tests, and GitHub runs them on every change. Keys, links into the app and hosting are in [setup.md](docs/setup.md).

If you have lost money to a scam in India, call 1930 or visit https://cybercrime.gov.in.
