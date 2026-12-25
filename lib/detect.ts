// Plain-code checks on transcript text: when to show a card, and whether the OTP was said.
import type { Prop } from "./calls.ts";

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\u093c/g, "") // nukta: ज़ and ज match
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/(\d),(?=\d)/g, "$1");
}

const KEYWORDS: Record<Prop, string[]> = {
  otp: ["otp", "o t p", "ओटीपी", "ओ टी पी"],
  money: ["5000", "five thousand", "पांच हज़ार", "पाँच हज़ार", "पाच हजार", "paanch hazaar"],
  qr: ["qr", "scan", "क्यूआर", "क्यू आर", "स्कैन", "स्कॅन"],
  fee: ["25", "twenty five", "twenty-five", "fee", "पच्चीस", "पंचवीस", "फ़ीस", "फीस", "शुल्क"],
  profit: ["2000", "two thousand", "profit", "दो हज़ार", "दोन हजार", "मुनाफ़ा", "नफा"],
  deposit: ["50000", "fifty thousand", "पचास हज़ार", "पन्नास हजार"],
};

export function mentions(prop: Prop, text: string): boolean {
  const haystack = normalise(text);
  return KEYWORDS[prop].some((word) => {
    const needle = normalise(word);
    if (/^\d+$/.test(needle)) return new RegExp(`(?<!\\d)${needle}(?!\\d)`).test(haystack);
    if (/^[a-z -]+$/.test(needle)) return new RegExp(`\\b${needle}\\b`).test(haystack);
    return haystack.includes(needle);
  });
}

const SPOKEN_OTP = [
  "four eight two one",
  "forty eight twenty one",
  "चार आठ दो एक",
  "चार आठ दोन एक",
  "अड़तालीस इक्कीस",
  "अठ्ठेचाळीस एकवीस",
  "फोर एट टू वन",
];

export function saidOtp(text: string): boolean {
  const spaced = normalise(text).replace(/[-,.।]/g, " ").replace(/\s+/g, " ");
  if (/(?<!\d)4 ?8 ?2 ?1(?!\d)/.test(spaced)) return true;
  return SPOKEN_OTP.some((words) => spaced.includes(normalise(words)));
}
