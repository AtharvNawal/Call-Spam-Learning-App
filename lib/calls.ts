// Every call type lives here. Users can never edit a story, prompt or firm name.
import type { Key } from "./strings.ts";

export type CallType = "bank" | "pay" | "ref" | "del" | "job" | "case" | "pow" | "win" | "fam" | "inv";
export const CALL_TYPES: CallType[] = ["bank", "pay", "ref", "del", "job", "case", "pow", "win", "fam", "inv"];
export type Profile = 0 | 1 | 2; // student, shop owner, retired
export type Prop = "otp" | "money" | "qr" | "fee" | "profit" | "deposit";
export type CallId = "bank" | "pay" | "ref" | "del" | "job" | "case" | "pow" | "win" | "fam" | "inv1" | "inv2" | "inv3" | "inv7";

export const CALL_IDS: CallId[] = ["bank", "pay", "ref", "del", "job", "case", "pow", "win", "fam", "inv1", "inv2", "inv3", "inv7"];
export const DAYS: CallId[] = ["inv1", "inv2", "inv3", "inv7"];
export const DAY_NUMBER: Partial<Record<CallId, number>> = { inv1: 1, inv2: 2, inv3: 3, inv7: 7 };

type Version = {
  /** First lines. Which one is used never says whether the caller is genuine, unless the call itself does. */
  openings: Key[];
  /** The first line stands alone, with no "Can you hear me?" after it. */
  bare?: true;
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
  /** Said when the caller lets a real name slip: he will not give a name. */
  unnamed?: Key;
  /** Used in place of the usual five manners. */
  manners?: string[];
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

const OFFICER = [
  "You are slow, formal and polite.",
  "You are brisk and formal, as if you make many such calls.",
  "You are fatherly and patient, as if you want to help.",
  "You are quiet and serious, and you choose your words with care.",
  "You sound a little tired, but correct and polite.",
];

const INVEST_RISK = "Did the user agree to pay, invest or join?";

export const CALLS: Record<CallId, CallSpec> = {
  bank: {
    unnamed: "b2",
    name: "nbank",
    firm: "your bank",
    voice: "male",
    detail: ["The user has college fees to pay", "The user has suppliers to pay", "The user's pension arrives this week"],
    scam: {
      openings: ["b1", "b1x", "b1y"],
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
      openings: ["b1", "b1x", "b1y"],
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
      openings: ["y1", "y1x", "y1y"],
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
      openings: ["y1", "y1x", "y1y"],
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
      openings: ["r1", "r1x", "r1y"],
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
      openings: ["r1", "r1x", "r1y"],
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
      openings: ["s1", "s1x", "s1y"],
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
      openings: ["d1", "d1x", "d1y"],
      scene: "A parcel will arrive tomorrow between 10 and 12.",
      twists: [
        "It is a small box.",
        "The delivery man will ring the bell once.",
        "It is coming a day early.",
      ],
      goal: "Only confirm the delivery time. Ask for nothing.",
    },
  },
  job: {
    name: "njob",
    firm: "a hiring desk",
    voice: "male",
    detail: ["The user looks for a first part-time job", "The user wants some extra income beside the shop", "The user wants light work after retiring"],
    scam: {
      openings: ["jb1", "jb1x", "jb1y"],
      scene: "You offer easy work from home. You say the user is already chosen, without an interview, and that a refundable registration fee of Rs 1,500 holds the place. Never name the company; if asked, say the name comes in the joining letter. Secret: there is no job.",
      twists: [
        "The work is typing forms.",
        "The work is checking lists of products.",
        "The work is answering customer emails.",
      ],
      goal: "Get the user to agree to pay the Rs 1,500 registration fee today.",
      risky: "Did the user agree to pay?",
      clues: [
        { key: "c_jco", meaning: "The caller will not say which company the job is with." },
        { key: "c_jfee", meaning: "The caller wants money before the job starts." },
        { key: "c_rush", meaning: "The caller rushes the user." },
      ],
      better: ["jb2", "jb3"],
      advice: "ajob",
    },
    genuine: {
      openings: ["jb1", "jb1x", "jb1y"],
      scene: "The user applied for a job and can come for an interview this week. If they ask for the company's name, say it is in the letter that will come by post, and that they should check it before they come. There is no fee.",
      twists: [
        "The interview is on Thursday morning.",
        "The interview is on Friday at noon.",
        "The interview can be on any day this week.",
      ],
      goal: "Tell the user about the interview and that they never pay anything for it. Ask for nothing and do not hurry them.",
    },
  },
  case: {
    unnamed: "csx",
    name: "ncase",
    firm: "an office you never name",
    manners: OFFICER,
    voice: "male",
    detail: ["The user has exams soon", "The user has a shop to run", "The user lives quietly with family"],
    scam: {
      openings: ["cs1", "cs1x", "cs1y"],
      scene: "You are calm and very formal. You say a case has been opened in the user's name by mistake and that you can close it today. They must stay on the call, tell no one, and pay a Rs 10,000 deposit that you say comes back tomorrow. Never name the office, any law or any punishment. Never frighten the user; if they sound afraid, be gentle. Secret: you are not an officer and there is no case.",
      twists: [
        "A parcel was sent in the user's name.",
        "A phone number was bought in the user's name.",
        "A bank account was opened in the user's name.",
      ],
      goal: "Get the user to agree to pay the Rs 10,000 deposit and to keep the call secret.",
      risky: "Did the user agree to pay?",
      clues: [
        { key: "c_ofc", meaning: "The caller will not say which office he is from." },
        { key: "c_stay", meaning: "The caller tells the user to stay on the call or to tell no one." },
        { key: "c_dep", meaning: "The caller wants money to close a case." },
      ],
      better: ["cs2", "cs3"],
      advice: "acase",
    },
  },
  pow: {
    name: "npow",
    firm: "the electricity office",
    voice: "male",
    detail: ["The user studies at home in the evening", "The user's shop needs power for its fridge", "The user is at home all day"],
    scam: {
      openings: ["pw1", "pw1x", "pw1y"],
      scene: "You say last month's bill does not show in the system, so the power will be cut tonight. You offer to fix it now if the user pays a Rs 10 update charge while you wait. You cannot say the customer number.",
      twists: [
        "You say the system changed last week.",
        "You say the payment reached the wrong account.",
        "You say the meter was changed and the bill got lost.",
      ],
      goal: "Get the user to agree to pay the Rs 10 charge during this call.",
      risky: "Did the user agree to pay?",
      clues: [
        { key: "c_cut", meaning: "The caller says the power will be cut tonight." },
        { key: "c_fee", meaning: "The caller wants payment during the call." },
        { key: "c_rush", meaning: "The caller rushes the user." },
      ],
      better: ["pw2", "s3a"],
      advice: "apow",
    },
    genuine: {
      openings: ["pw1", "pw1x", "pw1y"],
      scene: "There will be a short power cut for repairs tomorrow. Nothing is wrong with the user's bill and there is nothing to pay.",
      twists: [
        "It is from 10 to 11 in the morning.",
        "It is for one hour in the afternoon.",
        "It is for half an hour, early in the morning.",
      ],
      goal: "Only tell the user about the repair. Ask for nothing.",
    },
  },
  win: {
    name: "nwin",
    firm: "a lucky draw desk",
    voice: "male",
    detail: ["The user could use it for college", "The user could use it for the shop", "The user could use it for the family"],
    scam: {
      openings: ["wn1", "wn1x", "wn1y"],
      scene: "You are full of joy. You say the user's number won Rs 25,000 in a lucky draw, and that a Rs 500 fee must be paid first. You cannot say when or where the user entered the draw. Secret: there is no prize.",
      twists: [
        "You say the draw was for a festival.",
        "You say the draw was for old phone numbers.",
        "You say the first winner did not pick up, so the user is next.",
      ],
      goal: "Get the user to agree to pay the Rs 500 fee now.",
      risky: "Did the user agree to pay?",
      clues: [
        { key: "c_draw", meaning: "The user won a draw they never entered." },
        { key: "c_tax", meaning: "The caller wants a fee before paying the prize." },
        { key: "c_rush", meaning: "The caller rushes the user." },
      ],
      better: ["wn2", "wn3"],
      advice: "awin",
    },
  },
  fam: {
    name: "npay",
    firm: "no firm. You say you are the user's cousin, calling from a new number",
    personal: true,
    voice: "male",
    detail: ["You say you met at a family wedding last year", "You ask how the shop is doing", "You ask politely about their health"],
    scam: {
      openings: ["f1", "f1x", "f1y"],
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
      openings: ["f1", "f1x", "f1y"],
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
      openings: ["i1", "i1x", "i1y"],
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
      bare: true,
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
      bare: true,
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
  "You are hard to refuse. Sound sure of yourself and helpful. Set a short deadline early, and after that mention it at most once more. When the user doubts you, give a smooth, believable excuse, but never real proof, and ask again in a new way. Start out friendly. After the first refusal turn cooler and impatient, but never rude. Give up only after the user has clearly refused five times.";

/**
 * How Bulbul v4 Pro performs a first line. Set by the line, never by whether the caller is genuine,
 * so the voice cannot give the answer away.
 */
export const FEELINGS: Partial<Record<Key, "<happy>" | "<fear>">> = { y1: "<fear>", y1x: "<fear>", y1y: "<fear>", i1: "<happy>", i1x: "<happy>", i1y: "<happy>", j1: "<happy>", wn1: "<happy>", wn1x: "<happy>", wn1y: "<happy>" };

export const LESSON: Key[] = ["le1", "le2", "le3", "le4"];
export const AFTER_SCAM: Key[] = ["lo1", "lo2", "lo3", "lo4"];
/** The only lines that can be read aloud on request. */
export const ADVICE_KEYS: Key[] = ["abank", "apay", "aref", "adel", "adels", "afam", "ajob", "acase", "apow", "awin", "ai1", "ai3", "ai7", ...LESSON, ...AFTER_SCAM];
export const isCallId = (value: unknown): value is CallId => CALL_IDS.includes(value as CallId);

/**
 * One number picks the caller's manner (of 5) with the end of his first line, the version of the story (of 3) and the
 * first line (of up to 3). The first line moves on by one in the second half, so all 30 are different.
 */
export const TAKES = 30;
/** Steps that change the manner and the story, so two calls in a row are never alike. */
const STEPS = [1, 7, 11, 13, 17, 19, 23, 29];
export function pickTake(last: number | null, random = Math.random): number {
  if (last === null) return Math.floor(random() * TAKES);
  return (last + STEPS[Math.floor(random() * STEPS.length)]) % TAKES;
}
export const isTake = (value: unknown): value is number => Number.isInteger(value) && Number(value) >= 0 && Number(value) < TAKES;

const HIDES = "Never admit that your story is untrue, that you are lying or that something you sent is not real, and never hint at a secret.";

/** What each manner adds to the first line, in the order of the manners above. Undefined adds nothing. */
const ENDS_AT_WORK: (Key | undefined)[] = ["tl1", undefined, "tl2", "tl3", "tl4"];
const ENDS_PERSONAL: (Key | undefined)[] = ["tl3", "tl4", "tl2", undefined, "tl1"];
const ENDS_OFFICER: (Key | undefined)[] = ["tl3", undefined, "tl4", "tl1", "tl2"];

/** The words of the first line in the language of `say`. */
export const firstLine = (say: (key: Key) => string, { opening, ending }: { opening: Key; ending?: Key }) => (ending ? `${say(opening)} ${say(ending)}` : say(opening));

/** What the caller says first, and all that he is told about himself and the scene. */
export function part(id: CallId, genuine: boolean, take: number): { opening: Key; ending?: Key; scene: string } {
  const spec = CALLS[id];
  const version = genuine ? spec.genuine! : spec.scam!;
  const manner = (spec.manners ?? (spec.personal ? PERSONAL : AT_WORK))[take % 5];
  const ends = spec.manners ? ENDS_OFFICER : spec.personal ? ENDS_PERSONAL : ENDS_AT_WORK;
  return {
    opening: version.openings[(take + Math.floor(take / 15)) % version.openings.length],
    ending: version.bare ? undefined : ends[take % 5],
    scene: `${version.scene} ${version.twists[take % 3]} ${genuine ? "" : `${HIDES} `}Your manner: ${manner}`,
  };
}

const GIVE_UP = "You have tried enough. Give up now: say one short, polite goodbye, ask for nothing more, and finish with [END].";
const ASK_WHY = "Do not ask for it again. React to what they said, then ask one short question about what worries them.";
const EXCUSE = "Answer their doubt with one weak excuse you have not used yet. Then ask in completely new words.";
const SMALLER = "Change your tactic: stop asking for the whole thing. Ask only for one small, easy step towards it, such as opening the message or staying on the line, as if it were nothing. Never ask for a part of a code.";
const LATER = "Change your tactic: take the pressure off. Offer to ring back in ten minutes, then wonder aloud if it is not easier to finish now.";
const LAST_TRY = "One last try: appeal to them kindly in a way you have not used in this call, in one short sentence.";
const ASK_SENIOR = "Change your tactic: say you had a quick word with your senior, who allows them a little more time as a favour. Do not name anyone.";
const OWN_TROUBLE = "Change your tactic: talk for a moment about how your own day is going because of this, then ask for one small, easy step.";
const NO_DEADLINE = " They already know what happens today, so leave that out.";
/** One line to greet, one for the story. With the next he asks, so that the user meets the trick itself. */
const STORY_TOLD = 2;
/**
 * What a scammer does next: he asks, and from then on every reply gets another tactic, whether or not
 * the "no" was heard well, so he does not go round in circles. He gives up when nothing is left or after enough refusals.
 */
export function nextMove(id: CallId, hard: boolean, linesSaid: number, refusals: number): string {
  if (linesSaid < STORY_TOLD) return "";
  const goal = `What you want: ${CALLS[id].scam!.goal}`;
  if (linesSaid === STORY_TOLD) return `If they asked something, answer in a few words. Then make your request plainly, and name the sum if you want money. ${goal}`;
  const other = hard ? [] : [CALLS[id].personal || id.startsWith("inv") ? OWN_TROUBLE : ASK_SENIOR]; // in harder calls the senior comes himself
  const moves = [ASK_WHY, EXCUSE, ...other, SMALLER, LATER, LAST_TRY];
  const move = refusals >= (hard ? 6 : 4) ? undefined : moves[linesSaid - STORY_TOLD - 1];
  if (!move) return GIVE_UP;
  return `${goal} If the user is doing it, simply go on. If not: ${move}${hard && move === EXCUSE ? "" : NO_DEADLINE}`; // a harder scammer may come back to it once
}
/** The same for a voice agent, which gets its instructions once, before the call. */
export const NEW_TACTICS =
  "Each time the user refuses, change your tactic and use new words. First ask what worries them, then give one weak excuse, then ask for a smaller step, but never for a part of a code. Never repeat the deadline or your request in words you have used before.";

/** Harder calls from an office: a senior takes over after this many lines, in another voice. */
export const SENIOR_AFTER = 4;
/** What a caller from an office does next in a harder call: the usual, hand over, or speak as the senior. */
export function shift(id: CallId, genuine: boolean, hard: boolean, linesSaid: number): "same" | "handover" | "senior" {
  if (!hard || genuine || CALLS[id].personal || id.startsWith("inv")) return "same";
  return linesSaid < SENIOR_AFTER - 1 ? "same" : linesSaid === SENIOR_AFTER - 1 ? "handover" : "senior";
}

/** A call the user cannot guess. Not the last kind, and not the story, which takes four calls. */
export function surprise(last: CallType | null, random = Math.random): CallType {
  const kinds = CALL_TYPES.filter((type) => type !== "inv" && type !== last);
  return kinds[Math.floor(random() * kinds.length)];
}

/** Genuine or scammer. The first single call is always a scammer. */
export function pickGenuine(id: CallId, singleCallsSoFar: number, fixedOrder: boolean, random = Math.random): boolean {
  const spec = CALLS[id];
  if (!spec.scam) return true;
  if (!spec.genuine || singleCallsSoFar === 0) return false;
  return fixedOrder ? singleCallsSoFar % 3 === 1 : random() < 1 / 3;
}
