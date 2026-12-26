// The 22 scheduled Indian languages and English: https://docs.sarvam.ai/api/getting-started/supported-languages
export type Lang =
  | "en" | "hi" | "bn" | "mr" | "te" | "ta" | "gu" | "ur" | "kn" | "or" | "ml" | "pa"
  | "as" | "mai" | "sat" | "ks" | "ne" | "sd" | "doi" | "kok" | "mni" | "brx" | "sa";

export type Language = {
  name: string; // in its own script
  english: string;
  code: string; // the code Sarvam uses
  /**
   * own:  Bulbul has voices for it, and Sarvam 105B replies in it.
   * near: no voice of its own, so the voice of a related language reads it.
   * text: no voice that can be understood, so the caller's words are shown.
   */
  voice: "own" | "near" | "text";
  rtl?: boolean;
};

export const LANGUAGES: Record<Lang, Language> = {
  en: { name: "English", english: "English", code: "en-IN", voice: "own" },
  hi: { name: "हिंदी", english: "Hindi", code: "hi-IN", voice: "own" },
  bn: { name: "বাংলা", english: "Bengali", code: "bn-IN", voice: "own" },
  mr: { name: "मराठी", english: "Marathi", code: "mr-IN", voice: "own" },
  te: { name: "తెలుగు", english: "Telugu", code: "te-IN", voice: "own" },
  ta: { name: "தமிழ்", english: "Tamil", code: "ta-IN", voice: "own" },
  gu: { name: "ગુજરાતી", english: "Gujarati", code: "gu-IN", voice: "own" },
  ur: { name: "اردو", english: "Urdu", code: "ur-IN", voice: "near", rtl: true },
  kn: { name: "ಕನ್ನಡ", english: "Kannada", code: "kn-IN", voice: "own" },
  or: { name: "ଓଡ଼ିଆ", english: "Odia", code: "od-IN", voice: "own" },
  ml: { name: "മലയാളം", english: "Malayalam", code: "ml-IN", voice: "own" },
  pa: { name: "ਪੰਜਾਬੀ", english: "Punjabi", code: "pa-IN", voice: "own" },
  as: { name: "অসমীয়া", english: "Assamese", code: "as-IN", voice: "near" },
  mai: { name: "मैथिली", english: "Maithili", code: "mai-IN", voice: "near" },
  sat: { name: "ᱥᱟᱱᱛᱟᱲᱤ", english: "Santali", code: "sat-IN", voice: "text" },
  ks: { name: "کٲشُر", english: "Kashmiri", code: "ks-IN", voice: "near", rtl: true },
  ne: { name: "नेपाली", english: "Nepali", code: "ne-IN", voice: "near" },
  sd: { name: "सिन्धी", english: "Sindhi", code: "sd-IN", voice: "near" },
  doi: { name: "डोगरी", english: "Dogri", code: "doi-IN", voice: "near" },
  kok: { name: "कोंकणी", english: "Konkani", code: "kok-IN", voice: "near" },
  mni: { name: "ꯃꯩꯇꯩꯂꯣꯟ", english: "Manipuri", code: "mni-IN", voice: "text" },
  brx: { name: "बड़ो", english: "Bodo", code: "brx-IN", voice: "text" },
  sa: { name: "संस्कृतम्", english: "Sanskrit", code: "sa-IN", voice: "near" },
};
export const LANGS = Object.keys(LANGUAGES) as Lang[];

/** Their wording, card words and safety patterns were written for them. The others are checked through English. */
export const isCore = (lang: Lang): lang is "en" | "hi" | "mr" => lang === "en" || lang === "hi" || lang === "mr";
