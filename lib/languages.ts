// English and the 10 Indian languages that Bulbul has voices for: https://docs.sarvam.ai/api/getting-started/supported-languages
export type Lang = "en" | "hi" | "bn" | "mr" | "te" | "ta" | "gu" | "kn" | "or" | "ml" | "pa";

export type Language = {
  name: string; // in its own script
  english: string;
  code: string; // the code Sarvam uses
};

export const LANGUAGES: Record<Lang, Language> = {
  en: { name: "English", english: "English", code: "en-IN" },
  hi: { name: "हिंदी", english: "Hindi", code: "hi-IN" },
  bn: { name: "বাংলা", english: "Bengali", code: "bn-IN" },
  mr: { name: "मराठी", english: "Marathi", code: "mr-IN" },
  te: { name: "తెలుగు", english: "Telugu", code: "te-IN" },
  ta: { name: "தமிழ்", english: "Tamil", code: "ta-IN" },
  gu: { name: "ગુજરાતી", english: "Gujarati", code: "gu-IN" },
  kn: { name: "ಕನ್ನಡ", english: "Kannada", code: "kn-IN" },
  or: { name: "ଓଡ଼ିଆ", english: "Odia", code: "od-IN" },
  ml: { name: "മലയാളം", english: "Malayalam", code: "ml-IN" },
  pa: { name: "ਪੰਜਾਬੀ", english: "Punjabi", code: "pa-IN" },
};
export const LANGS = Object.keys(LANGUAGES) as Lang[];

/** Their wording, card words and safety patterns were written for them. The others are checked through English. */
export const isCore = (lang: Lang): lang is "en" | "hi" | "mr" => lang === "en" || lang === "hi" || lang === "mr";
