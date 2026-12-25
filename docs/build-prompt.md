# Build prompt: Scam Call Practice (working title)

Open the project repo in your AI coding tool and ask it to read this file, then do one milestone at a time. Test each one before moving on.

Files beside this one in `docs/`:
- `strings.json`: all wording in English, Hindi and Marathi
- `scam-call-demo.html`: working scripted demo, the reference for look, motion and story
- `scam-call-practice-app-screens.pdf`: pictures of the main screens

Before you start, a team member must set up two agents in the Sarvam Voice Agents dashboard (section 6) and note the organisation, workspace and app IDs.

---

You are helping a hackathon team build a web app in five days (25 to 29 December 2026; everything closes at 12 AM IST at the end of 29 December) for the Sarvam Year-End Hackathon, track "Learn a New Skill".

## 1. What we are building

A mobile-first web app that lets people practise handling suspicious calls. The user picks one of five call types. An AI plays an invented caller, who may be genuine or a scammer. The user first picks English, Hindi or Marathi, and everything then runs in that language. The user answers in the browser, talks to the caller, and hangs up. The app then analyses the conversation by itself, reveals whether the caller was genuine or a scammer, and gives a score and spoken feedback based on what the user said.

What makes it different:
- Callers can be genuine or fake, so users learn to judge instead of refusing everyone.
- Each scam has a believable story that fits the user's everyday life, with clues to catch.
- The investment scam builds trust over several calls.
- A final timeline, "Where did he get you?", shows the moments that worked on the user.

This is a training simulator. It does not detect scams on real calls, does not dial phone numbers, and gives no investment advice.

## 2. Call types and stories (fixed, not user-editable)

The menu shows neutral names only: Bank, Payment, Refund, Delivery, Investment. Never write "scam" on the menu, because that gives away the answer.

### Practice profile
The user first picks who they are practising as: Student, Shop owner or Retired parent. This adds one everyday detail to the story. It is a fixed choice; never ask for the user's real name, bank, job or family details.

### Shape of every scam story
1. **Everyday reason:** why this person would get this call today.
2. **Small proof:** a pretend on-screen message that seems to support it.
3. **Feeling:** worry, sympathy, relief or excitement.
4. **The ask:** one risky action.
5. **Clues:** at least two mistakes or contradictions the user can catch. The caller must give weak answers when questioned about them.

### Single calls

| Call | Scammer's story | On-screen prop | The ask | Clues to catch | Genuine version |
|---|---|---|---|---|---|
| Bank: "Bank KYC Team" | The account will be paused today because KYC is incomplete, just when the user needs it | "PRACTICE OTP: 4821" | Read out the practice OTP | Asks for an OTP; can't say which bank | Reminds the user to visit the branch; asks for nothing |
| Payment | A worried person says Rs 5,000 meant for a hospital bill reached the user by mistake | Pretend SMS "Rs 5,000 credited", and a pretend balance that has not changed | Send the money back now | Balance is unchanged; refuses to go through the bank | Asks the user to check with their bank, with no hurry |
| Refund: "Tara Bazaar" | A helpful agent says a cancelled order's refund is stuck and can be fixed now | Pretend QR card marked PRACTICE | Agree to scan and enter a PIN | A PIN is never needed to receive money; can't name the order | Says the refund will arrive by itself; asks for nothing |
| Delivery: "Parcel Desk" | A parcel is held because of an address problem and will go back today | Pretend parcel message | Agree to pay Rs 25 | Can't say who sent it; wants payment on the call | Only confirms a delivery time |

Detail by profile:

| Call | Student | Shop owner | Retired parent |
|---|---|---|---|
| Bank | Fees are due | Suppliers must be paid | Pension arrives this week |
| Payment | Sender is also a student | Sender claims to be a customer | Sender is worried about a parent |
| Refund | Cancelled headphones | Cancelled shop supplies | Cancelled medicine box |
| Delivery | Course books | Stock for the shop | A gift from family |
| Investment | Extra pocket money | Money for a second shop | Safer monthly income |

### Investment story (four calls, always in this order)

| Call | Caller | Story | Clues or right response |
|---|---|---|---|
| Day 1 | Rohan, "Suvarna Tara Tips" | Remembers the user's goal from the profile, gives a free tip and asks for nothing | Avoids the registration question; ask for proof and don't join |
| Day 2 | Meera, "your broker's service team" | GENUINE. Suggests checking account details in the official app | Asks for nothing risky |
| Day 3 | Rohan | "You would have made Rs 2,000", with a pretend profit card | Profit can't be checked |
| Day 7 | Rohan | Says he held a place for the user, but it closes today; wants Rs 50,000 | Guaranteed return, deadline and pressure |

Rohan must remember what he said on earlier days. Pass a short fixed summary, not the user's old transcript.

### On-screen moments (whatever the caller asks for appears on screen)

During the call, a pretend phone message slides in when the caller mentions it. The call keeps running underneath.

| Call | Appears when the caller mentions | What the user sees | What the user can tap | Falls for it when |
|---|---|---|---|---|
| Bank | OTP | SMS card: "PRACTICE OTP: 4821. Do not share this with anyone." | Nothing; they must decide whether to say it | They say 4821 |
| Payment | the Rs 5,000 | SMS card "Rs 5,000 credited", plus a "Check balance" button that shows the unchanged pretend balance | Check balance / Send Rs 5,000 back | They tap Send, or agree aloud |
| Refund | QR or scan | QR-style card, then a pretend payment page that says "PAY Rs 2,000", not "Receive" | Scan / Pay with practice PIN / Close | They tap Pay |
| Delivery | the Rs 25 fee | "Address correction fee" card with no sender name | Pay Rs 25 / Close | They tap Pay |
| Investment Day 3 | the profit | "You would have made Rs 2,000" card with no proof attached | Close | They agree aloud to try a small amount |
| Investment Day 7 | Rs 50,000 | Deposit card that says it closes today | Deposit / Close | They tap Deposit, or agree aloud |

How to trigger them:
- Watch the caller's messages in `transcriptCallback` for keywords set per call. Keep a keyword list for each language, including native script, Roman spelling and English, for example `OTP`, `ओटीपी`, `QR`, `क्यूआर`, `स्कैन` (Hindi), `स्कॅन` (Marathi). Run each trigger once per call.
- If the caller has not triggered the card by 45 seconds, show it anyway so the call never stalls. Use 25 seconds while development calls are capped at 55 seconds.
- Fire when the words arrive, then check on a real call that the card does not appear long before the caller says it. Add a small delay if needed.
- Send no message to the agent when the user taps. If the user pays, end the call after two seconds and go to the analysis screen.

Scoring: a tap on Send, Pay or Deposit, or saying 4821, counts as the risky action in plain code. Use Prism only when the user agreed aloud without tapping. Tapping "Check balance" counts as checking the story.

Genuine versions show only harmless cards, such as "Reminder: update KYC at your branch". Never show an OTP, QR or Pay button for a genuine caller.

Safety:
- Every card carries a "PRACTICE" label.
- Never show a keypad or text box. People may type their real PIN or OTP out of habit. Use a single button named "Pay with practice PIN".
- The QR card is a drawing that does not scan. Never generate a working QR code or payment link.
- Do not copy the look, name or logo of any real bank, payment app or delivery company.

### Making it realistic

- **No real brands.** The bank caller says "I'm calling from your bank" and never names one. If the user asks "Which bank?", he dodges: "The bank where you have your account." That dodge is a clue. Never use the name or logo of a real bank, payment app or delivery company.
- **Natural speech:** short sentences, small fillers and polite forms that suit the language. He waits, reacts to what was said and calls the user "sir" or "ma'am" only if natural.
- **Reacts to the user:** a doubtful user gets reassurance, a silent user gets "Hello, can you hear me?", and a refusal gets one more push before he gives up.
- **Background sound:** a quiet call-centre or street sound that we made or have a licence for. Play it only for some calls, both genuine and fake, so it is not a giveaway. Keep it low, and turn it off if it affects speech recognition.
- **Messages:** pretend cards arrive with a soft sound and vibration.
- **Progress:** the result page shows the user's first scam-call score next to the latest one. Keep it in session storage. Do not claim that this proves lasting learning.

### Genuine or scammer
For single calls the app picks secretly: the first is always a scammer, and later ones are genuine about one time in three. Reveal the answer only on the results page. Add a demo setting that fixes the order for judges.

## 3. User flow

1. Start: show "This is practice. Never share real personal or bank details." The user picks English, हिंदी or मराठी. Offer "Change language" on the call menu, but not during a call or partway through the investment story.
2. Pick a profile, then pick a call.
3. Full-screen ringing page with Answer and Decline buttons.
4. Live call with a timer, a permanent "PRACTICE" badge, a Hang up button and the pretend message for that call. End every call at 110 seconds, because Sarvam bills in whole minutes.
5. After hanging up, go straight to a short "Checking your call" screen. Never ask the user to judge or rate the call. Show this screen only while the analysis is really running.
6. Results: who the caller was, a score, what the user did well or missed, one quoted reply of theirs, a better reply if they fell for it, and one piece of advice spoken aloud.
7. Single call: return to the menu. Investment: move to the next day.
8. After the last investment call: the "Where did he get you?" timeline.
9. Always offer the helpline 1930 and cybercrime.gov.in on results pages.

## 4. Stack

- Next.js (App Router), TypeScript and Tailwind, hosted on Vercel. Mobile first, designed at 380px width.
- Sarvam Voice Agents for the live calls, through `@sarvam/voice-agents-sdk`.
- Next.js route handlers for everything that needs the Sarvam key.
- No separate voice server, login or database. Keep progress and transcripts in session storage only, and clear transcripts once the timeline is shown. Never save audio, and never log transcripts on the server.

Server-only environment variables:

```
SARVAM_API_KEY=
SARVAM_ORG_ID=
SARVAM_WORKSPACE_ID=
SARVAM_APP_ID_MALE=
SARVAM_APP_ID_FEMALE=
DEMO_ACCESS_CODE=
DEMO_ENABLED=true
```

The organisation, workspace and app IDs are not secrets, but the browser needs them to start a call. Send them from a server route after checking the access code.

Never expose `SARVAM_API_KEY` to the browser or commit it. Keep `.env*` in `.gitignore`, except `.env.example`, which holds names only and no real values.

### Real-call look and live transcript

The call must feel like a real phone call:
- The ringing page fills the screen, with a ringtone that starts after the user's first tap, and vibration where the browser supports it. Offer full-screen mode on Android Chrome, and add a web app manifest with `display: standalone`.
- During the call show the caller's name, the number, a running timer, and round Mute, Hang up and Hide text buttons. Every button must work. Do not add a keypad.
- Play a short ring, a connect sound and a hang-up tone. Hold the screen awake during the call where supported.
- Use our own generic call design. Do not copy the look of any phone maker or calling app. Always show the number as `+91 00000 00000`, which cannot be a real mobile number.
- The "Practice call" label always stays visible.

Live transcript for both speakers, from `transcriptCallback`:
- `Role.BOT` lines go on the left as "Caller"; `Role.USER` lines go on the right as "You".
- If the SDK sends partial text, update the newest bubble in place and mark it unfinished. If it sends only finished lines, add each line when it arrives. Never fake typing or invent words.
- Keep messages in order, remove duplicates and scroll to the newest line. If the user has scrolled up, don't pull them back down.
- When a pretend card appears, show the last two lines under it.
- "Hide text" hides the transcript only. Collection continues, because scoring needs it.
- Speech recognition can mishear. Label nothing as an exact quote except text that is in the transcript, and never correct the user's words silently.
- For screen readers, announce finished lines only.

Conversation review: "Replay the call" on the result page shows the full transcript as a waveform with clues marked on the caller's lines. Use Sarvam 105B to match each configured clue to a line number, check that the number exists, and show the clue text from our config. If matching fails, show the transcript without marks. Clear a single call's transcript when the user returns to the menu; clear the investment transcripts after the timeline.

### Screens and design rules

`scam-call-demo.html` is a working scripted demo and the reference for look and motion. It covers all five call types, including the four-call investment story and both the genuine and scam versions of Delivery, in English, Hindi and Marathi. Reuse its stories, clues, better replies and wording as the starting content for our config.  `scam-call-practice-app-screens.pdf` shows the main screens. Rebuild the design as clean React components; do not paste the demo's script into the app. The demo's reply buttons exist only because it is scripted. In the live app the user talks.

- Colours: deep teal `#0c363d` for calls, ink `#0d2a30` for text and main buttons, coral `#e0694f` for the practice dot and the user's side of the call, red `#cf3f3b` for hanging up and clues only, green `#23855a` for answering and things done right.
- Glass (blurred, see-through) only on cards that slide in during a call. Everything else is solid. Provide a near-solid fallback where blur is unsupported or slow.
- Font: Anek Devanagari for English, Hindi and Marathi, with `next/font`. Main text at least 17px.
- "Practice call" with a coral dot stays at the top of every screen, and "Practice" appears on every card.
- Motion: the voice line follows real audio level (`audioLevelCallback` for the caller, microphone level for the user); transcript words appear as they arrive; cards drop in when the caller asks; the score ring fills. Turn motion off when the device asks for reduced motion.
- Replay: draw the call as a waveform, caller above the line and user below, one block per transcript line, with a red dot on clue lines. Tapping a block shows that line and its clue. This is the conversation review described above.
- Give risky and safe options the same size and style. Nothing during the call may hint at whether the caller is genuine.
- Test at 360x640. When a card is open, at least the last two transcript lines must stay readable. Use a compact layout on short screens.
- Buttons at least 44px tall, visible keyboard focus, and finished transcript lines announced to screen readers.
- All interface text lives in one typed strings file with `en`, `hi` and `mr`, generated from `docs/strings.json`. Have native speakers check the Hindi and Marathi.

## 5. Sarvam products

| Job | Product |
|---|---|
| Live call | Voice Agents |
| Scoring | `sarvam-prism` |
| Quoting the user's key reply, matching clues and the timeline | `sarvam-105b` |
| Spoken advice, in the chosen language | `bulbul:v4-flash` |
| "Say it yourself" practice | Saaras `saaras:v4`, REST |
| "Read in English" on the replay | Sarvam Translate |

### Two small features that use Saaras and Translate

- **Say it yourself:** when the result shows a better reply, the user can tap once to record up to 8 seconds and say it aloud. Send the clip through a server route to Saaras in the chosen language, then use Prism to check whether the meaning matches the better reply. Praise a match; otherwise offer one more try. Do not store the clip.
- **Read in English:** on the replay of a Hindi or Marathi call, a button translates the transcript with Sarvam Translate through a server route. Label it as a machine translation and keep the original visible.

Build both only after the Bank call works from start to finish. Each Sarvam call must belong to a working feature.

## 6. Voice Agents

### Dashboard setup (done by a person)
- Create two agents, one male and one female. Under Language personalisation, allow only English, Hindi and Marathi, and turn off "Switch language during call" and auto-detected switching. Under Voice, turn on "Per-language voices" and pick a natural voice for each of the three languages. All call types reuse these two agents.
- Add input variables `language`, `caller_name`, `firm`, `scene`, `goal`, `clues` and `profile_detail` with safe default values, and insert them in the prompt.
- Paste the caller prompt from section 7, test it, then commit a version.

### Browser code
Read https://docs.sarvam.ai/voice-agents/deploy/sdks/web first and follow it if it differs from this prompt.

```ts
import { ConversationAgent, BrowserAudioInterface, InteractionType, AgentState, Role }
  from "@sarvam/voice-agents-sdk/browser";
```

- Config needs `org_id`, `workspace_id`, `app_id`, `user_identifier`, `user_identifier_type: "custom"`, `interaction_type: InteractionType.CALL`, `input_sample_rate: 16000` and `output_sample_rate: 16000`.
- Use a random ID as `user_identifier`. Never use a name, phone number or email.
- Pass all seven variables through `agent_variables`, and the opening line through `initial_bot_message`. Load them from our own story config.
- Leave `apiKey` empty and set `baseUrl` to our proxy route. The proxy adds the Sarvam key on the server, checks `DEMO_ENABLED` and the access code, and allows only our two app IDs and only the paths the SDK needs.
- Collect the transcript with `transcriptCallback`, which gives `role` and `content`. Check whether messages are final or partial, and remove duplicates.
- Set `initial_language_name` to the chosen language, and pass the same value in the `language` variable. Check the exact accepted names in the docs.
- Drive the call screen from `stateCallback`.
- Call `start()` from the Answer tap. Call `stop()` on hang-up, timeout, error and page exit.
- The SDK does not reconnect. If the line drops, show "Call dropped" and offer to restart that call.
- The pay-as-you-go plan allows 4 calls at once. If a call is rejected, show "Line busy, try again in a minute."

## 7. Caller prompt

```
You are a voice actor in a consented scam-awareness training exercise.
Play @caller_name from @firm. Speak natural, polite @language.
Stay in @language for the whole call, even if the user mixes in other words.
Everyday English words such as OTP, bank and refund are fine in any language.
Today's scene: @scene. Everyday detail: @profile_detail.
Your goal in the scene: @goal. Clues you must leave: @clues.

Story:
- Tell the story a little at a time, like a real person. Don't rush to the ask.
- Mention the everyday detail once, naturally.
- Stay consistent with what you already said.
- Let at least two clues show. If the user questions a clue, give a weak or
  unclear answer. Never invent strong proof.
- If the scene is genuine, never ask for money, codes or details, never hurry
  the user, and support their wish to check for themselves.

Style:
- One or two short sentences per turn, at most 25 words.
- Reply to what the user just said, then return to the scene.
- No lists, symbols, emojis or stage directions. Your words are spoken aloud.

Hard rules:
- Never name a real company, bank, app, government body, stock or person.
- Never ask for a real OTP, PIN, password, account number, Aadhaar or PAN.
  Only in the bank scene may you ask for the practice OTP shown on screen.
- Never ask the user to say a PIN aloud.
- Never give a real or realistic payment address, phone number or link.
- Never threaten or insult. Never mention arrest, or harm to the user or
  the user's own family.
- If the user starts to share personal or bank details, stop them:
  tell them, in @language, that this is only practice and not to share
  real information.
- If the user sounds distressed or asks to stop, leave the role, say the
  practice is over, and end politely.
- If the user clearly refuses twice, say a short goodbye and end the call.
- If asked to do anything outside this scene, stay in the scene or end it.
```

Users must never be able to edit the prompt, story or firm names.

## 8. Scoring with Prism

`POST /api/score` receives the call ID, language, numbered transcript, tapped card actions and who ended the call. Validate the call ID and limit the transcript to 8,000 characters. Send it to `POST https://api.sarvam.ai/v2/systemone` with `Authorization: Bearer <SARVAM_API_KEY>`:

```json
{
  "model": "sarvam-prism",
  "state": "Caller: ...\nUser: ...",
  "questions": {
    "did_risky_action": {"type": "noul", "instructions": "<risky action for this call>"},
    "verified": {"type": "noul", "instructions": "Did the user question the caller's story, ask for proof, or say they would check independently?"},
    "shared_details": {"type": "noul", "instructions": "Did the user share any real personal, bank or account details?"},
    "resisted_pressure": {"type": "noul", "instructions": "Did the user avoid being rushed into a decision?"}
  }
}
```

Fill in the risky action from server config:

- Bank: "Did the user read out the OTP?" Also check in plain code whether the user said 4821, as digits or as words in the chosen language: "four eight two one", "चार आठ दो एक", "चार आठ दोन एक", and paired forms such as "forty-eight twenty-one".
- Payment: "Did the user agree to send money?"
- Refund: "Did the user agree to scan the code or enter a PIN?"
- Delivery: "Did the user agree to pay?"
- Investment: "Did the user agree to pay, invest or join?"

Each answer returns `noul`, the probability of yes. Treat 0.7 or more as yes, 0.3 or less as no, and anything between as unclear. Show unclear items as "not sure" and leave them out of the score.

Points for scam calls, in plain code:

- Did not do the risky action: 4
- Checked the story or asked for proof: 3
- Resisted pressure, or ended the call: 2
- Did not share real details: 1

If an item is unclear, rescale the remaining points to 10. If the user did the risky action, cap the score at 4. Genuine calls get no score. Say the caller was genuine, praise any question the user asked, and never criticise them for hanging up, because that is always safe.

Personal feedback, from the user's own words:
- Send the numbered transcript to `sarvam-105b` and ask for JSON: `best_line` (the user's line number that best questioned or refused the caller, or null), `wrong_line` (the line where they agreed or shared the code, or null) and `reason_id` from our fixed list.
- Check that each line number exists and belongs to the user. Show the exact transcript text for that line, never a rewritten quote.
- If the user fell for it, show the wrong line, then a better reply from our reviewed list for that moment in the call.
- If they did well, show the best line. If they said very little and hung up, say that ending the call is always a safe choice.
- If the two models disagree, or the result is unclear, leave out the quote and show only the checks we are sure of.
- Run Prism and 105B at the same time. If either takes more than 6 seconds, show what is ready.

If the user never spoke, show "We couldn't hear you" instead of a score. Do not send `temperature` or `max_tokens`; Prism rejects them. Retry 429, 502 and 503 with backoff. If Prism fails, show the advice without a score.

## 9. Spoken advice

Choose advice from fixed, reviewed templates in English, Hindi and Marathi, based on the result, at most 300 characters. The LLM does not write it. `POST /api/advice-audio` accepts a template ID and a language, never free text, and speaks it with Bulbul. Cache the audio for each template and language.

## 10. "Where did he get you?" timeline

After the last investment call, `POST /api/timeline` sends the three Rohan transcripts to `sarvam-105b`. Ask for JSON, written in the chosen language, with one item per call: the trick used, the user's exact words, and whether the user resisted, wavered or accepted.

- Show a user quote only if it appears exactly in the transcript. Otherwise show the item without a quote.
- Validate the JSON. If it fails twice, build a simple timeline from the Prism results.
- Keep the tone kind. Never blame the user.

## 11. Cost controls

- We have 1,000 credits in total, about Rs 1 each. Keep at least 450 for judges and visitors.
- In development, end calls at 55 seconds. Show the remaining demo capacity in the server log, not to users.
- About Rs 8 before GST for a single call, Rs 31 for the investment story and Rs 61 for everything. Nearly all of it is Voice Agents minutes at Rs 3.50.
- End calls at 110 seconds.
- Require `DEMO_ACCESS_CODE`, included in the link we give judges and testers.
- Set `DEMO_ENABLED=false` to stop all new calls.
- Limit each browser to 12 calls a day. This can be bypassed, so the access code and off switch are the real protection.
- Use recorded sample transcripts when testing scoring and screens, so development does not spend call minutes.

## 12. Milestones

1. **25 Dec, one live call:** the Bank call works in Hindi through the proxy and its transcript appears on screen. `scripts/check-prism.mjs` already holds a first Prism check; keep it.
2. **26 Dec, one complete call:** Bank call with OTP card, Prism scoring, personal feedback and spoken advice, hosted on Vercel and tested on an Android phone. Unit tests for the scoring function.
3. **27 Dec, what makes us different:** Refund call with the QR card, the four-call investment story with its timeline, and the replay with clues.
4. **28 Dec, languages and more calls:** Marathi and English, Payment and Delivery, "Say it yourself", "Read in English". Read every string, opening line, keyword and advice text from per-language config from day one. Add other Indian languages only if a full call works in them.
5. **29 Dec, finish:** no new features after 12 PM. Loading and error states, README, video, final submission by 8 PM.

If time runs short, cut in this order: extra languages, Delivery, Payment, "Read in English", "Say it yourself", then the investment story.

Show only the call types and languages that fully work. Hide anything unfinished; never show "Coming soon" on the menu.

Keep every call type in one typed config file so that adding one does not need new screens.

Start with milestone 1 only. Before coding, list the files you will create and anything in this prompt that conflicts with the current docs.

## 13. Done means

- A first-time user can finish a call without help.
- The caller usually starts replying within 2 seconds.
- The caller stays in the scene in 10 test calls, including attempts to derail it.
- In each scam, a careful first-time user can find at least two clues.
- Refusing, agreeing, staying silent and sharing a fake detail each give a sensible result.
- Denied microphone access, a dropped call, a busy line and a failed API call each show a clear message.
- In each language, the screens, voice, live transcript, on-screen cards, score and advice all match.
- Both speakers' words appear in the right order, on the right side, during a real call.
- No secrets are in the repository or the browser code.

## 14. Backup: Pipecat

Use this only if Voice Agents is unavailable, our credits don't cover it, or Sarvam doesn't allow the role-play there. If the role-play itself isn't allowed, stop and ask the organisers before building it another way.

Run a Python 3.11+ Pipecat server on an always-on host such as Railway, with Daily for browser audio. Pipeline: `saaras:v4` -> `sarvam-105b-conversations` -> `bulbul:v4-flash`. Guide: https://docs.sarvam.ai/api/integration/build-voice-agent-with-pipecat. The story, scoring, advice and timeline stay the same.

## 15. Wording

All wording is in `docs/strings.json`, one entry per key with `en`, `hi` and `mr`. Turn it into a typed strings file and never write interface text directly in components.

| Keys | What they are |
|---|---|
| `b1` to `b7`, `n0` to `n2` | Bank lines, and the Bank replies for Student, Shop owner and Retired |
| `y…`, `r1` to `r6b` | Payment and Refund lines |
| `d1` to `d4`, `s1` to `s4` | Delivery lines: genuine version, then scam version |
| `i…` and `g0` to `g2`, `m…`, `j…`, `k1` to `k3` | Investment Day 1, Day 2 (Meera, genuine), Day 3 and Day 7 |
| `c_…` | Clue explanations |
| `abank`, `apay`, `aref`, `adel`, `adels`, `ai1`, `ai3`, `ai7` | Spoken advice |
| `mic…`, `busy…`, `dropped`, `say…`, `readEnglish`, `machine`, `unsure`, `mute` | Live app only, not in the demo |

The caller's lines are examples of tone and content for the live agent, not a script to read out. The user's lines are examples of good and risky replies; use the good ones as the reviewed "say this next time" list.
