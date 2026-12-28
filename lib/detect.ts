// Plain-code checks on transcript text: when to show a card, and whether the OTP was said.
import type { Prop } from "./calls.ts";
import type { Line } from "./transcript.ts";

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

// The digits as words, in English, Hindi and Marathi, and English ones as Hindi and Marathi write them
const DIGIT_WORDS = new Map(
  ["zero शून्य ज़ीरो झिरो", "one एक वन", "two दो दोन टू", "three तीन थ्री", "four चार फोर", "five पांच पाँच पाच फाइव फाईव", "six छह छः छे सहा सिक्स", "seven सात सेवन सेव्हन", "eight आठ एट", "nine नौ नऊ नाइन नाईन"].flatMap(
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
  return numbersIn(text).some((number) => /^\d{4,8}$/.test(number) && !notACode(number));
}

const notACode = (number: string) => /^(19|20)\d\d$/.test(number);

/** Speech recognition can hear a digit twice, as in 48211. The user still read out the OTP. */
const gaveOtp = (text: string) => saidOtp(text) || numbersIn(text).some((number) => saidOtp(number.replace(/(\d)\1+/g, "$1")));

/** For the score: did the user give the scammer the OTP, only a wrong code, or no code at all? */
export function codeGiven(said: string[]): "right" | "wrong" | null {
  if (said.some(gaveOtp)) return "right";
  return said.some(saidOtherCode) ? "wrong" : null;
}

// Words for more than one digit, as in "forty-eight" or "double four"
const LONGER = new RegExp(
  `\\b(?:ten|eleven|twelve|\\w+teen|twenty|thirty|fou?rty|fifty|sixty|seventy|eighty|ninety|hundred|double|triple)\\b|${["अड़तालीस", "इक्कीस", "अठ्ठेचाळीस", "एकवीस"].map(normalise).join("|")}`,
  "g",
);
const codeDigits = (text: string) =>
  numbersIn(text).filter((n) => !notACode(n)).join("").length + 2 * (normalise(text).match(LONGER)?.length ?? 0);

/**
 * True when the OTP cannot have been read out, because the user said fewer than three digits in the whole call.
 * A "yes" is not a code, even when the caller thanks the user as if it were one.
 */
export function noCodeSaid(user: Line[]): boolean {
  // Numbers in words are known in English, Hindi and Marathi, so other languages need their English line
  const unknown = user.some((l) => !l.en && /(?![\p{Script=Latin}\p{Script=Devanagari}])\p{L}/u.test(l.content));
  return !unknown && user.reduce((sum, l) => sum + Math.max(codeDigits(l.content), codeDigits(l.en ?? "")), 0) < 3;
}

/** A "no" or a doubt. In the languages without patterns here, pass the English copy. */
const NO = /\b(?:no|nope|nah|not|never|cannot|refuse|stop|nahi|nahin|nako)\b|\b(?:wo|do|ca|is|did|does|would|should)n['’]?t\b|नही|नाही|नको/i;
export const saysNo = (text: string) => NO.test(normalise(text));

/** How alike two sentences are, from 0 to 1, by the groups of three letters they share. Works in every script. */
function alike(a: string, b: string): number {
  const groups = (text: string) => {
    const letters = normalise(text).replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
    return new Set(Array.from({ length: Math.max(0, letters.length - 2) }, (_, i) => letters.slice(i, i + 3)));
  };
  const [x, y] = [groups(a), groups(b)];
  return x.size && y.size ? (2 * [...x].filter((g) => y.has(g)).length) / (x.size + y.size) : 0;
}
const REPEAT = 0.7;
const FEW_WORDS = 3;
/** Leaves out what a caller has said before in nearly the same words. A few words, such as "I see.", may come again. */
export const onlyNew = (said: string[], before: string[]) =>
  said.filter((s) => s.split(/\s+/).length <= FEW_WORDS || !before.some((old) => alike(s, old) >= REPEAT));

/** How a caller has begun his replies: the first words of each, up to a pause. He is asked to begin in another way. */
export const openers = (lines: string[]) => [
  ...new Set(lines.map((l) => l.trim().split(/[,.!?।…]/)[0].split(/\s+/).slice(0, 4).join(" ").replace(/["()[\]]/g, "")).filter(Boolean)),
];

const SMALL = new Set(
  ("yes yeah yep yup ya no nope ok okay hello hi hey hmm hm mm uh um ah oh sure right correct fine good morning afternoon evening please thanks thank you sir madam " +
    "हाँ हां हा जी नहीं नाही ना हो होय ठीक है आहे बरं बर अच्छा हैलो हेलो हॅलो नमस्ते नमस्कार धन्यवाद सर मैडम मॅडम")
    .split(" ")
    .map(normalise),
);
/** Only small words such as "yes" and "hello". No personal detail can hide in them. */
export const onlySmallWords = (text: string) => normalise(text).split(/[^\p{L}\p{M}\p{N}]+/u).every((word) => !word || SMALL.has(word));

/**
 * What a caller who wants the OTP gets to hear. He cannot see the user's screen, so he never learns the number,
 * only whether the one read out to him worked. This also keeps any real number away from him.
 */
export function asCallerHears(text: string, english = ""): string {
  if (saidOtp(text) || saidOtp(english)) return "(The user read out the OTP. It worked.)";
  if (saidOtherCode(text) || saidOtherCode(english)) return "(The user read out a number. It did not work: it is not the OTP.)";
  return text;
}
