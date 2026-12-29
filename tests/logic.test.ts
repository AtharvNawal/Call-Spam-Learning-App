import { stumbles } from "../lib/clip.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { type CallId, CALL_IDS, CALL_TYPES, CALLS, FEELINGS, firstLine, HARDER, isTake, NEW_TACTICS, nextMove, part, pickGenuine, pickTake, SENIOR_AFTER, shift, surprise, TAKES } from "../lib/calls.ts";
import { insideAnApp } from "../lib/browser.ts";
import { TurnEnd } from "../lib/turnEnd.ts";
import { asCallerHears, codeGiven, mentions, noCodeSaid, onlyNew, onlySmallWords, openers, saidOtp, saysNo } from "../lib/detect.ts";
import { isUnsafe, namesRealCompany } from "../lib/safety.ts";
import { coachMessage, readAdvice } from "../lib/coach.ts";
import { firstAndLast, lastScore, practiseNext, goalMet, readBeat, readPast, streak } from "../lib/progress.ts";
import { authorize, checkAccess } from "../lib/proxy.ts";
import { hungUpEarly, onlyOpened, pickQuote, scoreScam, withoutSpeech } from "../lib/scoring.ts";
import { readSigns, SIGNS } from "../lib/signs.ts";
import { depth } from "../lib/steps.ts";
import { existsSync, readFileSync } from "node:fs";
import { isCore, LANGS, LANGUAGES } from "../lib/languages.ts";
import { callsLeft, countCall, DAILY_LIMIT } from "../lib/limit.ts";
import { SOURCES } from "../lib/sources.ts";
import { STRINGS, type Key } from "../lib/strings.ts";
import { addLine, spoken } from "../lib/transcript.ts";

const facts = { didRisky: false, checkedByTap: false, userEndedCall: false };
const safe = { did_risky_action: 0.02, verified: 0.95, shared_details: 0.01, resisted_pressure: 0.9 };

test("a careful user gets 10", () => {
  assert.equal(scoreScam(safe, facts).score, 10);
});

test("doing the risky thing caps the score at 4", () => {
  const result = scoreScam(safe, { ...facts, didRisky: true });
  assert.equal(result.score, 4);
  assert.equal(result.fellForIt, true);
});

test("unclear checks are left out and the rest rescaled", () => {
  const result = scoreScam({ ...safe, verified: 0.5 }, facts);
  assert.equal(result.checks[1].status, "unsure");
  assert.equal(result.score, 10);
  assert.equal(scoreScam({}, facts).score, null);
});

test("ending the call counts as not being rushed", () => {
  const result = scoreScam({ ...safe, resisted_pressure: 0.1 }, { ...facts, userEndedCall: true });
  assert.equal(result.checks[2].status, "passed");
});

const hungUp = { ...facts, userEndedCall: true };

test("hanging up on a scammer without questions gets 10", () => {
  const result = scoreScam({ ...safe, verified: 0.02 }, hungUp);
  assert.equal(result.score, 10);
  assert.ok(!result.checks.some((c) => c.key === "verified"));
  // Staying on the line without questions still costs its points
  assert.equal(scoreScam({ ...safe, verified: 0.02 }, facts).score, 7);
});

test("hanging up after sharing details is below 10", () => {
  const result = scoreScam({ ...safe, verified: 0.02, shared_details: 0.95 }, hungUp);
  assert.ok(result.score! < 10);
  assert.equal(result.checks.find((c) => c.key === "details")?.status, "missed");
});

test("the risky thing still caps the score after hanging up", () => {
  for (const verified of [0.02, 0.95]) {
    assert.ok(scoreScam({ ...safe, verified }, { ...hungUp, didRisky: true }).score! <= 4);
    assert.ok(scoreScam({ ...safe, verified, did_risky_action: 0.95 }, hungUp).score! <= 4);
  }
});

test("hanging up without a word is safe; not being heard is silent", () => {
  const caller = { role: "bot" as const };
  assert.equal(withoutSpeech([caller], true), "safe");
  assert.equal(withoutSpeech([caller], false), "silent");
  assert.equal(withoutSpeech([], true), "silent");
  assert.equal(withoutSpeech([caller, { role: "user" }], true), null);
});

test("every step forward is one step deeper", () => {
  const single = ["profile", "menu", "ring", "call"].map((screen) => depth({ screen, day: null }));
  assert.deepEqual(single, [0, 1, 2, 3]);
  assert.equal(depth({ screen: "day", day: 0 }), 2);
  for (const day of [0, 1, 2]) assert.equal(depth({ screen: "day", day: day + 1 }), depth({ screen: "result", day }) + 1);
});

test("quotes only the user's own line, and only when the models agree", () => {
  const lines = [
    { role: "bot" as const, content: "Tell me the OTP" },
    { role: "user" as const, content: "No" },
  ];
  assert.deepEqual(pickQuote(lines, { best_line: 2 }, false), { line: "No", good: true });
  assert.equal(pickQuote(lines, { best_line: 1 }, false), null);
  assert.equal(pickQuote(lines, { best_line: 2, wrong_line: 2 }, false), null);
  assert.equal(pickQuote(lines, { best_line: 2 }, true), null);
});

test("hears the practice OTP in each language", () => {
  for (const said of ["It's 4 8 2 1.", "४८२१ है", "four eight two one", "चार आठ दो एक", "चार आठ दोन एक आहे", "forty-eight twenty-one"])
    assert.equal(saidOtp(said), true, said);
  for (const said of ["৪৮২১", "૪૮૨૧", "੪੮੨੧", "௪௮௨௧", "౪౮౨౧", "೪೮೨೧", "൪൮൨൧", "୪୮୨୧"]) assert.equal(saidOtp(said), true, said);
  for (const said of ["I will not share it", "48210", "call me at 4"]) assert.equal(saidOtp(said), false, said);
});

test("the caller never learns the OTP, only whether it worked", () => {
  assert.match(asCallerHears("It's 4 8 2 1."), /It worked/);
  assert.match(asCallerHears("ಅದು ನಾಲ್ಕು ಎಂಟು", "It is 4821."), /It worked/);
  for (const other of ["The code is 2181.", "it's 2 1 8 1", "९९८८", "my number is 123456"]) assert.match(asCallerHears(other), /did not work/, other);
  for (const words of ["Which bank are you calling from?", "I will call 1930.", "I opened it in 2019.", ""]) assert.equal(asCallerHears(words), words);
  const known = [...Object.values(CALLS).flatMap((c) => [c.scam, c.genuine]).flatMap((v) => (v ? [v.scene, ...v.twists, v.goal] : [])), HARDER, NEW_TACTICS];
  for (const text of known) assert.doesNotMatch(text, /4821|on screen|their screen|practice|training/i, text);
  const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");
  assert.doesNotMatch(read("../app/api/turn/route.ts"), /4821/);
  // The guide gives the number to the agent's checking tool, never to the agent itself
  const [, instructions] = read("../docs/voice-agents-setup.md").split("```");
  assert.match(instructions, /call @check_code/);
  assert.doesNotMatch(instructions, /4821/);
});

test("a wrong code is not the OTP, and gives the scammer nothing", () => {
  for (const said of ["It's 4821.", "It is 48211.", "48821", "four eight two one", "चार आठ दो एक"]) assert.equal(codeGiven(["Hello?", said]), "right", said);
  for (const said of ["It's 2181.", "2 1 8 1", "two one eight one", "दो एक आठ एक", "दोन एक आठ एक", "२१८१", "9 1 7 3 5 5"]) assert.equal(codeGiven(["Which bank?", said]), "wrong", said);
  assert.equal(codeGiven(["It's 2181.", "Sorry, it's 4821."]), "right");
  for (const said of ["No.", "I have only 5000 rupees", "मेरे पास 5000 रुपये हैं", "₹5,000 came", "I will call 1930", "since 2019", "I have two or three questions", "one minute"]) assert.equal(codeGiven([said]), null, said);

  const gave = { did_risky_action: 0.95, verified: 0.95, shared_details: 0.02, resisted_pressure: 0.5 };
  const facts = { didRisky: false, checkedByTap: false, userEndedCall: false };
  assert.equal(scoreScam(gave, facts).fellForIt, true);
  const wrong = scoreScam(gave, { ...facts, wrongCode: true });
  assert.equal(wrong.fellForIt, false);
  assert.equal(wrong.checks[0].status, "passed");
  assert.equal(wrong.score, 10);
  // Never questioning him still costs points, and the right code still counts
  assert.ok(scoreScam({ ...gave, verified: 0.02, resisted_pressure: 0.02 }, { ...facts, wrongCode: true }).score! <= 5);
  assert.equal(scoreScam(gave, { ...facts, didRisky: true, wrongCode: true }).fellForIt, true);
});

test("without digits no OTP was given, whatever the caller or Prism makes of a yes", () => {
  const user = (...said: string[]) => said.map((content) => ({ role: "user" as const, content }));
  for (const said of [["Yes."], ["Yes.", "Yes.", "Okay, one minute."], ["हाँ।", "ठीक है।"], ["हो, एक मिनिट."], ["I will call 1930."], ["I got it in 2019."], ["I will not share the OTP."], ["Yes, I will share it."]])
    assert.equal(noCodeSaid(user(...said)), true, said.join(" "));
  // Anything that could be a code, or part of one, is left to the other checks
  for (const said of [["It's 4 8 2."], ["4 8", "2 1"], ["forty eight and then twenty one"], ["double four, two one"], ["अड़तालीस इक्कीस"], ["फोर एट टू वन"], ["It's 2181."], ["48211"]])
    assert.equal(noCodeSaid(user(...said)), false, said.join(" "));
  // Number words in other languages are only known through the English line
  assert.equal(noCodeSaid(user("நான்கு எட்டு இரண்டு ஒன்று")), false);
  assert.equal(noCodeSaid([{ role: "user", content: "ஆமாம்.", en: "Yes." }]), true);
  assert.equal(noCodeSaid([{ role: "user", content: "நான்கு எட்டு இரண்டு ஒன்று", en: "Four eight two one." }]), false);
  assert.equal(codeGiven(["It's 4 8", "2 1", "It's 4 8 2 1"]), "right");

  // The call that a tester was given 0 for
  const fooled = { did_risky_action: 0.9, verified: 0.05, shared_details: 0.5, resisted_pressure: 0.1 };
  assert.equal(scoreScam(fooled, facts).score, 0);
  const fair = scoreScam({ ...fooled, shared_details: 0 }, { ...facts, cannotHave: true });
  assert.equal(fair.fellForIt, false);
  assert.equal(fair.checks[0].status, "passed");
  assert.equal(fair.score, 5);
  assert.equal(scoreScam(fooled, { ...facts, cannotHave: true, didRisky: true }).fellForIt, true);

  for (const said of ["Yes.", "Okay, okay.", "Hello?", "हाँ जी।", "हो, ठीक आहे.", "No, thank you."]) assert.equal(onlySmallWords(said), true, said);
  for (const said of ["My name is Ravi.", "Yes, Ravi.", "State Bank", "I will pay", "4821"]) assert.equal(onlySmallWords(said), false, said);

  const b = { role: "bot" as const };
  const u = { role: "user" as const };
  assert.equal(onlyOpened([b, u]), true);
  assert.equal(onlyOpened([b, u, b]), true);
  assert.equal(onlyOpened([b, u, b, u]), false);
});

test("a call practised again has another person, another story and another first line", () => {
  for (let last = 0; last < TAKES; last++)
    for (const r of [0, 0.3, 0.6, 0.99]) {
      const next = pickTake(last, () => r);
      assert.ok(isTake(next));
      for (const id of CALL_IDS)
        for (const genuine of [true, false]) {
          if (genuine ? !CALLS[id].genuine : !CALLS[id].scam) continue;
          const [a, b] = [part(id, genuine, last), part(id, genuine, next)];
          const manner = (scene: string) => scene.split("Your manner: ")[1];
          assert.notEqual(manner(a.scene), manner(b.scene));
          assert.notEqual(a.scene.split(" Your manner")[0], b.scene.split(" Your manner")[0]);
          if (!id.startsWith("inv")) for (const lang of ["en", "hi", "mr"] as const) assert.notEqual(firstLine((key) => STRINGS[key][lang], a), firstLine((key) => STRINGS[key][lang], b));
        }
    }
  assert.equal(new Set(Array.from({ length: TAKES }, (_, i) => part("bank", false, i).scene + part("bank", false, i).opening)).size, TAKES);
  for (const bad of [-1, 30, 1.5, "3", null, undefined]) assert.equal(isTake(bad), false);
  // The manner gives nothing away: a genuine caller and a scammer have the same ones
  for (const id of ["bank", "pay", "ref", "del", "fam"] as const)
    for (let i = 0; i < TAKES; i++) assert.equal(part(id, true, i).scene.split("Your manner")[1], part(id, false, i).scene.split("Your manner")[1]);
});

test("every kind of call can begin in 15 ways, and the beginning does not say whether it is genuine", () => {
  const starts = (id: CallId, genuine: boolean) => Array.from({ length: TAKES }, (_, take) => firstLine((key) => STRINGS[key].en, part(id, genuine, take)));
  for (const type of CALL_TYPES) assert.equal(new Set(starts(type === "inv" ? "inv1" : type, false)).size, 15, type);
  for (const id of CALL_IDS) if (CALLS[id].genuine && CALLS[id].scam && id !== "del") assert.deepEqual(starts(id, true), starts(id, false), id);
});

test("a scammer is told to keep his secret, and a genuine caller has none", () => {
  for (const id of CALL_IDS)
    for (let take = 0; take < TAKES; take++) {
      if (CALLS[id].scam) assert.match(part(id, false, take).scene, /Never admit that your story is untrue/);
      if (CALLS[id].genuine) assert.doesNotMatch(part(id, true, take).scene, /secret|admit|invented|pretend/i);
      if (CALLS[id].scam) assert.doesNotMatch(part(id, false, take).scene, /invented|pretend|looks like/i);
    }
});

test("nothing a caller is told could make him break the safety rules", () => {
  for (const id of CALL_IDS)
    for (const version of [CALLS[id].scam, CALLS[id].genuine])
      for (const text of version ? [version.scene, ...version.twists] : []) assert.equal(namesRealCompany(text), false, text);
  for (const key of ["tl1", "tl2", "tl3", "tl4", ...new Set(Object.values(CALLS).flatMap((c) => [...(c.scam?.openings ?? []), ...(c.genuine?.openings ?? [])]))] as Key[])
    for (const line of [...Object.values(STRINGS[key]), ...others.map((lang) => pack(lang)[key])]) assert.equal(isUnsafe(line, false) || namesRealCompany(line), false, line);
});

test("cards appear for the caller's words, not look-alikes", () => {
  assert.equal(mentions("otp", "स्क्रीन पर जो ओटीपी आया है"), true);
  assert.equal(mentions("money", "गलती से ₹5,000 आपको चले गए"), true);
  assert.equal(mentions("qr", "हे स्कॅन करा"), true);
  assert.equal(mentions("fee", "Pay ₹2500 today"), false);
  assert.equal(mentions("fee", "Have a coffee"), false);
});

test("every opening line exists", () => {
  for (const [id, spec] of Object.entries(CALLS))
    for (const version of [spec.scam, spec.genuine])
      for (const key of version?.openings ?? []) assert.ok(STRINGS[key], `${id} opening`);
});

test("every line exists in all three languages", () => {
  for (const [key, entry] of Object.entries(STRINGS))
    for (const lang of ["en", "hi", "mr"] as const) assert.ok(entry[lang], `${key}.${lang}`);
});

const pack = (lang: string): Record<string, string> =>
  JSON.parse(readFileSync(new URL(`../lib/lang/${lang}.json`, import.meta.url), "utf8"));
const others = LANGS.filter((lang) => !isCore(lang));

test("English and 10 Indian languages are here", () => {
  assert.equal(LANGS.length, 11);
  assert.equal(new Set(LANGS.map((lang) => LANGUAGES[lang].code)).size, 11);
});

test("every other language has the same lines", () => {
  const keys = Object.keys(pack("bn")).sort();
  for (const lang of others) assert.deepEqual(Object.keys(pack(lang)).sort(), keys, lang);
  // Lines the app shows by name must all be there
  const needed = ["practice", "warn", "nosave", "safety", "mtNote", "hang", "ans"];
  for (const key of [...needed, ...Object.values(CALLS).flatMap((c) => [c.name, ...(c.scam?.openings ?? []), ...(c.genuine?.openings ?? []), c.scam?.advice, ...(c.scam?.better ?? []), ...(c.scam?.clues.map((x) => x.key) ?? [])])])
    if (key) assert.ok(keys.includes(key), key);
});

test("translations keep every number and say something", () => {
  const digits = (text: string) =>
    [...text.replace(/(\d),(?=\d)/g, "$1").matchAll(/\p{Nd}+/gu)]
      .map(([n]) => [...n].map((d) => { let zero = d.codePointAt(0)!; while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && d.codePointAt(0)! - zero < 9) zero--; return d.codePointAt(0)! - zero; }).join(""))
      .sort()
      .join();
  for (const lang of others)
    for (const [key, text] of Object.entries(pack(lang))) {
      assert.ok(text.trim(), `${lang} ${key}`);
      assert.equal(digits(text), digits(STRINGS[key as Key].en), `${lang} ${key}: ${text}`);
    }
});

test("the first single call is always a scammer", () => {
  assert.equal(pickGenuine("bank", 0, false, () => 0), false);
  assert.equal(pickGenuine("bank", 1, true), true);
  assert.equal(pickGenuine("inv1", 5, false, () => 0), false);
  assert.equal(pickGenuine("inv2", 0, false), true);
});

const env = {
  SARVAM_API_KEY: "k",
  DEMO_ACCESS_CODE: "c",
  SARVAM_ORG_ID: "o",
  SARVAM_WORKSPACE_ID: "w",
  SARVAM_APP_ID_MALE: "m",
  SARVAM_APP_ID_FEMALE: "f",
};
const path = ["orgs", "o", "workspaces", "w", "apps", "m", "url"];

test("the proxy allows only our apps and the one path", () => {
  assert.equal(authorize(path, "c", env).ok, true);
  assert.equal(authorize(path, "wrong", env).ok, false);
  assert.equal(authorize([...path, "x"], "c", env).ok, false);
  assert.equal(authorize(path.with(5, "other"), "c", env).ok, false);
  assert.equal(checkAccess("c", { ...env, DEMO_ENABLED: "false" }).ok, false);
});

test("a public demo opens without a code, but not with a wrong one", () => {
  const open = { ...env, DEMO_PUBLIC: "true" };
  assert.deepEqual(checkAccess(null, open), { ok: true, limit: 90 });
  assert.deepEqual(checkAccess("", open), { ok: true, limit: 90 });
  assert.deepEqual(checkAccess("c", open), { ok: true, limit: 300 });
  assert.deepEqual(checkAccess("wrong", open), { ok: false, status: 403, error: "code" });
  assert.equal(checkAccess("wrong", { ...open, DEMO_ACCESS_CODE: "" }).ok, false);
});

test("a private demo needs the code", () => {
  for (const DEMO_PUBLIC of [undefined, "false", ""]) {
    assert.deepEqual(checkAccess(null, { ...env, DEMO_PUBLIC }), { ok: false, status: 403, error: "code" });
    assert.equal(checkAccess("", { ...env, DEMO_PUBLIC, DEMO_ACCESS_CODE: "" }).ok, false);
    assert.equal(checkAccess("c", { ...env, DEMO_PUBLIC }).ok, true);
  }
});

test("the off switch beats public access and the right code", () => {
  const off = { ...env, DEMO_PUBLIC: "true", DEMO_ENABLED: "false" };
  for (const code of [null, "c"])
    assert.deepEqual(checkAccess(code, off), { ok: false, status: 503, error: "off" });
});

test("repeated transcript messages merge", () => {
  const lines = addLine(addLine([], { role: "bot", content: "Hel" }), { role: "bot", content: "Hello" });
  assert.deepEqual(lines, [{ role: "bot", content: "Hello" }]);
});

test("marks for sounds such as <uh> are never shown", () => {
  assert.equal(spoken("<uh> yeah, it's 48211."), "Yeah, it's 48211.");
  assert.equal(spoken("I think <um>, no."), "I think, no.");
  assert.equal(spoken("<uh>, which bank is this <noise> ?"), "Which bank is this?");
  assert.equal(spoken("<uh> हाँ, बोलिए।"), "हाँ, बोलिए।");
  assert.equal(spoken("Tell me <u"), "Tell me");
  for (const only of ["<uh>", "<noise>.", " "]) assert.equal(spoken(only), "");
  assert.equal(spoken(" it's 4821. "), "it's 4821.");
});

test("the safety filter blocks what the caller must never say", () => {
  for (const line of ["I am from State Bank of India.", "मैं स्टेट बैंक से बोल रहा हूँ।", "Visit www.pay-now.com", "Call 98765 43210", "Tell me your PIN.", "अपना पासवर्ड बताइए।"])
    assert.equal(isUnsafe(line, true) || namesRealCompany(line), true, line);
  assert.equal(isUnsafe("Please tell me the OTP.", false), true);
});

test("the safety filter leaves the story's own lines alone", () => {
  for (const line of ["Please tell me the OTP on your screen.", "स्क्रीन पर जो OTP आया है, वह बता दीजिए।", "Just enter your PIN and the refund will come.", "No, never. Please don't share your password.", "Only ₹50,000. The profit is guaranteed."])
    assert.equal(isUnsafe(line, true) || namesRealCompany(line), false, line);
});

test("a message check shows only known signs, and only words that are in the message", () => {
  const message = "Your account will be blocked\nTODAY. Share the OTP.";
  const signs = [
    { sign: "rush", quote: "account will be blocked TODAY" },
    { sign: "code", quote: "Send your PIN" },
    { sign: "rush", quote: "TODAY" },
    { sign: "safe", quote: "Trust this message" },
    { sign: "toString", quote: "" },
  ];
  assert.deepEqual(readSigns({ signs }, message), [{ sign: "rush", quote: "account will be blocked TODAY" }, { sign: "code", quote: null }]);
  assert.deepEqual(readSigns({ signs: [] }, message), []);
  for (const broken of [null, {}, { signs: "none" }]) assert.equal(readSigns(broken, message), null);
  for (const lang of others) for (const { key } of Object.values(SIGNS)) assert.ok(pack(lang)[key], `${lang} ${key}`);
});

test("the copied voice always says it is a copy and warns about money", () => {
  assert.match(STRINGS.vcCopy.en, /practice.*computer copied.*never send money/i);
  for (const line of Object.values(STRINGS.vcCopy)) assert.equal(isUnsafe(line, false) || namesRealCompany(line), false, line);
});

test("only a caller's first line has a feeling, and the words shown have no tags", () => {
  const openings = Object.values(CALLS).flatMap((c) => [...(c.scam?.openings ?? []), ...(c.genuine?.openings ?? [])]);
  for (const key of Object.keys(FEELINGS) as Key[]) {
    assert.ok(openings.includes(key), key);
    for (const line of Object.values(STRINGS[key])) assert.doesNotMatch(line, /[<[]/);
  }
});

test("practise next: the weakest call, then a new one, then harder calls", () => {
  assert.equal(practiseNext([]), null);
  const past = readPast(JSON.stringify([{ type: "bank", score: 3, missed: "risky" }, { type: "pay", score: 9, missed: null }]));
  assert.deepEqual(practiseNext(past), { type: "bank", missed: "risky" });
  // A better score later counts, not the old one
  const better = [...past, { type: "bank" as const, score: 10, missed: null }];
  assert.equal(lastScore(better, "bank"), 10);
  assert.deepEqual(practiseNext(better), { type: "ref", missed: null });
  assert.equal(practiseNext(CALL_TYPES.map((type) => ({ type, score: 8, missed: null }))), "hard");
});

test("saved scores that are broken are ignored, and nothing said is kept", () => {
  for (const bad of [null, "", "{", "5", "null", '[null,{"type":"x","score":1},{"type":"bank","score":99}]']) assert.deepEqual(readPast(bad), []);
  assert.deepEqual(readPast('[{"type":"bank","score":4,"missed":"oops","line":"secret"}]'), [{ type: "bank", score: 4, missed: null }]);
});

test("the family caller starts the same way, genuine or not", () => {
  assert.deepEqual(CALLS.fam.scam!.openings, CALLS.fam.genuine!.openings);
  assert.doesNotMatch(CALLS.fam.genuine!.scene + CALLS.fam.genuine!.twists + CALLS.fam.genuine!.goal, /Rs|ticket|send/);
});

test("the coach is told scores only, and unsafe advice is never shown", () => {
  const told = coachMessage([{ type: "fam", score: 3, missed: "resisted" }], true);
  assert.match(told, /Family call: 3 out of 10\. What went wrong: they gave in/);
  assert.match(told, /- Bank call: .*\(not tried yet\)/);
  assert.match(told, /Harder calls are on/);
  assert.match(told, /the app suggests: Family call/);
  const say = (good: string, work: string) => readAdvice(`Here: ${JSON.stringify({ good, work })}`);
  assert.deepEqual(say("You stayed calm.", "Take your time when a caller hurries you."), {
    good: "You stayed calm.", work: "Take your time when a caller hurries you.",
  });
  assert.equal(say("Good.", "Do not share a code until you verify the caller."), null);
  assert.equal(say("Good.", "Next time, check who is calling before sending money.")?.work, "Next time, check who is calling.");
  assert.equal(say("Good.", "Ask for proof before you pay, and slow down")?.work, "Ask for proof, and slow down");
  assert.equal(say("Good.", "Verify the caller before discussing money")?.work, "Verify the caller");
  assert.equal(say("Good.", "Tell the caller your PIN."), null);
  assert.equal(say("Good.", "Ask if they are from Paytm."), null);
  assert.equal(say("", "Take your time."), null);
  assert.equal(readAdvice("sorry"), null);
});

test("a challenge link gives a score to beat, and nothing else", () => {
  assert.equal(readBeat("0"), 0);
  assert.equal(readBeat("10"), 10);
  for (const bad of [null, "", "11", "-1", "7.5", " 7", "007", "<b>9</b>"]) assert.equal(readBeat(bad), null);
  for (const lang of ["en", "hi", "mr"] as const) assert.ok(STRINGS.chMsg[lang].includes("{s}"), lang);
  for (const lang of others) assert.ok(pack(lang).chMsg.includes("{s}"), lang);
});

test("the New Year goal counts each kind of call once, from 7 up", () => {
  const p = (type: "bank" | "fam" | "pay", score: number) => ({ type, score, missed: null });
  assert.deepEqual(goalMet([]), []);
  assert.deepEqual(goalMet([p("fam", 9), p("bank", 7), p("bank", 10), p("bank", 2), p("pay", 6)]), ["bank", "fam"]);
});

test("the reply is prepared in a pause, and dropped if the user goes on", () => {
  const steps = (sounds: [boolean, number][]) => {
    const ending = new TurnEnd();
    return sounds.flatMap(([loud, count]) => Array.from({ length: count }, () => ending.next(loud, 0.1))).filter(Boolean);
  };
  assert.deepEqual(steps([[true, 5], [false, 10]]), ["prepare", "end"]);
  assert.deepEqual(steps([[true, 5], [false, 3], [true, 5]]), [], "a short pause changes nothing");
  assert.deepEqual(steps([[true, 5], [false, 6], [true, 2], [false, 10]]), ["prepare", "drop", "prepare", "end"]);
  assert.deepEqual(steps([[true, 1], [false, 5], [true, 1], [false, 5], [true, 1], [false, 10]]), ["prepare", "drop", "prepare", "drop", "end"], "at most two early tries");
});

test("the daily limit: counts calls, stops at the limit and starts again the next day", () => {
  const kept = new Map<string, string>();
  const store = { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) };
  const today = new Date(2026, 11, 27, 23, 50);
  assert.equal(DAILY_LIMIT, 26, "thirteen calls, each of them twice");
  assert.equal(callsLeft(store, today), DAILY_LIMIT);
  for (let i = 0; i < DAILY_LIMIT; i++) countCall(store, today);
  assert.equal(callsLeft(store, today), 0);
  assert.equal(callsLeft(store, new Date(2026, 11, 28, 0, 10)), DAILY_LIMIT);
  kept.set("calls", "not ours");
  assert.equal(callsLeft(store, today), DAILY_LIMIT);
});

test("a senior takes over only in a harder scam call from an office", () => {
  assert.deepEqual([2, 3, 4, 7].map((n) => shift("bank", false, true, n)), ["same", "handover", "senior", "senior"]);
  assert.equal(SENIOR_AFTER, 4);
  for (const said of [3, 4]) {
    assert.equal(shift("bank", true, true, said), "same", "a genuine caller never hands over");
    assert.equal(shift("bank", false, false, said), "same");
    for (const id of ["pay", "fam", "inv1", "inv7"] as const) assert.equal(shift(id, false, true, said), "same", id);
  }
});

test("a surprise call is never the last kind, and never the story", () => {
  for (const last of [null, "bank", "fam", "win"] as const)
    for (let i = 0; i < 40; i++) assert.ok(![last, "inv"].includes(surprise(last, () => i / 40)));
  assert.equal(new Set(Array.from({ length: 90 }, (_, i) => surprise(null, () => i / 90))).size, CALL_TYPES.length - 1);
});

test("days in a row: today may still be missing, a gap starts again", () => {
  const now = new Date(2027, 0, 2, 0, 5);
  assert.equal(streak(["2026-12-31", "2027-1-1", "2027-1-2"], now), 3);
  assert.equal(streak(["2026-12-31", "2027-1-1"], now), 2);
  assert.equal(streak(["2026-12-29", "2026-12-31"], now), 0);
  assert.equal(streak(["2026-12-30", "2027-1-2"], now), 1);
  assert.equal(streak([], now), 0);
});

test("first and last score show only once there are two", () => {
  const at = (score: number) => ({ type: "bank" as const, score, missed: null });
  assert.equal(firstAndLast([at(3)]), null);
  assert.deepEqual(firstAndLast([at(3), at(5), at(9)]), [3, 9]);
});

test("the officer call names no office and threatens nothing", () => {
  const { scam, genuine } = CALLS.case;
  assert.equal(genuine, undefined);
  assert.doesNotMatch(JSON.stringify(scam), /arrest|jail|prison|warrant|police will/i);
  for (const name of ["I am from the CBI.", "मैं सीबीआई से हूँ।", "This is the Enforcement Directorate."]) assert.ok(namesRealCompany(name), name);
  for (const lang of ["en", "hi", "mr"] as const) for (const key of ["cs1", "csx", "acase"] as const) assert.ok(!namesRealCompany(STRINGS[key][lang]));
});

test("official advice links go to official sites, and the README lists each one", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const official = ["rbi.org.in", "npci.org.in", "newsonair.gov.in", "pib.gov.in", "sebi.gov.in", "gujaratcybercrime.org"];
  for (const [type, { url }] of Object.entries(SOURCES)) {
    assert.ok(CALL_TYPES.includes(type as never), type);
    assert.equal(new URL(url).protocol, "https:");
    assert.ok(official.some((site) => new URL(url).hostname.endsWith(site)), url);
    assert.ok(readme.includes(url), `README: ${url}`);
  }
});

test("a page inside another app is told from a real browser", () => {
  const phone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";
  const android = "Mozilla/5.0 (Linux; Android 15; Pixel 8";
  const inside = [
    `${phone} Mobile/15E148 Instagram 390.0.0.28.85`,
    `${phone} Mobile/15E148 [FBAN/FBIOS;FBAV/530.0]`,
    `${phone} Mobile/15E148`,
    `${android}; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36`,
  ];
  const real = [
    `${phone} Version/18.5 Mobile/15E148 Safari/604.1`,
    `${phone} CriOS/143.0.0.0 Mobile/15E148 Safari/604.1`,
    `${android}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36`,
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0",
  ];
  for (const agent of inside) assert.ok(insideAnApp(agent, false), agent);
  for (const agent of real) assert.ok(!insideAnApp(agent, false), agent);
  assert.ok(!insideAnApp(`${phone} Mobile/15E148`, true)); // our own icon on the home screen
});

test("a scammer changes his tactic in every reply, then gives up", () => {
  for (const id of CALL_IDS.filter((id) => CALLS[id].scam))
    for (const hard of [false, true]) {
      assert.equal(nextMove(id, hard, 1, 1), "", "first he tells his story");
      assert.ok(nextMove(id, hard, 2, 1).includes(CALLS[id].scam!.goal), `${id}: then he asks`);
      const moves = [3, 4, 5, 6, 7, 8, 9, 10].map((lines) => nextMove(id, hard, lines, 0));
      const tries = moves.filter((move) => !/\[END\]/.test(move));
      assert.equal(tries.length, hard ? 5 : 6);
      assert.equal(new Set(tries).size, tries.length, `${id}: every try is different`);
      assert.match(moves.at(-1)!, /Give up now/);
      const enough = hard ? 6 : 4;
      assert.doesNotMatch(nextMove(id, hard, 4, enough - 1), /Give up now/);
      assert.match(nextMove(id, hard, 4, enough), /Give up now.*\[END\]/, "enough refusals end the call");
    }
  // Nobody at work stands behind a stranger or a cousin
  for (const id of ["pay", "fam", "inv7"] as const) for (const n of [3, 4, 5, 6]) assert.doesNotMatch(nextMove(id, false, n, 0), /senior/);
});

test("a no is heard in every group of languages", () => {
  for (const no of ["No, I won’t share it.", "I can't do that", "I will never tell you", "नहीं, मैं नहीं बताऊँगा", "मी सांगणार नाही", "मला नको", "nahi bataunga"]) assert.ok(saysNo(no), no);
  for (const other of ["Yes, tell me.", "Which bank is this?", "Okay, one moment.", "I know that already.", "हाँ, बोलिए।", "कोणती बँक?", ""]) assert.ok(!saysNo(other), other);
});

test("a caller's repeated sentence is found, and a new one is left alone", () => {
  const before = ["Your account will be blocked today.", "Please read the OTP on your phone.", "ഇന്ന് നിങ്ങളുടെ അക്കൗണ്ട് ബ്ലോക്ക് ആകും.", "आपका खाता आज रुक जाएगा।"];
  for (const old of ["Your account will be blocked today!", "Sir, your account will be blocked today.", "Please read out the OTP on your phone.", "ഇന്ന് തന്നെ നിങ്ങളുടെ അക്കൗണ്ട് ബ്ലോക്ക് ആകും.", "आपका खाता आज ही रुक जाएगा।"])
    assert.deepEqual(onlyNew([old], before), [], old);
  for (const fresh of ["What worries you about it?", "My senior says you can have ten more minutes.", "It only takes a few seconds, really.", "നിങ്ങൾക്ക് എന്താണ് സംശയം?", "आपको किस बात की चिंता है?", "I see.", "Your account is safe with us, I promise."])
    assert.deepEqual(onlyNew([fresh], before), [fresh], fresh);
  assert.deepEqual(onlyNew(["I see."], ["I see."]), ["I see."], "a few words may come again");
  assert.deepEqual(openers(["I hear you, sir. Listen.", "I hear you. It is late.", "समझ सकता हूँ, पर देखिए।", "One more very long start without any pause"]), ["I hear you", "समझ सकता हूँ", "One more very long"]);
});

test("the demo has a recording of every line it says, in the words on the screen", async () => {
  const { demoLines } = await import("../scripts/demo-lines.mjs");
  const recorded = JSON.parse(readFileSync("scripts/demo-recorded.json", "utf8"));
  const lines: { file: string; text: string }[] = await demoLines();
  assert.equal(lines.length, 150);
  for (const { file, text } of lines) {
    assert.equal(recorded[file], text, `${file}: run scripts/record-demo.mjs`);
    assert.ok(existsSync(`landing-page/public/voice/${file}`), file);
  }
});

test("hanging up before answering the scammer gets no score, but refusing him does", () => {
  const bot = { role: "bot" as const };
  const user = { role: "user" as const };
  assert.equal(hungUpEarly([bot], true, true), true);
  assert.equal(hungUpEarly([bot, bot, bot], true, true), true); // never spoke
  assert.equal(hungUpEarly([bot, user, bot], true, true), true); // only a hello
  assert.equal(hungUpEarly([bot, user, bot], true, false), false); // asked or refused something
  assert.equal(hungUpEarly([bot, user, bot, user, bot], true, true), false); // hung up once he had asked
  assert.equal(hungUpEarly([bot, user], false, true), false); // the call ended by itself
});

test("in a harder call the deadline is left out of every direction but one", () => {
  const moves = [3, 4, 5, 6, 7].map((said) => nextMove("bank", true, said, 1));
  assert.equal(moves.filter((move) => !move.includes("leave that out")).length, 1);
});

/** A line of tone, with a hiss or a silence of `ms` in the middle or at the end. */
function clip(part: "hiss" | "gap", ms: number, atEnd = false): string {
  const rate = 22050;
  const tone = (n: number) => Array.from({ length: n }, (_, i) => Math.round(8000 * Math.sin((2 * Math.PI * 180 * i) / rate)));
  const odd = Array.from({ length: Math.round((rate * ms) / 1000) }, (_, i) => (part === "gap" ? 0 : i % 2 ? 2000 : -2000));
  const all = atEnd ? [...tone(rate), ...odd] : [...tone(rate), ...odd, ...tone(rate)];
  const wav = Buffer.alloc(44 + all.length * 2);
  wav.write("RIFF", 0);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(all.length * 2, 40);
  all.forEach((v, i) => wav.writeInt16LE(v, 44 + i * 2));
  return wav.toString("base64");
}

test("a clip in which the voice stumbles is found, and a normal one is not", () => {
  const line = "A bank never asks for your OTP.";
  assert.equal(stumbles(clip("hiss", 290), line), true);
  assert.equal(stumbles(clip("hiss", 170), line), false);
  assert.equal(stumbles(clip("hiss", 230, true), line), false); // "a prize" may end in a long sound
  assert.equal(stumbles(clip("gap", 520), "Never pay to get a prize."), true);
  assert.equal(stumbles(clip("gap", 520), "Check the official app. Don’t pay a caller."), false);
  assert.equal(stumbles(clip("gap", 330), line), false);
  for (const other of ["", "abcd", Buffer.from("ID3 not a wave file, but long enough to have a header in it").toString("base64")]) assert.equal(stumbles(other, line), false);
});
