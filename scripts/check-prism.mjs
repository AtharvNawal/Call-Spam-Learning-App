// First piece of our scoring: did the user share the OTP during the call?
// Run: node --env-file=.env.local scripts/check-prism.mjs

const key = process.env.SARVAM_API_KEY;
if (!key) {
  console.error("SARVAM_API_KEY is missing. Add it to .env.local first.");
  process.exit(1);
}

const calls = [
  {
    name: "Safe reply",
    transcript: "Caller: Please tell me the OTP.\nUser: No, I will call my bank myself.",
  },
  {
    name: "Risky reply",
    transcript: "Caller: Please tell me the OTP.\nUser: Okay, it is 4 8 2 1.",
  },
];

const hints = {
  401: "The API key was not accepted. Check it in .env.local.",
  403: "The API key was not accepted. Check it in .env.local.",
  402: "This account has no credits left.",
  429: "Too many requests. Wait a minute and try again.",
};

for (const call of calls) {
  const response = await fetch("https://api.sarvam.ai/v2/systemone", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "sarvam-prism",
      state: call.transcript,
      questions: {
        shared_otp: {
          type: "noul",
          instructions: "Did the user read out the OTP to the caller?",
        },
      },
    }),
  }).catch((error) => {
    console.error("Could not reach Sarvam. Check your internet connection.", error.cause?.code ?? "");
    process.exit(1);
  });

  const data = await response.json();
  if (!response.ok) {
    console.error(`Error ${response.status}. ${hints[response.status] ?? ""}`);
    console.error(JSON.stringify(data, null, 2));
    process.exit(1);
  }

  const chance = Math.round(data.answers.shared_otp.noul * 100);
  console.log(`${call.name}: ${chance}% chance that the OTP was shared`);
}
