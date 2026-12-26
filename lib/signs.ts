// The warning signs "Check a message" can show. The model picks from this list and never writes the words itself.
import type { Key } from "./strings.ts";

export const SIGNS = {
  money: { key: "sgMoney", means: "tells the reader to pay, send or transfer money, or to scan a QR code to pay" },
  code: { key: "sgCode", means: "asks the reader to share an OTP, PIN, password, card or account details" },
  rush: { key: "sgRush", means: "rushes or scares the reader, for example a threat to block, cut off or fine them soon" },
  link: { key: "sgLink", means: "tells the reader to open a link, install an app or call a number given in the message" },
  secret: { key: "sgSecret", means: "tells the reader to keep it secret or not to ask anyone" },
  prize: { key: "sgPrize", means: "promises a prize, refund, job, easy money or guaranteed profit" },
} as const satisfies Record<string, { key: Key; means: string }>;
export type Sign = keyof typeof SIGNS;
export type Found = { sign: Sign; quote: string | null };

const squash = (text: string) => text.replace(/\s+/g, " ").trim();

/** Keeps known signs, once each, and a quote only if it really is in the message. */
export function readSigns(value: unknown, message: string): Found[] | null {
  const signs = (value as { signs?: unknown } | null)?.signs;
  if (!Array.isArray(signs)) return null;
  const whole = squash(message);
  const found: Found[] = [];
  for (const item of signs) {
    const sign = item?.sign as Sign;
    if (!Object.hasOwn(SIGNS, sign) || found.some((f) => f.sign === sign)) continue;
    const quote = typeof item.quote === "string" ? squash(item.quote) : "";
    found.push({ sign, quote: quote && whole.includes(quote) ? quote.slice(0, 140) : null });
  }
  return found;
}
