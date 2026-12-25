import base from "./strings.json" with { type: "json" };
import type { Lang } from "./languages.ts";

export { LANGS, type Lang } from "./languages.ts";
type Entry = Record<"en" | "hi" | "mr", string>;

// Lines the live app needs that docs/strings.json does not have.
// Have a native speaker check the Hindi and Marathi.
const extra = {
  listening: { en: "Your turn, speak now", hi: "अब आप बोलिए", mr: "आता तुम्ही बोला" },
  thinking: { en: "One moment…", hi: "एक पल…", mr: "एक क्षण…" },
  speaking: { en: "Caller is speaking", hi: "कॉलर बोल रहा है", mr: "कॉलर बोलत आहे" },
  mutedNow: { en: "You are muted", hi: "आप म्यूट हैं", mr: "तुम्ही म्यूट आहात" },
  safety: { en: "This is only practice. Don't share any real details.", hi: "यह सिर्फ़ अभ्यास है। कोई असली जानकारी मत बताइए।", mr: "हा फक्त सराव आहे. कोणतीही खरी माहिती देऊ नका." },
  codeAsk: { en: "Enter the access code", hi: "एक्सेस कोड डालिए", mr: "ॲक्सेस कोड टाका" },
  codeGo: { en: "Continue", hi: "आगे बढ़ें", mr: "पुढे जा" },
  codeBad: { en: "That code did not work.", hi: "यह कोड सही नहीं है।", mr: "हा कोड चुकीचा आहे." },
  off: { en: "The demo is switched off.", hi: "डेमो अभी बंद है।", mr: "डेमो सध्या बंद आहे." },
  setup: { en: "Calls are not set up on this server yet.", hi: "इस सर्वर पर कॉल अभी चालू नहीं हैं।", mr: "या सर्व्हरवर कॉल अजून सुरू नाहीत." },
  limit: { en: "You have used today's practice calls.", hi: "आज की अभ्यास कॉल पूरी हो गईं।", mr: "आजचे सराव कॉल संपले." },
  connecting: { en: "Connecting…", hi: "जोड़ रहे हैं…", mr: "जोडत आहोत…" },
  kyc: { en: "Reminder: update your KYC at your branch.", hi: "याद रखें: अपनी शाखा में KYC अपडेट करें।", mr: "आठवण: तुमच्या शाखेत KYC अपडेट करा." },
  close: { en: "Close", hi: "बंद करें", mr: "बंद करा" },
  noScore: { en: "We could not check this call. Here is the advice.", hi: "इस कॉल की जाँच नहीं हो पाई। सलाह यह है।", mr: "हा कॉल तपासता आला नाही. सल्ला हा आहे." },
  okD: { en: "You shared no real details", hi: "आपने कोई असली जानकारी नहीं दी", mr: "तुम्ही कोणतीही खरी माहिती दिली नाही" },
  noD: { en: "You shared real details. In a real call, don't.", hi: "आपने असली जानकारी दी। असली कॉल में ऐसा मत कीजिए।", mr: "तुम्ही खरी माहिती दिली. खऱ्या कॉलमध्ये असे करू नका." },
  sayNow: { en: "Listening… tap to stop", hi: "सुन रहे हैं… रोकने के लिए टैप करें", mr: "ऐकत आहोत… थांबवण्यासाठी टॅप करा" },
  sayWait: { en: "Checking…", hi: "जाँच रहे हैं…", mr: "तपासत आहोत…" },
  failed: { en: "That did not work. Try again.", hi: "यह नहीं हो पाया। फिर कोशिश करें।", mr: "हे झाले नाही. पुन्हा प्रयत्न करा." },
  cyber: { en: "or visit cybercrime.gov.in", hi: "या cybercrime.gov.in पर जाएँ", mr: "किंवा cybercrime.gov.in ला भेट द्या" },
  goBack: { en: "Back", hi: "वापस", mr: "मागे" },
  about: { en: "About this app", hi: "इस ऐप के बारे में", mr: "या ॲपबद्दल" },
  declined: { en: "You didn’t take the call", hi: "आपने कॉल नहीं ली", mr: "तुम्ही कॉल घेतला नाही" },
  declinedS: { en: "Not answering is also a safe choice.", hi: "कॉल न उठाना भी सुरक्षित है।", mr: "कॉल न उचलणे हेही सुरक्षित आहे." },
  ringAgain: { en: "Ring again", hi: "फिर घंटी बजाएँ", mr: "पुन्हा रिंग करा" },
  otherCall: { en: "Choose another call", hi: "दूसरी कॉल चुनें", mr: "दुसरा कॉल निवडा" },
  playLine: { en: "Play this line", hi: "यह लाइन सुनिए", mr: "ही ओळ ऐका" },
  playAll: { en: "Play whole call", hi: "पूरी कॉल सुनिए", mr: "पूर्ण कॉल ऐका" },
  playStop: { en: "Stop", hi: "रोकें", mr: "थांबवा" },
  playNote: { en: "This sound is only in this browser. It goes when you start another call or close the page.", hi: "यह आवाज़ सिर्फ़ इसी ब्राउज़र में है। दूसरी कॉल शुरू करने या पेज बंद करने पर यह मिट जाएगी।", mr: "हा आवाज फक्त या ब्राउझरमध्ये आहे. दुसरा कॉल सुरू केल्यावर किंवा पेज बंद केल्यावर तो पुसला जाईल." },
  share: { en: "Share result", hi: "नतीजा शेयर करें", mr: "निकाल शेअर करा" },
  shareSaved: { en: "Picture downloaded", hi: "तस्वीर डाउनलोड हो गई", mr: "चित्र डाउनलोड झाले" },
  family: { en: "Send to family", hi: "परिवार को भेजें", mr: "कुटुंबाला पाठवा" },
  familyMsg: { en: "Practise spotting a scam call before a real one comes:", hi: "असली ठग की कॉल आने से पहले पहचानने का अभ्यास कीजिए:", mr: "खरा फसवणुकीचा कॉल येण्याआधी तो ओळखायचा सराव करा:" },
  familyCopied: { en: "Message copied. Paste it in a chat.", hi: "मैसेज कॉपी हो गया। इसे चैट में पेस्ट कीजिए।", mr: "मेसेज कॉपी झाला. तो चॅटमध्ये पेस्ट करा." },
  mtNote: { en: "A computer translated the words in this language, so some may sound odd.", hi: "इस भाषा के शब्दों का अनुवाद कंप्यूटर ने किया है, इसलिए कुछ शब्द अटपटे लग सकते हैं।", mr: "या भाषेतील शब्दांचे भाषांतर संगणकाने केले आहे, त्यामुळे काही शब्द विचित्र वाटू शकतात." },
  nearNote: { en: "The caller’s accent may sound different.", hi: "कॉलर का उच्चारण अलग लग सकता है।", mr: "कॉलरचे उच्चार वेगळे वाटू शकतात." },
  textNote: { en: "You speak aloud. The caller’s words appear as text.", hi: "आप बोलकर जवाब दीजिए। कॉलर की बात स्क्रीन पर लिखी दिखेगी।", mr: "तुम्ही बोलून उत्तर द्या. कॉलरचे बोलणे स्क्रीनवर मजकूर म्हणून दिसेल." },
} satisfies Record<string, Entry>;

export const STRINGS = { ...base, ...extra };
export type Key = keyof typeof STRINGS;

// The other 20 languages. Each one is a file in lib/lang, loaded only when it is used.
const packs: Partial<Record<Lang, Partial<Record<Key, string>>>> = {};
export async function loadLang(lang: Lang): Promise<void> {
  if (lang === "en" || lang === "hi" || lang === "mr" || packs[lang]) return;
  packs[lang] = (await import(`./lang/${lang}.json`)).default;
}
export const tr = (lang: Lang, key: Key): string => {
  const entry: Partial<Record<Lang, string>> = STRINGS[key];
  return entry[lang] ?? packs[lang]?.[key] ?? STRINGS[key].en;
};
