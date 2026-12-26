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
  toolsT: { en: "Beyond the call", hi: "कॉल के अलावा", mr: "कॉलशिवाय" },
  ckT: { en: "Check a message", hi: "मैसेज जाँचिए", mr: "मेसेज तपासा" },
  ckS: { en: "A screenshot or letter", hi: "स्क्रीनशॉट या चिट्ठी", mr: "स्क्रीनशॉट किंवा पत्र" },
  ckLead: { en: "Add a picture of a message or letter. We’ll point out its warning signs.", hi: "मैसेज या चिट्ठी की तस्वीर डालिए। हम उसमें खतरे के निशान दिखाएँगे।", mr: "मेसेज किंवा पत्राचे चित्र टाका. त्यातील धोक्याच्या खुणा आम्ही दाखवू." },
  ckHide: { en: "First cover any name, account number or OTP.", hi: "तस्वीर में दिख रहे नाम, खाता नंबर और OTP पहले छिपा दीजिए।", mr: "चित्रात दिसणारे नाव, खाते क्रमांक आणि OTP आधी झाका." },
  ckSent: { en: "The picture is sent to Sarvam AI to be read. This app does not keep it.", hi: "तस्वीर पढ़ने के लिए Sarvam AI को भेजी जाती है। यह ऐप उसे सेव नहीं करता।", mr: "चित्र वाचण्यासाठी Sarvam AI कडे पाठवले जाते. हे ॲप ते साठवत नाही." },
  ckPick: { en: "Choose a picture", hi: "तस्वीर चुनिए", mr: "चित्र निवडा" },
  ckMore: { en: "Check another", hi: "दूसरा मैसेज जाँचिए", mr: "दुसरा मेसेज तपासा" },
  ckRead: { en: "Reading…", hi: "पढ़ रहे हैं…", mr: "वाचत आहोत…" },
  ckFound: { en: "Warning signs", hi: "खतरे के निशान", mr: "धोक्याच्या खुणा" },
  ckNone: { en: "We couldn’t read any words. Try a clearer picture.", hi: "कोई शब्द पढ़ा नहीं गया। साफ़ तस्वीर डालकर देखिए।", mr: "कोणतेही शब्द वाचता आले नाहीत. स्पष्ट चित्र टाकून पाहा." },
  ckClear: { en: "We found no warning signs. It could still be a scam.", hi: "हमें खतरे का कोई निशान नहीं मिला। फिर भी यह ठगी हो सकती है।", mr: "आम्हाला धोक्याची खूण सापडली नाही. तरीही ही फसवणूक असू शकते." },
  ckDo: { en: "Don’t use the link or number in the message. Find the company’s real number yourself and ask.", hi: "मैसेज में दिए लिंक या नंबर का इस्तेमाल मत कीजिए। कंपनी का असली नंबर खुद ढूँढकर पूछिए।", mr: "मेसेजमधील लिंक किंवा नंबर वापरू नका. कंपनीचा खरा नंबर स्वतः शोधून विचारा." },
  sgMoney: { en: "It asks for money", hi: "पैसे माँगता है", mr: "पैसे मागतो" },
  sgCode: { en: "It asks for an OTP, PIN or private details", hi: "OTP, PIN या निजी जानकारी माँगता है", mr: "OTP, PIN किंवा खासगी माहिती मागतो" },
  sgRush: { en: "It rushes or scares you", hi: "जल्दी मचाता है या डराता है", mr: "घाई करतो किंवा घाबरवतो" },
  sgLink: { en: "It wants you to use its link, app or number", hi: "अपने लिंक, ऐप या नंबर का इस्तेमाल करवाना चाहता है", mr: "स्वतःची लिंक, ॲप किंवा नंबर वापरायला सांगतो" },
  sgSecret: { en: "It tells you not to tell anyone", hi: "किसी को न बताने के लिए कहता है", mr: "कोणालाही सांगू नका असे म्हणतो" },
  sgPrize: { en: "It promises a prize or easy money", hi: "इनाम या आसान पैसे का वादा करता है", mr: "बक्षीस किंवा सहज पैशाचे आमिष दाखवतो" },
  vcT: { en: "Hear your voice copied", hi: "अपनी आवाज़ की नकल सुनिए", mr: "तुमच्या आवाजाची नक्कल ऐका" },
  vcS: { en: "See how easy it is", hi: "देखिए यह कितना आसान है", mr: "हे किती सोपे आहे ते पाहा" },
  vcLead: { en: "Scammers can copy a voice from a short clip. Try it with your own.", hi: "ठग छोटी सी रिकॉर्डिंग से आवाज़ की नकल कर सकते हैं। अपनी आवाज़ से आज़माइए।", mr: "फसवणूक करणारे छोट्या रेकॉर्डिंगवरून आवाजाची नक्कल करू शकतात. तुमच्या आवाजाने करून पाहा." },
  vcRead: { en: "Read this aloud", hi: "इसे बोलकर पढ़िए", mr: "हे मोठ्याने वाचा" },
  vcLine: { en: "This morning I went to the market and bought some vegetables. Then I came home, made tea, and talked to my neighbour for a while.", hi: "आज सुबह बाज़ार से सब्ज़ी ली, फिर घर लौटकर चाय बनाई और थोड़ी देर पड़ोसी से बातें कीं।", mr: "आज सकाळी बाजारातून भाजी आणली, मग घरी येऊन चहा केला आणि थोडा वेळ शेजाऱ्यांशी गप्पा मारल्या." },
  vcOk: { en: "This is my own voice. It may be copied once.", hi: "यह मेरी अपनी आवाज़ है। इसकी एक बार नकल की जा सकती है।", mr: "हा माझा स्वतःचा आवाज आहे. त्याची एकदा नक्कल करता येईल." },
  vcKeep: { en: "The recording goes to Sarvam AI to make this one copy. This app does not save it.", hi: "यह नकल बनाने के लिए रिकॉर्डिंग Sarvam AI को भेजी जाती है। यह ऐप उसे सेव नहीं करता।", mr: "ही एक नक्कल करण्यासाठी रेकॉर्डिंग Sarvam AI कडे पाठवले जाते. हे ॲप ते साठवत नाही." },
  vcShort: { en: "That was too short. Read the whole line.", hi: "यह बहुत छोटा था। पूरी लाइन पढ़िए।", mr: "हे खूप लहान होते. पूर्ण ओळ वाचा." },
  vcWait: { en: "Copying…", hi: "नकल बन रही है…", mr: "नक्कल तयार होत आहे…" },
  vcPlay: { en: "Play the copy", hi: "नकल सुनिए", mr: "नक्कल ऐका" },
  vcCopy: { en: "This is a practice. A computer copied this voice. Never send money just because a voice sounds familiar.", hi: "यह एक अभ्यास है। यह आवाज़ कंप्यूटर ने नकल की है। सिर्फ़ जानी-पहचानी आवाज़ सुनकर कभी पैसे मत भेजिए।", mr: "हा सराव आहे. हा आवाज संगणकाने नक्कल केला आहे. फक्त ओळखीचा आवाज ऐकून कधीही पैसे पाठवू नका." },
  vcDo: { en: "If a familiar voice asks for money, hang up. Call that person on the number you already have.", hi: "जानी-पहचानी आवाज़ पैसे माँगे तो फ़ोन काट दीजिए। जो नंबर आपके पास पहले से है, उसी पर कॉल कीजिए।", mr: "ओळखीच्या आवाजाने पैसे मागितले तर फोन ठेवा. तुमच्याकडे आधीपासून असलेल्या नंबरवर त्या व्यक्तीला कॉल करा." },
  tlT: { en: "Warn your family in your own words", hi: "अपने शब्दों में परिवार को सावधान कीजिए", mr: "तुमच्या शब्दांत कुटुंबाला सावध करा" },
  tlS: { en: "Say what happened. We’ll write it as a message.", hi: "बताइए क्या हुआ। हम उसे मैसेज में लिख देंगे।", mr: "काय झाले ते सांगा. आम्ही ते मेसेजमध्ये लिहू." },
  tlWait: { en: "Writing…", hi: "लिख रहे हैं…", mr: "लिहीत आहोत…" },
  tlSend: { en: "Send this message", hi: "यह मैसेज भेजिए", mr: "हा मेसेज पाठवा" },
  fam: { en: "Family", hi: "परिवार", mr: "कुटुंब" },
  famS: { en: "From a relative", hi: "रिश्तेदार की कॉल", mr: "नातेवाईकाचा कॉल" },
  f1: { en: "Hello, it’s me, your cousin. This is my new number.", hi: "हैलो, मैं आपका भाई बोल रहा हूँ। यह मेरा नया नंबर है।", mr: "हॅलो, मी तुमचा भाऊ बोलतोय. हा माझा नवीन नंबर आहे." },
  c_who: { en: "He won’t prove who he is", hi: "वह साबित नहीं कर रहा कि वह कौन है", mr: "तो कोण आहे हे सिद्ध करत नाही" },
  c_tell: { en: "He says not to tell the family", hi: "वह परिवार को न बताने के लिए कहता है", mr: "तो कुटुंबाला सांगू नका असे म्हणतो" },
  fa1: { en: "I’ll call you on your old number.", hi: "मैं आपके पुराने नंबर पर कॉल करके पूछूँगा।", mr: "मी तुमच्या जुन्या नंबरवर कॉल करून विचारतो." },
  fa2: { en: "First let me ask the family.", hi: "पहले मैं परिवार से पूछता हूँ।", mr: "आधी मी कुटुंबाला विचारतो." },
  afam: { en: "Call your relative on the number you already have. A voice can be copied.", hi: "रिश्तेदार को उसी नंबर पर कॉल कीजिए जो आपके पास पहले से है। आवाज़ की नकल हो सकती है।", mr: "नातेवाईकाला तुमच्याकडे आधीपासून असलेल्या नंबरवर कॉल करा. आवाजाची नक्कल होऊ शकते." },
  hard: { en: "Harder calls", hi: "मुश्किल कॉल", mr: "अवघड कॉल" },
  hardS: { en: "Scammers push you more", hi: "ठग ज़्यादा दबाव डालेंगे", mr: "फसवणूक करणारे जास्त दबाव टाकतील" },
  nextUp: { en: "Practise next", hi: "अब इसका अभ्यास कीजिए", mr: "आता याचा सराव करा" },
  lastS: { en: "Last score", hi: "पिछला स्कोर", mr: "मागचा स्कोअर" },
  scSaved: { en: "Your scores are saved only in this browser.", hi: "आपके स्कोर सिर्फ़ इसी ब्राउज़र में सेव हैं।", mr: "तुमचे स्कोअर फक्त या ब्राउझरमध्ये सेव्ह आहेत." },
  coT: { en: "Ask your coach", hi: "अपने कोच से पूछिए", mr: "तुमच्या कोचला विचारा" },
  coS: { en: "Advice based on your scores", hi: "आपके स्कोर के आधार पर सलाह", mr: "तुमच्या स्कोअरवरून सल्ला" },
  coLead: { en: "An AI coach looks at your scores and tells you what to practise.", hi: "एक AI कोच आपके स्कोर देखकर बताता है कि किसका अभ्यास करना है।", mr: "एक AI कोच तुमचे स्कोअर पाहून कशाचा सराव करायचा ते सांगतो." },
  coSent: { en: "Only your scores are sent, never what you said.", hi: "सिर्फ़ आपके स्कोर भेजे जाते हैं, आपकी कही बातें कभी नहीं।", mr: "फक्त तुमचे स्कोअर पाठवले जातात, तुम्ही बोललेले कधीच नाही." },
  coWait: { en: "Looking at your scores…", hi: "आपके स्कोर देख रहे हैं…", mr: "तुमचे स्कोअर पाहत आहोत…" },
  coGood: { en: "Going well", hi: "क्या अच्छा चल रहा है", mr: "काय चांगले चालले आहे" },
  coWork: { en: "Work on this", hi: "इस पर ध्यान दीजिए", mr: "याकडे लक्ष द्या" },
  goalT: { en: "My New Year goal", hi: "मेरा नए साल का लक्ष्य", mr: "माझे नवीन वर्षाचे ध्येय" },
  goalS: { en: "Score 7 or more on every kind of call", hi: "हर तरह की कॉल पर 7 या उससे ज़्यादा स्कोर", mr: "प्रत्येक प्रकारच्या कॉलवर 7 किंवा जास्त स्कोअर" },
  goalD: { en: "Goal reached. Keep practising with harder calls.", hi: "लक्ष्य पूरा हुआ। मुश्किल कॉल से अभ्यास जारी रखिए।", mr: "ध्येय पूर्ण झाले. अवघड कॉलसह सराव सुरू ठेवा." },
  scClear: { en: "Clear my scores", hi: "मेरे स्कोर मिटाएँ", mr: "माझे स्कोअर पुसा" },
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
