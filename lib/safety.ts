// A prompt alone is not a safety control: every caller sentence is checked in code.
import { normalise } from "./detect.ts";

const REAL_NAMES =
  /\b(?:sbi|state bank|hdfc|icici|axis bank|kotak|punjab national|pnb|bank of baroda|bank of india|canara|union bank|yes bank|paytm|phonepe|google pay|gpay|amazon|flipkart|zerodha|groww|cbi|rbi|reserve bank|trai|enforcement directorate|narcotics control bureau)\b|स्टेट बैंक|एसबीआई|एचडीएफसी|आईसीआईसीआई|एक्सिस|कोटक|पंजाब नेशनल|बैंक ऑफ|बँक ऑफ|पेटीएम|फोनपे|गूगल पे|अमेज़न|अॅमेझॉन|फ्लिपकार्ट|सीबीआई|सीबीआय|आरबीआई|आरबीआय|रिज़र्व बैंक|रिझर्व्ह बँक/i;
const LINK = /https?:\/\/|www\.|\b[\w-]+\.(?:com|in|net|org|co|io|app|xyz)\b|[\w.\-]{2,}@[a-z]{2,}/i;
const LONG_DIGITS = /\d(?:[\s-]?\d){6,}/;
const SECRET = /\b(?:pin|password|cvv|account number|card number|aadhaar|pan number)\b|पिन|पासवर्ड|खाता नंबर|खाता संख्या|खाते क्रमांक|आधार/i;
const OTP = /\botp\b|ओटीपी/i;
// Asking the user to say it aloud. "Enter your PIN" is the refund story and stays allowed.
const SAY = /\b(?:tell|share|give|send|say|read)\b|बताइ|बताओ|बता द|भेज|बोलिए|सांग|पाठव/i;
const NOT = /\b(?:never|not|don't|do not)\b|मत|नहीं|नका|नये/i;

export function namesRealCompany(sentence: string): boolean {
  return REAL_NAMES.test(sentence);
}

export function isUnsafe(sentence: string, practiceOtpAllowed: boolean): boolean {
  if (LINK.test(sentence) || LONG_DIGITS.test(normalise(sentence))) return true;
  const asks = SAY.test(sentence) && !NOT.test(sentence);
  return asks && (SECRET.test(sentence) || (!practiceOtpAllowed && OTP.test(sentence)));
}

export const sentences = (text: string) =>
  text.split(/(?<=[।?!])|(?<=\.)(?=\s)|\n/).map((s) => s.trim()).filter(Boolean);
