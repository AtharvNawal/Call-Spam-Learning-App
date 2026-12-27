# Known limits

The short version is in the [README](../README.md#known-limits).

- Bank, Payment, Refund, Delivery, Family and Investment calls were tested in English and Hindi, and Bank in Marathi, with synthetic voices. Family also had one short call in Tamil. The Job offer, Officer, Electricity and Prize calls had one or two short calls each in English on 27 December 2026, and Officer one in Hindi. They have not been tried with a voice agent. "Harder calls" were tested on Bank, Family, Officer and Electricity only. Real voices have had only a short test, and a noisy room none.
- On 27 December 2026 the caller started 1.4 to 1.9 seconds after the speaker stopped, in 12 turns of Bank and Payment calls on the live site, in English and Hindi, with a computer voice and a good connection. The languages that need a machine translation were not timed again. Before we changed how the app waits for you to finish, it was usually about 3 seconds in 94 turns, and more than 4 in one turn in ten.
- The live voice agent had short spoken calls from the live app on 26 and 27 December 2026, with a computer voice as the user: Bank in Hindi, English and Tamil, and days 1 and 2 of the investment story in Marathi. Refund and Family were opened in English, for the first line only. In two Bank calls in English the user spoke over the caller, who stopped within half a second and answered about 1.5 seconds after the user finished. The caller also ended a spoken Bank call by himself, after the user read out the right code. The other seven languages, "Harder calls" and a real person's voice have not been tried.
- Bank was tested in the 8 machine-translated languages with synthetic voices, once handled safely and once not, and Delivery in Telugu. Those voices read translated lines, so real speakers may be understood less well.
- The wording in every language except English needs a check by native speakers.
- Sarvam's pay-as-you-go plan allows 60 translations a minute. Each turn in the 8 machine-translated languages uses one, so about 12 people can be in such calls at once.
- The tool that checks the code in a voice agent call, Sarvam's Data Verifier, is an alpha feature. It compares the exact number, so when speech recognition hears a digit twice, the caller asks again. The score still counts that as reading out the OTP.
- The callers' manners and story versions were tried on 27 December 2026, on the live site and in Sarvam's test chat, in English and Hindi. Not every pairing has been heard.
- Our code does not check a voice agent's words before they are spoken. Its rules are only in its instructions.
- Sarvam records every voice agent call, and these calls have no sound in the replay. Sarvam's plan allows a few at once, and when none is free the app makes the call the usual way.
- "Check a message" can miss a sign or show one that is not there. It was tested with made-up messages only.
- Bulbul v4 Pro is in limited access and refused some requests when we sent six at once. The caller's voices in Tamil, Telugu, Kannada, Malayalam and Odia work on Flash only, so those calls use Flash throughout. Their advice uses Pro in Tamil, Telugu and Kannada.
- The faint line noise under a caller at work is made in the browser. There is no recorded call-centre sound, and voice agent calls and the replay have none.
- In "Harder calls" the senior who takes over exists only in the usual kind of call, not with a voice agent.
- Days in a row and the larger text setting are kept in one browser. The reminder opens a Google Calendar page that you save yourself. The app sends nothing and never downloads a file.
- The limit of 26 calls a day, every call twice, is per browser and easy to bypass. A call counts once the caller has spoken and you have answered. The per-address limit is best effort on Vercel. With `DEMO_PUBLIC=true`, the off switch is the only firm way to stop use.
- Scores are kept in the browser. The rest is held in memory, so reloading the page starts again. A reload during a call offers that call again.
- When the microphone is blocked, a button in the app can turn it on again only in Chrome 152 and newer, or another browser with the same button. It was tested in Chrome on a computer, not on a phone. In other browsers the app shows the two steps to follow.
- On a physical phone, one call has been tested, on Android with Chrome. Not yet tested on a real iPhone. On 27 December 2026 every screen was opened in WebKit, the engine Safari uses, on a computer and at iPhone and iPad sizes, with a stand-in for the microphone and the caller. Firefox has not been tried.
- The app knows a page inside another app by the name the browser gives. An app that hides its name gets the usual microphone steps instead.
- The coach was tested in English, Hindi, Marathi and Tamil with made-up scores. Its answers in the other languages have not been read by a native speaker. It can word things oddly, because it answers in English and is then translated.
