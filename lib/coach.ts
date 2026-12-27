// What the coach is told and what may be shown of its answer. It sees scores, never what was said.
import { CALL_TYPES, type CallType } from "./calls.ts";
import { practiseNext, type Past } from "./progress.ts";
import { isUnsafe, namesRealCompany } from "./safety.ts";

export type Advice = { good: string; work: string };

const NAMES: Record<CallType, [string, string]> = {
  bank: ["Bank call", "the caller wants an OTP"],
  pay: ["Wrong payment call", "the caller wants money sent back"],
  ref: ["Refund call", "the caller wants a QR code scanned"],
  del: ["Delivery call", "the caller wants a small fee"],
  job: ["Job offer call", "the caller wants a fee for a job"],
  case: ["Officer call", "a fake officer wants a deposit"],
  pow: ["Electricity call", "the caller says the power will be cut"],
  win: ["Prize call", "the caller wants a fee for a prize"],
  fam: ["Family call", "a cousin on a new number needs money"],
  inv: ["Investment story", "a tip that grows over four calls"],
};
const WRONG = {
  risky: "they did what the scammer asked",
  verified: "they did not check who was calling",
  resisted: "they gave in to hurry or pressure",
  details: "they shared private details",
};

export function coachMessage(past: Past[], hard: boolean): string {
  const next = practiseNext(past);
  return [
    "The calls:",
    ...CALL_TYPES.map((type) => `- ${NAMES[type][0]}: ${NAMES[type][1]}${past.some((p) => p.type === type) ? "" : " (not tried yet)"}`),
    "Scores, oldest first:",
    ...past.slice(-20).map((p, i) => `${i + 1}. ${NAMES[p.type][0]}: ${p.score} out of 10. ${p.missed ? `What went wrong: ${WRONG[p.missed]}.` : "Nothing went wrong."}`),
    ...(past.every((p) => p.score < 5) ? ["Every score is under 5, so for good say only that practising is a good start."] : []),
    `Harder calls are ${hard ? "on" : "off"}.`,
    `Next, the app suggests: ${next === "hard" || !next ? "harder calls, where scammers push more" : NAMES[next.type][0]}.`,
  ].join("\n");
}

// "Check who is calling before sending money" still says that paying can be right, so only the check is kept
const BEFORE_PAYING = /,?\s+before\s+(?:you\s+)?(?:send|pay|shar|giv|transfer|discuss|talk|agree)\w*\b[^.,;]*/gi;

/** Null unless the answer is complete, short and safe to show. */
export function readAdvice(text: string): Advice | null {
  try {
    const { good, work } = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const fine = (s: unknown): s is string =>
      typeof s === "string" && s.trim().length > 0 && s.length <= 220 && !isUnsafe(s, false) && !namesRealCompany(s) &&
      // Nothing makes it right to share a code or pay
      !/\b(?:until|unless|once|after|before)\b[^.]*\b(?:verif|check|confirm|sure)/i.test(s);
    const advice = [good, work].map((s) => (typeof s === "string" ? s.replace(BEFORE_PAYING, "").trim() : s));
    return advice.every(fine) ? { good: advice[0], work: advice[1] } : null;
  } catch {
    return null;
  }
}
