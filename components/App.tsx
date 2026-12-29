"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { CALL_TYPES, CALLS, DAY_NUMBER, DAYS, firstLine, HARDER, isCallId, isTake, NEW_TACTICS, part, pickGenuine, pickTake, surprise, AFTER_SCAM, LESSON, type CallId, type CallType, type Profile } from "@/lib/calls";
import { firstAndLast, goalMet, lastScore, loadDays, loadPast, noteDay, practiseNext, streak, readBeat, savePast, type Past } from "@/lib/progress";
import { callsLeft, countCall } from "@/lib/limit";
import type { VoiceIds } from "@/lib/proxy";
import type { Line } from "@/lib/transcript";
import { insideAnApp, noMicrophone } from "@/lib/browser";
import { copyText, drawGoal, LANDING_PAGE, reminderLink, shareCard } from "@/lib/share";
import { sounds } from "@/lib/sound";
import { depth } from "@/lib/steps";
import { isCore, LANGUAGES } from "@/lib/languages";
import { LANGS, loadLang, tr, type Key, type Lang } from "@/lib/strings";
import { useMic } from "@/lib/useMic";
import { useVoiceCall, type Problem } from "@/lib/useVoiceCall";
import { AllowMic, hasMicButton } from "./AllowMic";
import { WithLanguages } from "./LanguagePicker";
import { LiveCall, type Taps } from "./LiveCall";
import { Replay } from "./Replay";
import { CHECK_TEXT, Result, type Analysis, type Finished } from "./Result";
import { Timeline } from "./Timeline";
import { CheckMessage, CopyVoice } from "./Tools";
import { Coach } from "./Coach";
import { Steps } from "./Steps";
import { Icon, Screen, VoiceLine, WideLine } from "./ui";

const MAX_SECONDS = process.env.NODE_ENV === "production" ? 110 : 55; // billed by the whole minute

type View =
  | { name: "start" }
  | { name: "code" }
  | { name: "profile" }
  | { name: "menu" }
  | { name: "message" }
  | { name: "voice" }
  | { name: "coach" }
  | { name: "lesson" }
  | { name: "after" }
  | { name: "day"; step: number }
  | { name: "ring" }
  | { name: "declined" }
  | { name: "call" }
  | { name: "checking" }
  | { name: "result" }
  | { name: "replay" }
  | { name: "timeline" }
  | { name: "problem"; problem: Problem | "limit" };

type Ongoing = { callId: CallId; genuine: boolean; take: number; lang: Lang; profile: Profile; day: number };

/** Notes that a call is running, so a reload can say what happened. This tab only, and never what was said. */
function noteCall(call: Ongoing | null) {
  try {
    if (call) sessionStorage.setItem("call", JSON.stringify(call));
    else sessionStorage.removeItem("call");
  } catch {}
}
function interruptedCall(): Ongoing | null {
  try {
    const call = JSON.parse(sessionStorage.getItem("call") ?? "null");
    return call && isCallId(call.callId) && LANGS.includes(call.lang) ? call : null;
  } catch {
    return null;
  }
}

export function App() {
  const [view, setView] = useState<View>({ name: "start" });
  const [lang, setLang] = useState<Lang>("en");
  const [switched, setSwitched] = useState<Lang | null>(null); // a language picked after the profile screen
  const [profile, setProfile] = useState<Profile>(0);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<Key | null>(null);
  const [ids, setIds] = useState<VoiceIds | null>(null);
  const [current, setCurrent] = useState<{ callId: CallId; genuine: boolean; take: number }>({ callId: "bank", genuine: false, take: 0 });
  const [finished, setFinished] = useState<Finished | null>(null);
  const [story, setStory] = useState<Finished[]>([]);
  const [day, setDay] = useState(0);
  const [first, setFirst] = useState<{ score: number; call: Finished } | null>(null);
  const [linkedCall, setLinkedCall] = useState<CallType | null>(null);
  const [rival, setRival] = useState<{ type: CallType; score: number } | null>(null); // from a challenge link
  const [hard, setHard] = useState(false);
  const [agent, setAgent] = useState(false); // a Sarvam Voice Agent runs the call
  const [usual, setUsual] = useState(false); // the agent did not connect, so this is the usual call
  const [past, setPast] = useState<Past[]>([]);
  const [days, setDays] = useState<string[]>([]); // dates of practice, for days in a row
  const [large, setLarge] = useState(false);
  const [copied, setCopied] = useState(false); // the address, to open in another browser
  const singles = useRef(0);
  const lastTake = useRef<number | null>(null); // who called last, and with which story
  const taps = useRef<Taps>({ risky: false, checked: false });
  const fixedOrder = useRef(false);
  const voice = useVoiceCall(ids);
  /** The user has just turned the microphone on, so the phone rings again. */
  const ringNow = () => {
    if (view.name === "problem" && view.problem === "mic") setView({ name: "ring" });
  };
  const mic = useMic(ringNow);
  const checking = useRef(0);
  const inStory = current.callId.startsWith("inv");
  const t = (key: Key) => tr(lang, key);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Larger text, remembered in this browser
  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        setLarge(localStorage.getItem("large") === "1");
      } catch {}
    });
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("large", large);
  }, [large]);
  function pickSize() {
    setLarge(!large);
    try {
      localStorage.setItem("large", large ? "0" : "1");
    } catch {}
  }

  /** Shows the app in a language once its words have loaded. */
  async function speakIn(value: Lang) {
    await loadLang(value).catch(() => {});
    setLang(value);
  }

  /** Picks a language and stays on the screen. A caller speaks one language, so a live call rings again in the new one. */
  async function pickLanguage(value: Lang) {
    if (value === lang) return;
    // The profile screen's notes follow the language, so the menu need not repeat them
    setSwitched(view.name === "profile" ? null : value);
    if (view.name === "call") {
      voice.cancel();
      setView({ name: "ring" });
    }
    await speakIn(value);
  }

  /** An empty code asks to start without one, which works when the demo is public. */
  async function unlock(value: string) {
    setCodeError(null);
    try {
      const data = await api<{ ids: VoiceIds | null }>("config", value);
      setCode(value);
      setIds(data.ids);
      setPast(loadPast());
      setDays(loadDays());
      const cut = interruptedCall();
      if (!cut) return setView({ name: "profile" });
      // The page was reloaded during a call
      await speakIn(cut.lang);
      setProfile(cut.profile);
      setDay(cut.day);
      setCurrent({ callId: cut.callId, genuine: cut.genuine, take: isTake(cut.take) ? cut.take : 0 });
      setLinkedCall(null);
      setView({ name: "problem", problem: "dropped" });
    } catch (error) {
      const reason = (error as Error).message;
      if (reason === "off" || reason === "setup") setCodeError(reason);
      else if (reason !== "code") return setCodeError(reason === "limit" ? "busyHow" : "failed");
      else if (value) setCodeError("codeBad");
      setView({ name: "code" });
    }
  }

  // A link can carry ?code=, ?lang=, ?call= and &order=fixed. Other values are ignored.
  const linkedCode = useRef("");
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const query = new URLSearchParams(location.search);
    fixedOrder.current = query.get("order") === "fixed";
    linkedCode.current = query.get("code") ?? "";
    const language = LANGS.find((l) => l === query.get("lang"));
    void Promise.resolve().then(async () => {
      if (language) await speakIn(language);
      const call = CALL_TYPES.find((c) => c === query.get("call")) ?? null;
      const beat = readBeat(query.get("beat"));
      setLinkedCall(call);
      if (call && call !== "inv" && beat !== null) setRival({ type: call, score: beat });
      return unlock(linkedCode.current);
    });
  });

  useEffect(() => {
    if (!["call", "start", "code"].includes(view.name)) noteCall(null);
  }, [view.name]);

  // One element serves screen after screen, so start each at its top, and tell a screen reader what it is
  const lastView = useRef(view);
  useEffect(() => {
    document.querySelectorAll("main, main > .body").forEach((box) => box.scrollTo(0, 0));
    if (lastView.current === view) return;
    const opened = lastView.current.name === "start";
    lastView.current = view;
    const heading = opened ? null : document.querySelector<HTMLElement>("main h2");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
  }, [view]);

  // Ring until answered
  useEffect(() => {
    if (view.name !== "ring") return;
    sounds.ring();
    const timer = setInterval(sounds.ring, 2300);
    return () => clearInterval(timer);
  }, [view.name]);

  // Keep the screen awake during a call
  useEffect(() => {
    if (view.name !== "call") return;
    const lock = navigator.wakeLock?.request("screen").catch(() => null);
    return () => void lock?.then((l) => l?.release());
  }, [view.name]);

  // Before the first call of a chain: the day screen in the story, or the menu
  const beforeCall = (): View => (inStory ? { name: "day", step: day } : { name: "menu" });

  function hangUp() {
    if (voice.phase === "live" && voice.lines.length) return voice.end("user");
    voice.cancel(); // nothing was said yet, so there is nothing to check
    setView({ name: "declined" });
  }

  // The landing page is on the same site, in the same language
  const home = `/#${lang}`;
  const privacy = `/privacy.html${isCore(lang) ? `#${lang}` : ""}`;
  // The sample calls are written in these three languages. In the others they open on their own language screen.
  const sample = `/demo.html${isCore(lang) ? `#${lang}` : ""}`;

  /** One step back. The Back button on the screen and the browser's own do the same. */
  function back() {
    switch (view.name) {
      case "start":
      case "code":
      case "profile":
        // Not a page of this app, so it is a real page load
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        return location.assign(home);
      case "menu":
        return setView({ name: "profile" });
      case "message":
      case "voice":
      case "coach":
      case "lesson":
      case "after":
        return setView({ name: "menu" });
      case "day": {
        const earlier = story.find((c) => c.callId === DAYS[view.step - 1]);
        if (!earlier) return setView({ name: "menu" });
        setDay(view.step - 1);
        setFinished(earlier);
        setCurrent({ ...current, callId: earlier.callId, genuine: earlier.genuine });
        return setView({ name: "result" });
      }
      case "call":
        return hangUp();
      case "replay":
      case "timeline":
        return setView({ name: "result" });
      case "checking":
        checking.current += 1; // drop the result that is on its way
        return setView(beforeCall());
      case "ring":
      case "declined":
      case "result":
      case "problem":
        return setView(beforeCall());
    }
  }

  // Keep one browser history entry per step, so the browser's Back button goes back one step
  const at = useRef<number | null>(null);
  const storyDay = view.name === "day" ? view.step : inStory ? day : null;
  useEffect(() => {
    if (view.name === "start") return;
    const want = depth({ screen: view.name, day: storyDay });
    let now = at.current ?? (history.state?.step as number | undefined) ?? 0; // kept by a reload
    if (want < now) history.go(want - now);
    while (now < want) history.pushState({ step: ++now }, "");
    at.current = want;
  }, [view.name, storyDay]);
  useEffect(() => {
    const onPop = (event: PopStateEvent) => {
      const to: number = event.state?.step ?? 0;
      if (at.current === null || to === at.current) return;
      if (to > at.current) return history.go(at.current - to); // Forward does nothing
      at.current = to;
      back();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  });

  function ring(callId: CallId) {
    const genuine = pickGenuine(callId, singles.current, fixedOrder.current);
    // The investment story keeps the same caller and share from day to day
    const goesOn = callId.startsWith("inv") && callId !== DAYS[0];
    const take = goesOn ? current.take : pickTake(lastTake.current);
    lastTake.current = take;
    setCurrent({ callId, genuine, take });
    setView({ name: "ring" });
  }

  function choose(type: CallType) {
    if (!callsLeft()) return setView({ name: "problem", problem: "limit" });
    if (type !== "inv") return ring(type);
    setStory([]);
    setDay(0);
    setView({ name: "day", step: 0 });
  }

  function chooseProfile(value: Profile) {
    setProfile(value);
    setLinkedCall(null); // the link rings its call once
    if (linkedCall) choose(linkedCall);
    else setView({ name: "menu" });
  }

  /** A voice agent gives no English copy, which the checks need for the other languages. */
  async function withEnglish(lines: Line[], lang: Lang): Promise<Line[]> {
    if (isCore(lang) || !lines.length || lines.every((l) => l.en)) return lines;
    const data = await api<{ translated: string[] }>("translate", code, { lang, lines }).catch(() => null);
    return data ? lines.map((l, i) => ({ ...l, en: l.en || data.translated[i] || undefined })) : lines;
  }

  async function analyse({ callId, genuine, lang, lines: heard, userEndedCall }: Omit<Finished, "analysis" | "marks">) {
    setView({ name: "checking" });
    const job = ++checking.current;
    const lines = await withEnglish(heard, lang);
    const marks = genuine
      ? Promise.resolve({})
      : api<{ marks: Record<number, Key[]> }>("replay", code, { callId, lines }).then((data) => data.marks, () => ({})); // the result shows without them
    const analysis = await api<Analysis>("score", code, {
      callId,
      genuine,
      lines,
      userEndedCall,
      tappedRisky: taps.current.risky,
      checkedByTap: taps.current.checked,
    }).catch((): Analysis => ({ status: "unscored", fellForIt: taps.current.risky }));
    if (job !== checking.current) return;
    const call = { callId, genuine, lang, lines, userEndedCall, analysis, marks };
    setFinished(call);
    if (callId.startsWith("inv")) {
      // Taking a day again replaces it
      const later = (a: Finished, b: Finished) => DAYS.indexOf(a.callId) - DAYS.indexOf(b.callId);
      setStory((old) => [...old.filter((c) => c.callId !== callId), call].sort(later));
    }
    else if (analysis.status !== "early") singles.current += 1;
    const { status } = analysis;
    if (status === "scored" || status === "genuine") setDays(noteDay());
    if (status === "scored" && analysis.score !== null) {
      const score = analysis.score;
      setFirst((old) => old ?? { score, call });
      const type = callId.startsWith("inv") ? "inv" : (callId as CallType);
      const kept = [...past, { type, score, missed: analysis.checks.find((c) => c.status === "missed")?.key ?? null }];
      setPast(kept);
      savePast(kept);
    }
    setView({ name: "result" });
  }

  /** `withAgent` false calls directly, also when an agent could not be reached. */
  function answer(withAgent = agent) {
    if (!callsLeft()) return setView({ name: "problem", problem: "limit" });
    setUsual(agent && !withAgent);
    const { callId, genuine, take } = current;
    const { scene, ...first } = part(callId, genuine, take);
    const spec = CALLS[callId];
    const version = genuine ? spec.genuine! : spec.scam!;
    const language = LANGUAGES[lang].english;
    taps.current = { risky: false, checked: false };
    sounds.connect();
    noteCall({ callId, genuine, take, lang, profile, day });
    setView({ name: "call" });
    void voice.answer({
      voice: spec.voice,
      language,
      accessCode: code,
      agent: withAgent,
      office: !spec.personal,
      direct: { callId, genuine, lang, profile, hard, take },
      seconds: MAX_SECONDS,
      openingLine: firstLine(t, first),
      variables: {
        language,
        caller_name: tr("en", spec.name),
        firm: spec.firm,
        scene: genuine ? scene : `${scene} ${NEW_TACTICS}${hard ? ` ${HARDER}` : ""}`,
        goal: version.goal,
        clues: genuine ? "None. This is a genuine caller." : spec.scam!.clues.map((c) => c.meaning).join(" "),
        profile_detail: spec.detail[profile],
      },
      onTalk: () => countCall(),
      onEnd: ({ lines, by }) => {
        sounds.hangUp();
        void analyse({ callId, genuine, lang, lines, userEndedCall: by === "user" });
      },
      onProblem: (problem) => {
        // No agent was free or reachable, so the same call goes ahead without one
        if (ids && withAgent && (problem === "failed" || problem === "busy")) return answer(false);
        setView({ name: "problem", problem });
      },
    });
  }

  function next() {
    if (!inStory) return setView({ name: "menu" });
    if (day < DAYS.length - 1) {
      setDay(day + 1);
      setView({ name: "day", step: day + 1 });
    } else setView({ name: "timeline" });
  }

  function leaveTimeline() {
    setStory([]); // transcripts are cleared once the timeline has been shown
    setFinished(null);
    setView({ name: "menu" });
  }

  function screen() {
    switch (view.name) {
      case "start":
        return (
          <Screen lang={lang} layout="centred" onBack={codeError ? back : undefined}>
            <div className="sp" />
            <WideLine />
            <h2 role="status">{t(codeError ?? "thinking")}</h2>
            <div className="sp" />
            {codeError && <button className="go" onClick={() => void unlock(linkedCode.current)}>{t("tryAgain")}</button>}
          </Screen>
        );
      case "code":
        return (
          <Screen lang={lang} layout="centred" onBack={back}>
            <div className="sp" />
            <WideLine />
            <h2>{t("codeAsk")}</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void unlock(String(new FormData(e.currentTarget).get("code")));
              }}
            >
              <input name="code" aria-label={t("codeAsk")} autoComplete="off" required />
              <button className="go">{t("codeGo")}</button>
            </form>
            <p role="alert" className="warn">{codeError ? t(codeError) : ""}</p>
            <div className="sp" />
          </Screen>
        );
      case "profile":
        return (
          <Screen
            lang={lang}
            layout="split"
            name="profile"
            onBack={back}
            side={
              <>
                {rival && linkedCall ? (
                  <p className="intro">{t("chS")} <b>{t("beat")} <bdi dir="ltr">{rival.score}/10</bdi></b></p>
                ) : (
                  <p className="intro">{t("lead")}</p>
                )}
                <h2>{t("who")}</h2>
                <p className="lead">{t("whoS")}</p>
                <WideLine />
              </>
            }
            tail={
              <>
                {!isCore(lang) && <p className="warn">{t("mtNote")}</p>}
                <p className="warn"><b>{t("warn")}</b> {t("nosave")} <a href={privacy}>{t("priv")}</a></p>
              </>
            }
          >
            {(["school", "shop", "chair"] as const).map((icon, i) => (
              <button key={icon} className="row" onClick={() => chooseProfile(i as Profile)}>
                <Icon name={icon} />
                <span><b>{t(`p${i}` as Key)}</b><small>{t(`p${i}s` as Key)}</small></span>
                <span className="flip"><Icon name="chev" /></span>
              </button>
            ))}
            <div className="sp" />
          </Screen>
        );
      case "menu": {
        const suggestion = practiseNext(past);
        const met = goalMet(past);
        const change = firstAndLast(past);
        const inRow = streak(days);
        const kind = (type: CallType) => (
          <button key={type} className={type === "inv" ? "row story" : "row type"} onClick={() => choose(type)}>
            <Icon name={type} />
            <span><b>{t(type)}</b><small>{t(`${type}S` as Key)}</small>{lastScore(past, type) !== null && <em aria-label={`${t("lastS")}: ${lastScore(past, type)}/10`}>{lastScore(past, type)}/10</em>}</span>
            {type === "inv" && <span className="chips wide">{DAYS.map((id) => <i key={id}>{t("day")} {DAY_NUMBER[id]}</i>)}</span>}
            <span className="flip"><Icon name="chev" /></span>
          </button>
        );
        const up = suggestion === "hard" && hard ? null : suggestion; // already on
        return (
          <Screen
            lang={lang}
            layout="split"
            name="menu"
            onBack={back}
            side={
              <>
                <h2>{t("menu")}</h2>
                <WideLine />
                <p className="lead wide">{t("warn")}</p>
              </>
            }
            tail={
              <>
                {/* The profile screen says this too, but a language picked here skips it */}
                {switched === lang && !isCore(lang) && <p className="warn">{t("mtNote")}</p>}
                <a className="link" href={home}>{t("about")}</a>
                <a className="link" href={privacy}>{t("priv")}</a>
              </>
            }
          >
            {!callsLeft() && (
              <div className="warnmic" role="alert">
                <Icon name="tel" fill />
                <span><b>{t("limit")}</b><small>{t("limitHow")}</small></span>
              </div>
            )}
            {noMicrophone() && (
              <div className="warnmic" role="alert">
                <Icon name="mic" />
                <span><b>{t("micOff")}</b><small>{t("brS")}</small></span>
              </div>
            )}
            {mic === "denied" && !noMicrophone() && (
              <div className="warnmic" role="alert">
                <Icon name="mic" />
                <span><b>{t("micOff")}</b>{hasMicButton() ? <small>{t("micHow")}</small> : <small>{t("micStep1")}. {t("micStep2")}.</small>}</span>
                {hasMicButton() && <AllowMic lang={lang} onAllowed={ringNow} />}
              </div>
            )}
            <div className="goal">
              <p><b>{t("goalT")}</b><small>{t(met.length === CALL_TYPES.length ? "goalD" : "goalS")}</small></p>
              <bdi dir="ltr">{met.length}/{CALL_TYPES.length}</bdi>
              {(change || inRow > 1) && (
                <small className="so">
                  {change && <>{t("first")} <bdi dir="ltr">{change[0]}/10</bdi> · {t("lastS")}: <bdi dir="ltr">{change[1]}/10</bdi></>}
                  {change && inRow > 1 && <br />}
                  {inRow > 1 && <>{t("stk")} {inRow}</>}
                </small>
              )}
              <span aria-hidden>{CALL_TYPES.map((type, i) => <i key={type} className={i < met.length ? "on" : ""} />)}</span>
            </div>
            {met.length === CALL_TYPES.length && (
              <button className="row full" onClick={() => void drawGoal(lang).then((file) => file && shareCard(file))}>
                <Icon name="share" />
                <span><b>{t("share")}</b><small>{t("ctT")}</small></span>
                <span className="flip"><Icon name="chev" /></span>
              </button>
            )}
            {!past.length && (
              <>
                <button className="row next start" onClick={() => choose("bank")}>
                  <span><b>{t("firstT")}</b><small>{t("firstS")}</small></span>
                  <Icon name="tel" fill />
                </button>
                <a className="row full" href={sample}>
                  <Icon name="msg" />
                  <span><b>{t("noMic")}</b><small>{t("noMicS")}{!isCore(lang) && " (English, हिंदी, मराठी)"}</small></span>
                  <span className="flip"><Icon name="chev" /></span>
                </a>
              </>
            )}
            {up && (
              <button className="row next" onClick={() => (up === "hard" ? setHard(true) : choose(up.type))}>
                <span><small>{t("nextUp")}</small><b>{t(up === "hard" ? "hard" : up.type)}</b><small>{t(up === "hard" ? "hardS" : up.missed ? CHECK_TEXT[up.missed][1] : (`${up.type}S` as Key))}</small></span>
                <span className="flip"><Icon name="chev" /></span>
              </button>
            )}
            {past.length > 0 && (
              <button className="row coach" onClick={() => setView({ name: "coach" })}>
                <Icon name="ok" />
                <span><b>{t("coT")}</b><small>{t("coS")}</small></span>
                <span className="flip"><Icon name="chev" /></span>
              </button>
            )}
            {ids && (
              <button className="row hard" role="switch" aria-checked={agent} onClick={() => setAgent(!agent)}>
                <span><b>{t("va")}</b><small>{t("vaS")}</small></span>
                <i />
              </button>
            )}
            <div className="kinds">
              {CALL_TYPES.filter((type) => type !== "inv").map(kind)}
              <button className="row type" onClick={() => choose(surprise(finished && !finished.callId.startsWith("inv") ? (finished.callId as CallType) : null))}>
                <Icon name="any" />
                <span><b>{t("anyT")}</b><small>{t("anyS")}</small></span>
                <span className="flip"><Icon name="chev" /></span>
              </button>
              {kind("inv")}
            </div>
            <button className="row hard" role="switch" aria-checked={hard} onClick={() => setHard(!hard)}>
              <span><b>{t("hard")}</b><small>{t("hardS")}</small></span>
              <i />
            </button>
            <b className="ckh">{t("toolsT")}</b>
            <button className="row" onClick={() => setView({ name: "lesson" })}>
              <Icon name="school" />
              <span><b>{t("leT")}</b><small>{t("leS")}</small></span>
              <span className="flip"><Icon name="chev" /></span>
            </button>
            <button className="row" onClick={() => setView({ name: "message" })}>
              <Icon name="msg" />
              <span><b>{t("ckT")}</b><small>{t("ckS")}</small></span>
              <span className="flip"><Icon name="chev" /></span>
            </button>
            <button className="row" onClick={() => setView({ name: "voice" })}>
              <Icon name="mic" />
              <span><b>{t("vcT")}</b><small>{t("vcS")}</small></span>
              <span className="flip"><Icon name="chev" /></span>
            </button>
            <button className="row" onClick={() => setView({ name: "after" })}>
              <Icon name="tel" />
              <span><b>{t("loT")}</b><small>{t("loS")}</small></span>
              <span className="flip"><Icon name="chev" /></span>
            </button>
            <button className="row" onClick={() => window.open(reminderLink(lang), "_blank", "noopener")}>
              <Icon name="cal" />
              <span><b>{t("rmT")}</b><small>{t("rmS")}</small></span>
              <span className="flip"><Icon name="chev" /></span>
            </button>
            <button className="row hard" role="switch" aria-checked={large} onClick={pickSize}>
              <Icon name="size" />
              <span><b>{t("lgT")}</b><small>{t("lgS")}</small></span>
              <i />
            </button>
            {past.length > 0 && <p className="warn kept">{t("scSaved")} <button className="link" onClick={() => { setPast([]); setDays([]); savePast([]); }}>{t("scClear")}</button></p>}
            <div className="sp" />
          </Screen>
        );
      }
      case "message":
        return <CheckMessage lang={lang} code={code} onBack={back} />;
      case "voice":
        return <CopyVoice lang={lang} code={code} onBack={back} />;
      case "lesson":
        return (
          <Steps lang={lang} code={code} title="leT" lead="leS" lines={LESSON} onBack={back}>
            <button className="go" onClick={() => setView({ name: "menu" })}>{t("menu")}</button>
          </Steps>
        );
      case "after":
        return (
          <Steps lang={lang} code={code} title="loT" lead="loS" lines={AFTER_SCAM} onBack={back}>
            <p className="help">{t("help")} <b><a href="tel:1930">1930</a></b> <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">{t("cyber")}</a></p>
          </Steps>
        );
      case "coach":
        return <Coach lang={lang} code={code} past={past} hard={hard} onPractise={choose} onHarder={() => { setHard(true); setView({ name: "menu" }); }} onBack={back} />;
      case "day":
        return (
          <Screen
            lang={lang}
            layout="split"
            name="day"
            onBack={back}
            side={
              <>
                <div className="sp" />
                <h2 className="big">{t("day")} {DAY_NUMBER[DAYS[view.step]]}</h2>
                <WideLine />
              </>
            }
          >
            <div className="days">
              {DAYS.map((id, i) => (
                <span key={id} className={i === view.step ? "on" : i < view.step ? "dn" : ""}>{t("day")} {DAY_NUMBER[id]}</span>
              ))}
            </div>
            <p className="lead">{t((["d1t", "laterM", "later", "later"] as const)[view.step])}</p>
            <div className="sp" />
            <button className="go" onClick={() => ring(DAYS[view.step])}>{t("take")}</button>
          </Screen>
        );
      case "ring":
        return (
          <Screen lang={lang} layout="centred" name="ring" call onBack={back}>
            <div className="who">
              <div className="face"><Icon name="user" /></div>
              <h2>{t(CALLS[current.callId].name)}</h2>
              <p><bdi dir="ltr">+91 00000 00000</bdi></p>
              <p>{t("inc")}</p>
            </div>
            <div className="sp" />
            <div className="keys ringing">
              <button className="no" onClick={() => setView({ name: "declined" })}><span><Icon name="tel" fill /></span>{t("hang")}</button>
              <button className="yes" onClick={() => answer()}><span><Icon name="tel" fill /></span>{t("ans")}</button>
            </div>
          </Screen>
        );
      case "declined":
        return (
          <Screen lang={lang} layout="centred" onBack={back}>
            <div className="sp" />
            <WideLine />
            <h2>{t("declined")}</h2>
            <p className="lead">{t("declinedS")}</p>
            <div className="sp" />
            <div className="acts">
              <button className="go" onClick={() => setView(inStory ? beforeCall() : { name: "ring" })}>{t("ringAgain")}</button>
              <button className="link" onClick={() => setView({ name: "menu" })}>{t("otherCall")}</button>
            </div>
          </Screen>
        );
      case "call":
        return (
          <LiveCall
            lang={lang}
            callId={current.callId}
            genuine={current.genuine}
            lines={voice.lines}
            connecting={voice.phase !== "live"}
            muted={voice.muted}
            unheard={voice.unheard}
            note={usual ? t("vaNo") : null}
            state={voice.state}
            maxSeconds={MAX_SECONDS}
            level={voice.level}
            taps={taps}
            onMute={voice.toggleMute}
            loud={voice.loud}
            onSpeaker={voice.toggleSpeaker}
            onHangUp={hangUp}
            onBack={back}
            onFell={() => voice.end("tap")}
          />
        );
      case "checking":
        return (
          <Screen lang={lang} layout="centred" name="checking" call onBack={back}>
            <div className="sp" />
            <VoiceLine className="voice tall" lines={14} get={() => ({ a: 0.7, c: "#bfeef0" })} />
            <h2>{t("chk1")}</h2>
            <ul className="an">
              {(["chk2", "chk3", "chk4"] as const).map((k) => (<li key={k}><Icon name="ok" />{t(k)}</li>))}
            </ul>
            <div className="sp" />
          </Screen>
        );
      case "result":
        return (
          <Result
            lang={lang}
            code={code}
            call={finished!}
            firstScore={first && first.call !== finished ? first.score : null}
            beat={rival?.type === finished!.callId ? rival.score : null}
            nextLabel={!inStory ? "again" : day < DAYS.length - 1 ? "nday" : "story"}
            onReplay={() => setView({ name: "replay" })}
            onNext={next}
            onSame={!inStory ? () => choose(current.callId as CallType) : finished!.analysis.status === "early" ? () => ring(current.callId) : null}
            onBack={back}
          />
        );
      case "replay":
        return <Replay
            lang={lang}
            code={code}
            call={finished!}
            // Only the last call's sound is kept, so an earlier day in the story has none
            clips={voice.recording?.lines === finished!.lines ? voice.recording.clips : null}
            onBack={back} />;
      case "timeline":
        // Day 2 is the genuine caller, so it is not one of the tricks
        return <Timeline lang={lang} code={code} calls={story.filter((c) => c.callId !== "inv2")} onBack={back} onDone={leaveTimeline} />;
      case "problem": {
        const [title, how]: [Key, Key | null] = (
          {
            mic: ["micOff", "micHow"],
            busy: ["busy", "busyHow"],
            dropped: ["dropped", null],
            failed: ["failed", null],
            limit: ["limit", "limitHow"],
          } as const
        )[view.problem] as [Key, Key | null];
        // Once blocked, only the browser's own button or its settings can turn the microphone on.
        // "granted" means it is allowed but there is none, or another app has it.
        // Inside another app neither may work, so the way out is a real browser.
        const elsewhere = view.problem === "mic" && (noMicrophone() || (insideAnApp() && !hasMicButton()));
        const canAsk = view.problem === "mic" && !elsewhere && mic !== "granted" && (hasMicButton() || mic !== "denied");
        const showSteps = view.problem === "mic" && !elsewhere && mic !== "granted" && mic !== "prompt" && !hasMicButton();
        const address = `${LANDING_PAGE}/app?lang=${lang}`;
        return (
          <Screen lang={lang} layout="centred" onBack={back}>
            <div className="sp" />
            {view.problem === "mic" ? <span className="micoff wide"><Icon name="mic" /></span> : <WideLine />}
            <h2>{t(title)}</h2>
            {how && <p className="lead">{t(elsewhere ? "brS" : how)}</p>}
            {elsewhere && <p className="addr"><bdi dir="ltr">{address.replace("https://", "")}</bdi></p>}
            {showSteps && <ol className="lead steps"><li>{t("micStep1")}</li> <li>{t("micStep2")}</li></ol>}
            <div className="sp" />
            <div className="acts">
              {canAsk && <AllowMic lang={lang} onAllowed={ringNow} />}
              {elsewhere && <button className="go" onClick={() => void copyText(address).then(setCopied)}>{t(copied ? "brC" : "brB")}</button>}
              {view.problem !== "limit" && !canAsk && !elsewhere && (
                <button className="go" onClick={() => setView({ name: "ring" })}>{t(view.problem === "dropped" ? "callAgain" : "tryAgain")}</button>
              )}
              {view.problem === "mic" && <a className="link" href={sample}>{t("noMic")}</a>}
              <button className="link" onClick={() => setView({ name: "menu" })}>{t("menu")}</button>
            </div>
          </Screen>
        );
      }
    }
  }

  // The language screen is a picker itself, and the start screen has no words to change yet
  return (
    <WithLanguages lang={lang} onPick={(value) => void pickLanguage(value)} off={view.name === "start"}>
      {screen()}
    </WithLanguages>
  );
}
