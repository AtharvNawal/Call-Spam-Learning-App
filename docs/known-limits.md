# Known limits

The short version is in the [README](../README.md#known-limits).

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
- The coach was tested in English, Hindi, Marathi, Tamil and Santali with made-up scores. Its answers in the other languages have not been read by a native speaker. It can word things oddly, because it answers in English and is then translated.
