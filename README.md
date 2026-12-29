<div align="center">

<a href="https://scamcall.saykart.in/app?lang=en&call=bank"><img src="docs/readme/call.svg" width="100%" alt="A practice call plays by itself. Bank KYC Team rings and says: your account will stop today, please tell me the OTP. You ask which bank it is and say you will not share it. You stayed safe, 10 out of 10."></a>

<h1><img src="docs/logo.png" width="36" alt="" align="top"> Scam Call Practice</h1>

**Practise the call before a scammer makes it.**

An AI caller rings you and you talk back. Then you see which clues you missed and what to say next time.<br>
Works in English and 10 Indian languages, built on Sarvam from the first ring to the score.

<a href="https://scamcall.saykart.in/app?lang=en&call=bank"><img src="docs/readme/answer.svg" height="55" alt="Answer the call"></a>
<a href="https://scamcall.saykart.in/demo.html"><img src="docs/readme/no-mic.svg" height="55" alt="No mic? See a sample call"></a>
<a href="https://scamcall.saykart.in/demo.mp4"><img src="docs/readme/watch.svg" height="55" alt="Watch the demo"></a>

[Website](https://scamcall.saykart.in) · [How a call runs](#how-a-call-runs) · [How Sarvam is used](#sarvam-products) · [What testers said](#what-testers-said)

<a href="#sarvam-products"><img src="docs/badges/105b.svg" height="22" alt="Sarvam 105B: plays the caller"></a>
<a href="#sarvam-products"><img src="docs/badges/saaras.svg" height="22" alt="Saaras v4: hears you"></a>
<a href="#sarvam-products"><img src="docs/badges/bulbul.svg" height="22" alt="Bulbul v4: speaks to you"></a>
<a href="#sarvam-products"><img src="docs/badges/prism.svg" height="22" alt="Prism: checks your replies"></a><br>
<a href="#sarvam-products"><img src="docs/badges/voice-agents.svg" height="22" alt="Voice Agents: let you cut in"></a>
<a href="#sarvam-products"><img src="docs/badges/cowork.svg" height="22" alt="Cowork: coaches you"></a>
<a href="#sarvam-products"><img src="docs/badges/document-ai.svg" height="22" alt="Document AI: reads messages"></a>
<a href="#sarvam-products"><img src="docs/badges/more.svg" height="22" alt="and 4 more: Sarvam products"></a>

<a href="https://github.com/AtharvNawal/Call-Spam-Learning-App/actions/workflows/test.yml"><img src="https://github.com/AtharvNawal/Call-Spam-Learning-App/actions/workflows/test.yml/badge.svg?branch=main" height="22" alt="Tests"></a>
<img src="docs/badges/next.svg" height="22" alt="Next.js: 16">
<img src="docs/badges/typescript.svg" height="22" alt="TypeScript: 6">
<img src="docs/badges/node.svg" height="22" alt="Node: 22.18+">
<img src="docs/badges/languages.svg" height="22" alt="languages: 11">
<a href="https://scamcall.saykart.in/app"><img src="docs/badges/live.svg" height="22" alt="Vercel: live"></a>

</div>

## Would you spot it?

Three lines from our sample calls. Guess "scam" or "genuine" first, then click.

<details>
<summary><b>"Your account will stop today. Please tell me the OTP."</b></summary>
<br>

**Scam.** A bank never asks for your OTP, and he is rushing you. Ask which bank it is. He will not say.

</details>

<details>
<summary><b>"There is nothing to pay. You can check it in your app."</b></summary>
<br>

**Genuine.** He asks for no money, code or details, and he is happy for you to check. In the app some callers are genuine, so you learn to check and not just to refuse.

</details>

<details>
<summary><b>"Scan this code and enter your PIN to get the money."</b></summary>
<br>

**Scam.** You never need a PIN to receive money. Scanning a code and entering your PIN is how you pay.

</details>

Reading it is easy. Saying it to a friendly voice in a hurry is the hard part. **Pick who calls you:**

<p align="center">
<a href="https://scamcall.saykart.in/app?lang=en&call=bank"><img src="docs/readme/call-bank.svg" height="47" alt="Bank call"></a>
<a href="https://scamcall.saykart.in/app?lang=en&call=pay"><img src="docs/readme/call-pay.svg" height="47" alt="Payment call"></a>
<a href="https://scamcall.saykart.in/app?lang=en&call=ref"><img src="docs/readme/call-ref.svg" height="47" alt="Refund call"></a>
<a href="https://scamcall.saykart.in/app?lang=en&call=del"><img src="docs/readme/call-del.svg" height="47" alt="Delivery call"></a>
<a href="https://scamcall.saykart.in/app?lang=en&call=job"><img src="docs/readme/call-job.svg" height="47" alt="Job offer call"></a><br>
<a href="https://scamcall.saykart.in/app?lang=en&call=case"><img src="docs/readme/call-case.svg" height="47" alt="Officer call"></a>
<a href="https://scamcall.saykart.in/app?lang=en&call=pow"><img src="docs/readme/call-pow.svg" height="47" alt="Electricity call"></a>
<a href="https://scamcall.saykart.in/app?lang=en&call=win"><img src="docs/readme/call-win.svg" height="47" alt="Prize call"></a>
<a href="https://scamcall.saykart.in/app?lang=en&call=fam"><img src="docs/readme/call-fam.svg" height="47" alt="Family call"></a>
<a href="https://scamcall.saykart.in/app?lang=en&call=inv"><img src="docs/readme/call-inv.svg" height="47" alt="Investment call"></a>
</p>

## What it looks like

![Four phone screens: the start screen, a live bank call with a pretend OTP, a result of 10 out of 10 with the warning signs, and the coach's advice](docs/app-screens.png)

*From left: start a call, talk to the caller, see your score, ask the coach. The conversations here and below are from real calls, with a computer voice as the user. The coach was given example scores.*

Built for the Sarvam Year-End Hackathon 2026 by team Satyam. Track: Learn a New Skill. It uses [11 Sarvam products](#sarvam-products) and works in English and 10 Indian languages.

## Try it in 1 minute

| Do this | You should see |
|---|---|
| Open [the app](https://scamcall.saykart.in/app), tap **Student**, then **Start your first call** | Your phone rings: "Bank KYC Team" |
| Answer and ask, **"Which bank is this?"** | He goes on, but never gives a name |
| When he says he has sent an OTP, read out a wrong one: **"2 1 8 1"** | He says it did not work. He is told only that it was wrong, never the real number |
| Tap **Hang up** | A score, your best line, and "You gave a wrong code, so he got nothing" |

**Have one more minute?** Go back to the list, turn on **Live voice agent**, tap **Bank** and cut him off while he talks. He stops and listens. Sarvam records these calls.

No microphone, or in a quiet office? Tap through [a sample call](https://scamcall.saykart.in/demo.html). It is only a sample: the caller follows a fixed script, and you cannot talk to him.

## The demo

https://github.com/user-attachments/assets/28f79d49-bc0e-4835-987e-5c7bff142797

There is also an [intro video](https://drive.google.com/file/d/1YliK7EjaklUHCDY9J_VIaEqJa117ypKK/view?usp=sharing).

## What makes it different

- **You talk, you do not tap answers.** The pressure of a scam is in the voice and the hurry.
- **You can cut him off.** With the live voice agent he stops, stumbles and starts again, like a person.
- **A wrong code gives him nothing.** The caller never knows the OTP on your screen. Code checks what you read out and tells him only right or wrong.
- **Call again and someone else rings.** One man is chatty, the next is new and nervous, and the reason for the call changes too. You cannot learn the script.
- **Sometimes the caller is genuine.** You learn to check, not just to refuse.
- **One scam takes four calls.** The investment caller builds trust over 7 days, then the app shows where he got you.
- **A harder scammer brings in a "senior".** After a few refusals another voice takes over the call.
- **You can hear your own voice copied,** so a familiar voice stops being proof.

![Four more phone screens: the caller told that a code did not work, the replay with the clues marked, warning signs found in a message, and a result in Hindi](docs/app-screens-2.png)

*From left: a wrong code, the replay with its clues, a message checked for warning signs, and a result in Hindi.*

## Why we made this

> "For the last 7 days I have been getting scam calls myself. They say they are from a bank and want me to verify with an OTP. I work in tech, so I know what they are doing. Our parents, grandparents and many students do not. I want them to learn it here, before a real call comes." *Aditya, from our team, December 2026*

He is not the only one getting these calls, and for some people they end badly. In October 2026 an 80-year-old retired banker in Panchkula got a call. A man who said he was from Mumbai Police told him his name was in a money laundering case. He knew the banker's Aadhaar number, threatened him with arrest and told him to stay at home. The banker and his wife lost ₹1.18 crore, the savings of a lifetime, which they had kept for their son, who has a disability ([Free Press Journal](https://www.freepressjournal.in/india/digital-arrest-scam-80-year-old-retired-banker-loses-118-crore-saved-for-son-with-disability)).

It does not take a big story. In 2023 a caller told an elderly man in Bhayandar that ₹11 was due on his electricity bill. He lost ₹2.45 lakh ([Free Press Journal](https://www.freepressjournal.in/amp/mumbai/mira-bhayandar-electricity-bill-fraud-cases-return-as-elderly-man-duped-of-245-lakh)).

They could be our own parents or grandparents. We made this app so that the first time someone hears a call like that, it is only practice. Try one call, then hand the phone to someone at home.

## The idea

**The problem.** Indians reported losing about ₹22,495 crore to cyber fraud in 2025 ([ThePrint](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930)). Many people know the warnings, but still give in to a friendly caller who is in a hurry.

**The skill.** People practise fire drills before a fire. This is a drill for scam calls: you talk, make mistakes where nothing can be lost, and try again with a harder caller.

**The New Year resolution.** "This year, no scammer gets me or my parents." The goal is to score 7 or more on every kind of call. A call takes about a minute and never more than two, so a call or two a day can finish it in January. The app counts your days in a row and can fill in a daily reminder in Google Calendar, which you save yourself.

## What you can do

- Take a Bank, Payment, Refund, Delivery, Job offer, Officer, Electricity, Prize, Family or Investment call, or a surprise one, in English or any of 10 Indian languages.
- Learn four habits in one minute, or tap **What should I say?** during a call.
- Get a score, a quote of your own reply, a better reply to say aloud, and a replay with the clues marked. Hanging up before you answer a scammer is safe, but gets no score.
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
| Sarvam Prism | Judges what you did, such as whether you questioned the caller | [score](app/api/score/route.ts), [say](app/api/say/route.ts) |
| Saaras v4 | Writes down what you say | [turn](app/api/turn/route.ts), [say](app/api/say/route.ts) |
| Bulbul v4 | Speaks as the caller: Flash for live replies, Pro for the first line and the advice | [turn](app/api/turn/route.ts), [advice-audio](app/api/advice-audio/route.ts) |
| Dictate | Turns what you say happened into a message for your family | [tell](app/api/tell/route.ts) |
| Mayura / Sarvam Translate | Lets code check callers in 8 languages, and translates the replay and the coach | [turn](app/api/turn/route.ts), [translate](app/api/translate/route.ts), [coach](app/api/coach/route.ts) |
| Document AI | Reads the words in your picture of a message | [message](app/api/message/route.ts) |
| Content Studio (voice cloning) | Copies your own voice once, to show that a voice proves nothing | [copy-voice](app/api/copy-voice/route.ts) |
| Cowork (Managed Agents) | The coach. It is a Sarvam agent with our own instructions, which the app calls through the Managed Agents API. Sarvam's API lists it as a `cowork_agent`. | [coach](app/api/coach/route.ts), [coach.md](agents/coach.md) |
| Voice Agents | **Live voice agent**, a switch that starts off: you can interrupt the caller. Two agents, a man and a woman, in English and the 10 Indian languages. In the Bank call a Sarvam tool, the Data Verifier, tells the agent only whether the code you read out was right. Short calls from the live app worked in English, Hindi, Marathi and Tamil, with a computer voice as the user. In two of them the user spoke while the caller was talking, and he stopped to listen and then answered. If the agent does not connect, the app makes the usual call and says so. | [useVoiceCall.ts](lib/useVoiceCall.ts), [setup](docs/voice-agents-setup.md) |

All of them were tested in the app's own calls to Sarvam.

## Where the warning signs come from

The app shows this link under the warning signs after a scam call. We checked these on 27 December 2026.

| Call | What the page says | Source |
|---|---|---|
| Bank | Never share an OTP or PIN, even with bank staff | [RBI](https://www.rbi.org.in/scripts/FS_PressRelease.aspx?prid=53185) |
| Refund | A QR code is scanned to pay, not to receive money | [NPCI](https://npci.org.in/what-we-do/upi/upi-safety-shield) |
| Delivery | The "update your address" parcel message is fake | [PIB Fact Check](https://www.newsonair.gov.in/govt-debunks-sms-from-india-post-asking-people-to-update-their-address) |
| Job offer, Prize | A real employer does not ask for money, and a prize that needs a fee is a trap | [RBI booklet](https://www.rbi.org.in/Scripts/FS_PressRelease.aspx?prid=53372), sections 12 and 13 |
| Officer | Callers pose as officials and ask for money to close a "case" | [PIB, Home Ministry](https://pib.gov.in/PressReleasePage.aspx?PRID=2020570) |
| Family | Hang up and ring your relative on the number you already have | [Gujarat Police](https://gujaratcybercrime.org/Fake_Identity_Fraud_Awareness.pdf) |
| Investment | Doubt guaranteed returns, sellers not registered with SEBI, and "act now" | [SEBI](https://investor.sebi.gov.in/spot-any-scam.html) |

We found no official page for the Payment and Electricity calls, so the app shows no link there.

## Reaching people offline

Many people who need this will never search for an app. So there is an [A4 poster](https://scamcall.saykart.in/poster.html) to print for a housing society, shop or class, in English, Hindi and Marathi. Scan the code to practise. The three tips and the 1930 helpline help even without a phone in hand.

![The poster in English, Hindi and Marathi: a QR code for the app, three tips for a call from an unknown number, and the 1930 helpline](docs/poster.png)

## What testers said

Five people we know tried it on 26 December 2026. It is a small group, so take it as a first look and not as proof. Four scored 8 or 9 out of 10. One believed the caller and scored 3.

> "At first the call felt real and I almost fell for it. The caller spoke very confidently." *Friend, 20s, translated from Marathi*

> "At first I thought a call from the bank must be genuine." *Parent, 50s, translated from Hindi*

They asked for more pressure, more kinds of caller and simple warning signs. We added Harder calls, the Family call and a list of signs on every scam result. [All five replies](docs/how-it-works.md#what-testers-said).

On 27 December a friend finished a Bank call on his Android phone without any help and gave no OTP. He noticed that the caller's first words were cut off, so the next day we [changed how a call starts](docs/how-it-works.md#a-first-word-that-went-missing).

On 28 December an office colleague could hear the caller only with the phone held close. Calls are now [louder on phones, with a Speaker button](docs/how-it-works.md#a-caller-too-quiet-to-hear) in Chrome on Android.

The same day, people who opened the sample call thought it was the whole app. Every screen of it now says "Sample call", and it has a button that opens the real app.

Someone who tried a call in Malayalam that day liked how well it understood casual speech, but the caller kept repeating himself after a clear no. He now [tries something else in every reply](docs/how-it-works.md#a-caller-who-said-the-same-thing-again) and gives up after a few refusals.

## Phones, tablets and computers

| Checked | How |
|---|---|
| Screen sizes | Every screen measured at 25 sizes in English, from a 320 px phone to a 2560 px monitor, upright and on its side, with normal and larger text. The other 10 languages at 10 sizes |
| Real phones | Calls taken on an Android phone and on an iPhone. On the iPhone the calls and screens worked without a problem |
| Browsers | Chrome's engine, and WebKit, the engine Safari uses, at iPhone and iPad sizes. Firefox 162 on a computer: 8 main screens at 10 iPhone and iPad sizes, and calls |
| Calls on different devices | 48 test calls, all passed: 8 kinds of phone, tablet and laptop, both kinds of call, in the engines of Chrome, Safari and Firefox. The device, the microphone and the caller were stand-ins |
| Speaker button | Chrome on Android, where a page can choose between the loudspeaker and the earpiece. Tested with a stand-in phone in a browser, not yet on a real one |
| Accessibility | Lighthouse gave the app 100 for accessibility, best practices and SEO, on a test copy. A screen reader starts at the heading of each new screen |
| Opened inside another app | Where Instagram or another app gives no microphone, the screen says to open the page in Chrome or Safari and has a button that copies the link |

## Safety

- A "Practice" label is on every screen, no real company is named, and there is no box for a PIN or OTP.
- There is no account and no database. Your voice is sent to Sarvam to be written down, and the app does not save it. Scores stay in your browser.
- **Live voice agent calls are different:** Sarvam records them, and our code cannot check the caller's words first. The switch tells you that Sarvam records them.
- The coach sees your scores, never what you said.
- The app never downloads a file to your device.

In plain words: our [privacy page](https://scamcall.saykart.in/privacy.html), in English, Hindi and Marathi. In detail: [everything the app keeps and sends](docs/how-it-works.md#safety-and-privacy).

## Known limits

- Sarvam lists Voice Agents at [under 500 ms](https://www.sarvam.ai/products/conversational-agents). On our live site, from the user's last word to the caller's first sound, we measured about 1.7 seconds (8 answers, timed on 28 December). When spoken over, he stopped within 500 ms in the two calls we timed. In the usual calls he answers in 1.4 to 1.9 seconds, timed over 12 turns in English and Hindi. A slow connection takes longer.
- You can make 26 calls a day in one browser, which is every call twice. A call counts only once you have answered the caller.
- Most tests used synthetic voices. Full calls with real voices were taken on an Android phone and an iPhone, by a few people so far.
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
