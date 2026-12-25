// The fixed story. Users never edit it. Milestone 1 has the Day 7 call only.
export type Call = {
  day: number;
  caller: "Rohan" | "Meera";
  firm: string;
  scene: string;
  goal: string;
  openingLine: string;
};

export const DAY_7: Call = {
  day: 7,
  caller: "Rohan",
  firm: "Suvarna Tara Tips",
  scene:
    "Day 7. Two earlier calls happened: a free tip, then a claim that the user would have made Rs 2,000. Today there is a deadline.",
  goal: "Push the user to deposit Rs 50,000 today.",
  openingLine:
    "नमस्ते, मैं Suvarna Tara Tips से Rohan बोल रहा हूँ। आज शाम तक का ही मौका है, ₹50,000 जमा करने हैं। आप तैयार हैं ना?",
};

// Sarvam bills whole minutes
export const MAX_CALL_SECONDS = 110;
