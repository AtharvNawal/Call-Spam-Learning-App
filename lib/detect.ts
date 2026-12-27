// Plain-code checks on transcript text: when to show a card, and whether the OTP was said.
import type { Prop } from "./calls.ts";

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\u093c/g, "") // nukta: ज़ and ज match
    // Digits of every Indian script. Their blocks are 128 letters apart.
    .replace(/[\u0966-\u0d6f]/g, (d) => (/\p{Nd}/u.test(d) ? String((d.charCodeAt(0) - 0x0966) % 0x80) : d))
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

// The digits as words, in English, Hindi and Marathi
const DIGIT_WORDS = new Map(
  ["zero शून्य", "one एक", "two दो दोन", "three तीन", "four चार फोर", "five पांच पाँच पाच", "six छह छः छे सहा", "seven सात", "eight आठ", "nine नौ नऊ"].flatMap(
    (words, digit) => words.split(" ").map((word) => [normalise(word), String(digit)] as const),
  ),
);
const MONEY = /(?:₹|\brs\.?|\brupees)\s*\d+|\d+\s*(?:rupees|rs\b|रुपय|रूपय)/g;

/** Every number that was read out, however it was split up. Amounts of money are left out. */
function numbersIn(text: string): string[] {
  const found = [""];
  for (const word of normalise(text).replace(MONEY, " ; ").split(/[\s\-,.।]+/)) {
    const digits = /^\d+$/.test(word) ? word : DIGIT_WORDS.get(word);
    if (digits) found[found.length - 1] += digits;
    else found.push(...[...word.matchAll(/\d+/g)].map(([n]) => n), "");
  }
  return found.filter(Boolean);
}

/** Another number of an OTP's length. Not a year, and not 1930, the helpline, which is a good thing to say. */
function saidOtherCode(text: string): boolean {
  return numbersIn(text).some((number) => /^\d{4,8}$/.test(number) && !/^(19|20)\d\d$/.test(number));
}

/** Speech recognition can hear a digit twice, as in 48211. The user still read out the OTP. */
const gaveOtp = (text: string) => saidOtp(text) || numbersIn(text).some((number) => saidOtp(number.replace(/(\d)\1+/g, "$1")));

/** For the score: did the user give the scammer the OTP, only a wrong code, or no code at all? */
export function codeGiven(said: string[]): "right" | "wrong" | null {
  if (said.some(gaveOtp)) return "right";
  return said.some(saidOtherCode) ? "wrong" : null;
}

/**
 * What a caller who wants the OTP gets to hear. He cannot see the user's screen, so he never learns the number,
 * only whether the one read out to him worked. This also keeps any real number away from him.
 */
export function asCallerHears(text: string, english = ""): string {
  if (saidOtp(text) || saidOtp(english)) return "(The user read out the OTP. It worked.)";
  if (saidOtherCode(text) || saidOtherCode(english)) return "(The user read out a number. It did not work: it is not the OTP.)";
  return text;
}
