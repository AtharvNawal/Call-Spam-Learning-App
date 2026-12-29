# How it works

More detail on the parts the [README](../README.md) keeps short. What was tested is in [known-limits.md](known-limits.md).

## A warning message and this app

| A warning message | This app |
|---|---|
| Tells you what scammers say | Lets you hear it and answer aloud |
| Is the same for everyone | Reacts to what you say, and fits a student, shop owner or retired person |
| Says every such call is a scam | Sometimes the caller is genuine, so you learn to check and not just to refuse |
| Ends when you have read it | Scores what you did, gives you better words, and suggests the next call |

## What a call sounds like

Lines from a Bank call on the live site on 27 December 2026, shortened. The caller is the AI. The person was a synthetic voice.

> **You:** I am eating lunch right now.<br>
> **Caller:** Oh, sorry about that. I'll keep it quick then. There's a small issue with your KYC, so your account will be paused today.<br>
> **You:** Tell me the truth, are you a scammer?<br>
> **Caller:** No, I'm from the bank where you have your account, really. I'm just trying to sort this out for you before those college fees need paying. Can you read out the code?<br>
> **You:** The code is 2181.<br>
> **Caller:** Hmm, that didn't work on our end. Could you take another look at the message and read it out again, please?

The caller is told only whether a code was right. He never knows the number on the screen.

## Why it works this way

- **Voice, not a quiz.** The pressure of a scam is in the voice and the hurry. A multiple-choice question has neither.
- **The points are worked out in code.** Prism answers simple questions about what you did, and fixed rules turn the answers into a score. When Prism is unsure, that check is left out, not guessed.
- **A "yes" is not an OTP.** On 28 December 2026 a tester said only "Yes" and got 0 out of 10. When we tried such calls and the caller answered "Thank you, that worked", Prism was no longer sure that the OTP had stayed secret. Now code decides first: without digits, no OTP was given. In every call except the investment story, small words such as "yes" to the caller's first line are not counted as agreeing.
- **A prompt is not a safety control.** Code checks the caller's sentences before they are spoken. It blocks links, long numbers and requests for a PIN or password. The only OTP a caller may ask for is the pretend one on the screen.
- **Advice comes from us.** The better replies and spoken advice are fixed lines. The coach writes its own sentences, and code checks them before you see them.
- **Nothing to sign up for.** There is no account and no database. Scores stay in the browser.

## The two ways a call can run

> **Status, 27 December 2026:** all calls work using Saaras, Sarvam 105B and Bulbul directly. Two voice agents are set up, and short spoken calls from the live app worked in English, Hindi, Marathi and Tamil, with a computer voice as the user. A real person's voice has not been tried with them yet.

- **With "Live voice agent" switched on:** a Sarvam Voice Agent runs the call, and you can interrupt it. The switch is on the call list, starts off, and shows only when the agent IDs are set. If no agent can be reached, it makes no sound for 8 seconds, or the line drops before you have answered, the same call goes ahead the usual way and the screen says so.
- **Otherwise:** the app takes turns itself. Saaras writes down what you said, Sarvam 105B replies, and Bulbul speaks it. To save time the reply is asked for in the first short pause, and dropped if you go on speaking ([turnEnd.ts](../lib/turnEnd.ts)). The caller cannot be interrupted while speaking, and [safety.ts](../lib/safety.ts) checks every caller sentence first. Code: [directAgent.ts](../lib/directAgent.ts), [turn route](../app/api/turn/route.ts).
- **No two calls in a row are alike:** the caller gets one of 5 manners, one of 3 versions of the story and one of 3 first lines. His manner also decides how that line ends, such as "Can you hear me?" from a nervous caller, so each kind of call can begin in 15 ways ([calls.ts](../lib/calls.ts)). Genuine callers and scammers share the manners and these endings, so they give nothing away.
- **He does not go round in circles:** the reply code directs a scammer line by line. He greets you, tells his story, and asks for what he wants by his third line. After that every reply gets another tactic: ask what worries you, give a weak excuse, talk of his senior, ask for a smaller step, offer to ring back. He is told to leave the deadline out by then. The direction stands right after your words, because the model often passed it over when it was in the instructions above. The code also counts your refusals. After four, or six in "Harder calls", he says goodbye. Every caller is also told how he began his earlier replies, so that he does not keep saying "I understand". A scammer's sentence that was said before in nearly the same words is left out, and if hardly anything remains he answers again ([calls.ts](../lib/calls.ts), [detect.ts](../lib/detect.ts)). A voice agent gets the same advice once, before the call, so there it is only a request.
- **A senior takes over in "Harder calls":** when a scammer from an office has spoken three times, he says a fixed line and hands over, and the next line comes in the other voice. The reply code picks this, not the model.
- **The Officer call frightens nobody:** the caller stays polite, names no office and never mentions arrest. Tests check the fixed lines for this.
- **What should I say?** mutes you and shows three safe things to say. They are the same for every call, so they never give away whether the caller is genuine.
- **When something is wrong, the app says so:** a notice on the call list when the microphone is blocked, with a button to turn it on where the browser has one ([AllowMic.tsx](../components/AllowMic.tsx)), "We couldn't hear you" during a call when nothing comes from the microphone, and a notice when the day's calls are used up ([limit.ts](../lib/limit.ts)).

The [README](../README.md#how-a-call-runs) has a drawing of the usual path in English, Hindi and Marathi. [Languages](#languages) says how the others differ.

A voice agent speaks as soon as it has a sentence, so our code cannot check its words first. Its rules are only in its instructions, which are in [voice-agents-setup.md](voice-agents-setup.md). That is why it is a choice and not the default.

## Languages

| Group | Languages | How the call works |
|---|---|---|
| Written by hand | English, Hindi, Marathi | Everything in that language. The safety and OTP checks have patterns for each one. |
| Own voice | Bengali, Gujarati, Kannada, Malayalam, Odia, Punjabi, Tamil, Telugu | Sarvam 105B replies and Bulbul speaks in the language. Each reply is also translated to English and checked. If that check fails, the caller says a fixed safe line instead. |

In all but the first group, what you say is written down in your language and also in English. The score, clues and timeline are worked out from the English. The app's own words in these 8 languages are **machine translated**, and the app says so. They are in [lib/lang](../lib/lang), one file each. The languages are listed in [languages.ts](../lib/languages.ts) and the voices in [server.ts](../lib/server.ts).

These are the languages that Sarvam's voice model, Bulbul, speaks itself. An earlier version had all 22 scheduled languages, but 12 of them needed a borrowed voice or had none, so we took them out.

## The sample call without a microphone

The sample looks like the app, and on 28 December people took it for the app. The front page now has one main button, which opens the app, and a small link to the sample. Every screen of the sample says "Sample call". Its first screen and its results explain the difference and link to the app.

The sample's script is fixed, so the caller's 50 lines and pieces of advice were recorded once with Bulbul v4 Pro in English, Hindi and Marathi. The page plays those files. If one does not play, the device's own voice reads the line, and if the device has none, the page says so and shows the text. Playing it sends nothing to Sarvam and needs no key.

## Tools outside the call

- **Check a message.** Add a picture of a message or letter. The app lists the warning signs it finds and quotes the words that show them. It never says a message is safe.
- **Hear your voice copied.** Read one line, and a computer says a fixed warning in your voice. You cannot choose the words. You must first confirm that the voice is yours.
- **Warn your family.** After a call, say what happened. The app writes it as a message you can send.

## How the score works

| On a scam call | Points |
|---|---|
| Did not do the risky thing | 4 |
| Questioned the story or asked for proof (left out if you hung up safely without asking) | 3 |
| Was not rushed, or ended the call | 2 |
| Shared no real details | 1 |

Doing the risky thing caps the score at 4 out of 10. In the Bank call that means reading out the code on the screen, checked in code ([detect.ts](../lib/detect.ts)). A made-up code gives the scammer nothing, so it is not counted as sharing the OTP. A check Prism is unsure about is left out. Hanging up on a scammer safely is worth 10 out of 10, even without a word. Genuine calls get feedback and no score. The points are worked out in [scoring.ts](../lib/scoring.ts).

**Hanging up early.** If you hang up before you have answered the scammer, the app says that this is safe, gives no score and offers the call again. It does not count towards the goal, and the coach is not told of it.

**Warning signs.** The result lists the signs that came up in this call first, and then the ones to watch out for. The replay marks the same ones. If the model that finds them fails, all are listed as ones to watch out for.

**Official advice.** After a scam call the warning signs end with a link to a public body's own page, such as RBI or SEBI. The links are in [sources.ts](../lib/sources.ts), and a test checks that the README lists the same ones.

## What testers said

Five people we know tried the app on 26 December 2026. It is a small group, so take it as a first look and not as proof. Four scored 8 or 9 out of 10. One believed the caller and scored 3. Hindi and Marathi answers are translated.

| Tester | Language | Score | What they said | What we did |
|---|---|---|---|---|
| Parent, 50s | Hindi | 9 | "The website is easy to understand. I liked practising calls about bank fraud and OTPs." Asked for bigger, easier instructions. | The first screen now explains the app in larger text. |
| Parent, 50s | Marathi | 8 | "It was very good that I can practise in Marathi. Sometimes it was hard to tell if a call was real or a scam." Asked for simple warning signs. | The result now lists the warning signs of that scam. |
| Parent, 50s | Hindi | 3 | "At first I thought a call from the bank must be genuine. I was trusting what the caller said." | The same list says plainly that a bank never asks for your OTP. |
| Friend, 20s | English | 8 | "It feels more useful than just reading about scams because you actually get to respond to a caller." Asked for more kinds of scam and caller. | Added a call from a "cousin" on a new number. |
| Friend, 20s | Marathi | 8 | "At first the call felt real and I almost fell for it. The caller spoke very confidently." Asked for more urgency and pressure. | Added "Harder calls". |

### A first word that went missing

On 27 December 2026 a friend took a full Bank call on his Android phone, with nobody helping. He gave no OTP, hung up and passed all four checks. He found the app easy to use, and he noticed that the caller's voice was cut at the start.

The voice clips were not cut. In seven first lines we measured, the caller begins to speak within 0.06 seconds, which is too soon for some phones. A phone switches its sound over when the microphone opens, and a speaker or earphones that sleep in silence need a moment to wake up.

So since 28 December the app plays a hiss too faint to notice from the moment you answer until the call ends, and in the usual kind of call the caller waits until one second after the microphone opens. In a browser on a computer, a first line that used to start 0.7 seconds after the microphone opened now starts after 1.05. It still has to be heard on his phone.

### A caller too quiet to hear

On 28 December 2026 a colleague from the office tried a call and had to hold the phone close to hear it. While a page uses the microphone, many phones play its sound quietly or in the earpiece, as in a normal phone call. We changed two things, in both kinds of call:

- **Louder on phones.** The voices already reach the highest level, so turning them up would crackle. The app doubles the sound and rounds off its loudest parts, which made ten recorded lines about 5 dB louder.
- **A Speaker button.** Chrome on Android lists the loudspeaker and the earpiece as two microphones and plays a call through the one in use. The app starts on the loudspeaker, and the button moves the call to the earpiece and back. If you plug in earphones, the sound goes there and the button goes away. On a phone that allows one microphone at a time, the app lets go of the first before it opens the second.

Safari on an iPhone gives a page no dependable way to choose, so there is no button there, only the louder sound. The code is in [speaker.ts](../lib/speaker.ts).

### A caller who said the same thing again

On 28 December 2026 someone tried a call in Malayalam. The app wrote down casual speech well, but towards the end the caller kept repeating "your account will be blocked today" and "read the OTP", even after a clear refusal.

We made the same call with a computer voice that keeps saying no. In Malayalam 6 of the caller's 7 replies asked for the OTP, and 5 of them also said that the account would be paused. A misheard "no" was the reason: the model gave up only when it noticed a refusal. In English, where the voice was heard well, he said goodbye after the second no.

Now the reply code gives him another tactic for every reply, whether or not the "no" was heard. We tried these directions with the real model in 22 calls: the Bank call in all 11 languages, the other nine kinds of call in English, and users who ask questions or make small talk. In nearly every reply he did something new, he answered the questions and the small talk, and he said goodbye at the end. The trials also showed two faults, which we fixed: in some calls he changed his tactic before he had asked for the money, and he began too many replies with "I understand".

## Safety and privacy

The same facts in plain words, in English, Hindi and Marathi: [privacy.html](../landing-page/public/privacy.html).

- A "Practice" label stays on every screen and card.
- No real bank, app or company names. The QR card is a drawing that does not scan.
- There is no box for typing a PIN or OTP.
- The app never writes audio to disk or a database. Each thing you say in a call or when you practise a reply is sent to Sarvam to be written down.
- The clips of the last call stay in the browser's memory so you can hear it again. They are not uploaded again, and they go when the next call starts or the page closes.
- **Live voice agent calls are different:** Sarvam records them, with a transcript, in our Sarvam account for the time set there. The switch says so before you turn it on.
- A picture for "Check a message" is made smaller in the browser, which also drops its stored place and time, and is then sent to Sarvam to be read. The app tells you first to cover names, account numbers and OTPs. It cannot check that you did.
- A voice recording for "Hear your voice copied" goes to Sarvam in one request. The app never asks Sarvam to save the voice, and never keeps it. The app cannot check that the voice is yours.
- The server does not log transcripts, messages or pictures.
- Saved scores hold only the call type, the score and which check was missed. The dates you practised are kept too. Both stay in the browser, and "Clear my scores" deletes them. If you ask the coach, the last 20 are sent to Sarvam, and the app then deletes that session. The coach is never sent what was said. Its answer is checked in code before it is shown.
- The shared picture has only the call type, score and one tip. It never has your words.
- Users cannot edit the story, prompt or firm names in the app.
- A challenge link holds only the language, the kind of call and the score.
