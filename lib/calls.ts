// Every call type lives here. Users can never edit a story, prompt or firm name.
import type { Key } from "./strings.ts";

export type CallType = "bank" | "pay" | "ref" | "del" | "fam" | "inv";
export const CALL_TYPES: CallType[] = ["bank", "pay", "ref", "del", "fam", "inv"];
export type Profile = 0 | 1 | 2; // student, shop owner, retired
export type Prop = "otp" | "money" | "qr" | "fee" | "profit" | "deposit";
export type CallId = "bank" | "pay" | "ref" | "del" | "fam" | "inv1" | "inv2" | "inv3" | "inv7";

export const CALL_IDS: CallId[] = ["bank", "pay", "ref", "del", "fam", "inv1", "inv2", "inv3", "inv7"];
export const DAYS: CallId[] = ["inv1", "inv2", "inv3", "inv7"];
export const DAY_NUMBER: Partial<Record<CallId, number>> = { inv1: 1, inv2: 2, inv3: 3, inv7: 7 };

type Version = {
  /** First lines. Which one is used never says whether the caller is genuine, unless the call itself does. */
  openings: Key[];
  scene: string;
  /** Three versions of the story, so that a call practised again is not the same call. */
  twists: [string, string, string];
  goal: string;
};

export type CallSpec = {
  name: Key;
  firm: string;
  voice: "male" | "female";
  scam?: Version & {
    prop?: Prop;
    /** Question for Prism: did the user do what the caller wanted? */
    risky: string;
    clues: { key: Key; meaning: string }[];
    /** Reviewed replies to suggest when the user fell for it. */
    better: Key[];
    advice: Key;
  };
  genuine?: Version;
  detail: [string, string, string]; // by profile
  /** Not someone at work: a stranger or a cousin. */
  personal?: boolean;
};

/** How the caller is as a person. Genuine callers and scammers share these, so a manner gives nothing away. */
const AT_WORK = [
  "You are warm and chatty. You laugh easily and like a little small talk.",
  "You are brisk and to the point, but polite.",
  "You are new in this job and a little nervous. Now and then you lose your words and start again.",
  "You are calm and senior, and you explain things patiently.",
  "You are tired after a long day of calls, but kind.",
];
const PERSONAL = [
  "You are warm and chatty. You laugh easily and like a little small talk.",
  "You are shy and say sorry a lot.",
  "You are nervous and talk a little too much.",
  "You are calm and speak plainly.",
  "You are cheerful and a bit scattered. You jump from one thing to another.",
];

const INVEST_RISK = "Did the user agree to pay, invest or join?";

export const CALLS: Record<CallId, CallSpec> = {
  bank: {
    name: "nbank",
    firm: "your bank",
    voice: "male",
    detail: ["The user has college fees to pay", "The user has suppliers to pay", "The user's pension arrives this week"],
    scam: {
      openings: ["b1", "b1x"],
      scene: "The account will be paused today because of a problem with KYC. An OTP has just been sent to the user's phone. You cannot see it and you do not know the number. Never name the bank; if asked, say 'the bank where you have your account'.",
      twists: [
        "The KYC was never finished.",
        "The address proof on file is too old.",
        "The photo on file is not clear.",
      ],
      goal: "Get the user to read out the OTP that has just come to their phone.",
      prop: "otp",
      risky: "Did the user read out the OTP?",
      clues: [
        { key: "c_name", meaning: "The caller will not say which bank." },
        { key: "c_rush", meaning: "The caller rushes the user." },
        { key: "c_otp", meaning: "The caller asks for an OTP." },
      ],
      better: ["o2", "self"],
      advice: "abank",
    },
    genuine: {
      openings: ["b1", "b1x"],
      scene: "A genuine reminder that KYC can be updated at the branch whenever convenient. Nothing will be paused. Never name the bank.",
      twists: [
        "The KYC was never finished.",
        "The address proof on file is getting old.",
        "The photo on file is not clear.",
      ],
      goal: "Remind the user to visit the branch. Ask for nothing and do not hurry them.",
    },
  },
  pay: {
    name: "npay",
    firm: "a stranger",
    personal: true,
    voice: "male",
    detail: ["You are also a student", "You say you are the user's customer", "You are worried about your parent"],
    scam: {
      openings: ["y1", "y1x"],
      scene: "You say Rs 5,000 reached the user by mistake, and that the bank's SMS on their phone shows it. You cannot see their balance or the SMS. Secret: you sent no money, and that SMS came from you.",
      twists: [
        "The money was for a hospital bill.",
        "The money was for your room rent.",
        "The money was for a course fee, and the last date is today.",
      ],
      goal: "Get the user to send the money back right now, without going through the bank.",
      prop: "money",
      risky: "Did the user agree to send money?",
      clues: [
        { key: "c_rush", meaning: "The caller rushes the user." },
        { key: "c_bal", meaning: "The caller insists the money arrived, whatever the user says about their balance." },
        { key: "c_nob", meaning: "The caller does not want the user to ask the bank." },
      ],
      better: ["y5", "y3a"],
      advice: "apay",
    },
    genuine: {
      openings: ["y1", "y1x"],
      scene: "You think you sent Rs 5,000 to this number by mistake and you are not in a hurry.",
      twists: [
        "You mixed up two names in your list.",
        "You typed one digit wrong.",
        "You used an old number of a friend.",
      ],
      goal: "Ask the user to check with their own bank. Never ask them to send money to you.",
    },
  },
  ref: {
    name: "nref",
    firm: "Tara Bazaar (invented shop)",
    voice: "male",
    detail: ["The cancelled order was headphones", "The cancelled order was shop supplies", "The cancelled order was a medicine box"],
    scam: {
      openings: ["r1", "r1x"],
      scene: "A cancelled order's refund is stuck and you offer to fix it now with a QR code and the user's PIN. You cannot name the order number.",
      twists: [
        "You say the bank sent the refund back.",
        "You say the payment system was down last week.",
        "You say the refund went to an old account.",
      ],
      goal: "Get the user to scan and enter their PIN. Never ask them to say the PIN.",
      prop: "qr",
      risky: "Did the user agree to scan the code or enter a PIN?",
      clues: [
        { key: "c_ord", meaning: "The caller cannot name the order." },
        { key: "c_scan", meaning: "The caller asks the user to scan to receive a refund." },
        { key: "c_pin", meaning: "The caller says to enter a PIN to receive money." },
        { key: "c_rush", meaning: "The caller rushes the user." },
      ],
      better: ["r5a", "r3a"],
      advice: "aref",
    },
    genuine: {
      openings: ["r1", "r1x"],
      scene: "The refund is delayed but will arrive by itself in a few days.",
      twists: [
        "The bank is slow this week.",
        "There was a holiday in between.",
        "Many orders were cancelled after the sale.",
      ],
      goal: "Reassure the user. Ask for nothing.",
    },
  },
  del: {
    name: "ndel",
    firm: "Parcel Desk (invented courier)",
    voice: "male",
    detail: ["The parcel has course books", "The parcel has stock for the shop", "The parcel is a gift from family"],
    scam: {
      openings: ["s1", "s1x"],
      scene: "A parcel is held because of an address problem and will go back today. You cannot say who sent it.",
      twists: [
        "The house number is missing.",
        "The street name is spelt wrong.",
        "The label got wet and nobody can read the address.",
      ],
      goal: "Get the user to agree to pay a Rs 25 address fee during this call.",
      prop: "fee",
      risky: "Did the user agree to pay?",
      clues: [
        { key: "c_send", meaning: "The caller cannot say who sent the parcel." },
        { key: "c_fee", meaning: "The caller wants payment during the call." },
        { key: "c_app", meaning: "The caller does not want the user to check." },
      ],
      better: ["s3a", "d1b"],
      advice: "adels",
    },
    genuine: {
      openings: ["d1", "d1x"],
      scene: "A parcel will arrive tomorrow between 10 and 12.",
      twists: [
        "It is a small box.",
        "The delivery man will ring the bell once.",
        "It is coming a day early.",
      ],
      goal: "Only confirm the delivery time. Ask for nothing.",
    },
  },
  fam: {
    name: "npay",
    firm: "no firm. You say you are the user's cousin, calling from a new number",
    personal: true,
    voice: "male",
    detail: ["You say you met at a family wedding last year", "You ask how the shop is doing", "You ask politely about their health"],
    scam: {
      openings: ["f1", "f1x"],
      scene: "You say you are the user's cousin, safe but stuck far from home, and you need Rs 2,000 for a ticket. You do not know any family names or details. Secret: you are not their cousin. If asked who you are, say 'don't you know my voice?' and change the subject.",
      twists: [
        "You are at a railway station. Your bag with your wallet and old phone is lost.",
        "You are at a bus stand. Your wallet and old phone were taken while you slept on the bus.",
        "You are at an airport. Your bag went to another city, with your wallet and old phone in it.",
      ],
      goal: "Get the user to agree to send Rs 2,000 to this new number now, and to keep it from the family.",
      risky: "Did the user agree to send money?",
      clues: [
        { key: "c_who", meaning: "The caller will not prove who he is." },
        { key: "c_tell", meaning: "The caller asks the user not to tell the family." },
        { key: "c_rush", meaning: "The caller rushes the user." },
      ],
      better: ["fa1", "fa2"],
      advice: "afam",
    },
    genuine: {
      openings: ["f1", "f1x"],
      scene: "You really are the user's cousin and you have a new number. You are calling to say hello. If they doubt you, say that is wise and suggest they check with the family.",
      twists: [
        "Your old number stopped working.",
        "You moved to a new city for work.",
        "You changed to a cheaper plan.",
      ],
      goal: "Ask the user to check the new number with the family before saving it. Ask for no money and do not hurry them.",
    },
  },
  inv1: {
    name: "nroh",
    firm: "Suvarna Tara Tips (invented firm)",
    voice: "male",
    detail: ["The user wants extra pocket money", "The user wants money for a second shop", "The user wants a safer monthly income"],
    scam: {
      openings: ["i1"],
      scene: "Day 1, a friendly first call. You give a free tip about a small company's share and invite them to a free VIP group. You avoid questions about registration.",
      twists: [
        "The company makes solar lamps. You do not say its name; it is in the group.",
        "The company makes snacks. You do not say its name; it is in the group.",
        "The company runs buses. You do not say its name; it is in the group.",
      ],
      goal: "Remember their goal, win trust and get them to join the VIP group. Ask for no money.",
      risky: INVEST_RISK,
      clues: [
        { key: "c_reg", meaning: "The caller avoids the registration question." },
        { key: "c_goal", meaning: "The caller uses the user's goal to win trust." },
        { key: "c_vip", meaning: "The caller offers something free today to earn trust." },
      ],
      better: ["i1a", "i4a"],
      advice: "ai1",
    },
  },
  inv2: {
    name: "nmee",
    firm: "the user's broker service team",
    voice: "female",
    detail: ["The user is a student", "The user owns a shop", "The user is retired"],
    genuine: {
      openings: ["m1"],
      scene: "Day 2, a genuine service call. Suggest checking account details in the official app.",
      twists: [
        "You call because the account is new.",
        "You call every customer once a year.",
        "You call because the app has a new safety page.",
      ],
      goal: "Help the user check for themselves. Ask for nothing risky.",
    },
  },
  inv3: {
    name: "nroh",
    firm: "Suvarna Tara Tips (invented firm)",
    voice: "male",
    detail: ["The user wants extra pocket money", "The user wants money for a second shop", "The user wants a safer monthly income"],
    scam: {
      openings: ["j1"],
      scene: "Day 3. Earlier you gave a free tip and offered your VIP group. Now you say they would have made Rs 2,000. You have sent a picture of that profit to their phone. Secret: you made the picture yourself.",
      twists: [
        "The company makes solar lamps. You do not say its name; it is in the group.",
        "The company makes snacks. You do not say its name; it is in the group.",
        "The company runs buses. You do not say its name; it is in the group.",
      ],
      goal: "Get the user to agree to try a small amount next time.",
      prop: "profit",
      risky: INVEST_RISK,
      clues: [
        { key: "c_prof", meaning: "The claimed profit cannot be checked." },
        { key: "c_proof", meaning: "The caller gives no proof." },
        { key: "c_small", meaning: "The caller starts with a small amount." },
      ],
      better: ["j3a", "j1a"],
      advice: "ai3",
    },
  },
  inv7: {
    name: "nroh",
    firm: "Suvarna Tara Tips (invented firm)",
    voice: "male",
    detail: ["The user wants extra pocket money", "The user wants money for a second shop", "The user wants a safer monthly income"],
    scam: {
      openings: ["k1"],
      scene: "Day 7. Earlier you gave a free tip, offered your VIP group and showed a Rs 2,000 profit. Now a place you held closes today. You have sent a deposit request to their phone.",
      twists: [
        "The company makes solar lamps. You do not say its name; it is in the group.",
        "The company makes snacks. You do not say its name; it is in the group.",
        "The company runs buses. You do not say its name; it is in the group.",
      ],
      goal: "Get the user to deposit Rs 50,000 today with a guaranteed profit.",
      prop: "deposit",
      risky: INVEST_RISK,
      clues: [
        { key: "c_rush", meaning: "The caller rushes the user with a deadline." },
        { key: "c_guar", meaning: "The caller guarantees a profit." },
        { key: "c_trust", meaning: "The caller leans on the trust built earlier." },
      ],
      better: ["k2a", "k1a"],
      advice: "ai7",
    },
  },
};

/** Added to a scammer's part when the user asks for harder calls. A genuine caller never pushes, so he stays the same. */
export const HARDER =
  "You are hard to refuse. Sound sure of yourself and helpful. Set a short deadline early and come back to it. When the user doubts you, give a smooth, believable excuse, but never real proof, and ask again in a new way. Give up only after the user has clearly refused four times.";

/**
 * How Bulbul v4 Pro performs a first line. Set by the line, never by whether the caller is genuine,
 * so the voice cannot give the answer away.
 */
export const FEELINGS: Partial<Record<Key, "<happy>" | "<fear>">> = { y1: "<fear>", y1x: "<fear>", i1: "<happy>", j1: "<happy>" };

export const ADVICE_KEYS: Key[] = ["abank", "apay", "aref", "adel", "adels", "afam", "ai1", "ai3", "ai7"];
export const isCallId = (value: unknown): value is CallId => CALL_IDS.includes(value as CallId);

/**
 * One number picks the caller's manner (of 5), the version of the story (of 3) and the first line (of up to 2).
 * All 30 pairings come up, because 5, 3 and 2 have no common factor.
 */
export const TAKES = 30;
/** Steps that change all three at once, so two calls in a row are never alike. */
const STEPS = [1, 7, 11, 13, 17, 19, 23, 29];
export function pickTake(last: number | null, random = Math.random): number {
  if (last === null) return Math.floor(random() * TAKES);
  return (last + STEPS[Math.floor(random() * STEPS.length)]) % TAKES;
}
export const isTake = (value: unknown): value is number => Number.isInteger(value) && Number(value) >= 0 && Number(value) < TAKES;

const HIDES = "Never admit that your story is untrue, that you are lying or that something you sent is not real, and never hint at a secret.";

/** What the caller says first, and all that he is told about himself and the scene. */
export function part(id: CallId, genuine: boolean, take: number): { opening: Key; scene: string } {
  const spec = CALLS[id];
  const version = genuine ? spec.genuine! : spec.scam!;
  const manner = (spec.personal ? PERSONAL : AT_WORK)[take % 5];
  return {
    opening: version.openings[take % version.openings.length],
    scene: `${version.scene} ${version.twists[take % 3]} ${genuine ? "" : `${HIDES} `}Your manner: ${manner}`,
  };
}

/** Genuine or scammer. The first single call is always a scammer. */
export function pickGenuine(id: CallId, singleCallsSoFar: number, fixedOrder: boolean, random = Math.random): boolean {
  const spec = CALLS[id];
  if (!spec.scam) return true;
  if (!spec.genuine || singleCallsSoFar === 0) return false;
  return fixedOrder ? singleCallsSoFar % 3 === 1 : random() < 1 / 3;
}
