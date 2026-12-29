"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { CALLS, type CallId, type CallType } from "@/lib/calls";
import { SOURCES } from "@/lib/sources";
import { drawCard, shareCard, shareChallenge, shareLink } from "@/lib/share";
import type { Check } from "@/lib/scoring";
import { tr, type Key, type Lang } from "@/lib/strings";
import type { Line } from "@/lib/transcript";
import { TellFamily } from "./Tools";
import { Icon, Screen, WideLine } from "./ui";

export type Analysis =
  | { status: "silent" }
  | { status: "early" } // hung up on a scammer before answering him
  | { status: "unscored"; fellForIt: boolean }
  | { status: "genuine"; asked: boolean; quote: Quote }
  | { status: "scored"; score: number | null; checks: Check[]; fellForIt: boolean; wrongCode?: boolean; quote: Quote; better: Key | null };
type Quote = { line: string; good: boolean } | null;

export type Finished = {
  callId: CallId;
  genuine: boolean;
  /** The language of the call. The app may have been switched to another one since. */
  lang: Lang;
  lines: Line[];
  userEndedCall: boolean;
  analysis: Analysis;
  /** Which clue showed in which line. Asked for along with the score. */
  marks: Promise<Record<number, Key[]>>;
};

export const CHECK_TEXT: Record<Check["key"], [Key, Key]> = {
  risky: ["ok1", "no1"],
  verified: ["ok2", "no2"],
  resisted: ["ok3", "no3"],
  details: ["okD", "noD"],
};

export function Result(props: {
  lang: Lang;
  code: string;
  call: Finished;
  firstScore: number | null;
  beat: number | null; // the score of whoever sent this call
  nextLabel: Key;
  onReplay: () => void;
  onNext: () => void;
  onSame: (() => void) | null; // the same kind of call once more
  onBack: () => void;
}) {
  const { lang, code, call } = props;
  const a = call.analysis;
  const t = (key: Key) => tr(lang, key);
  const advice: Key = call.genuine ? "adel" : CALLS[call.callId].scam!.advice;
  const score = a.status === "scored" ? a.score : null;
  const [shown, setShown] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [adviceFailed, setAdviceFailed] = useState(false);
  const [heard, setHeard] = useState<Key[] | null>(null); // clues that came up in this call

  useEffect(() => void call.marks.then((marks) => setHeard(Object.values(marks).flat())), [call]);

  useEffect(() => {
    if (score === null) return;
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const timer = setInterval(() => setShown((n) => (still ? score : Math.min(score, n + 1))), 90);
    return () => clearInterval(timer);
  }, [score]);
  // Stops the advice on leaving, and when another language is picked
  useEffect(() => () => audio.current?.pause(), [lang]);

  async function hear() {
    setAdviceFailed(false);
    try {
      const { audio: data } = await api<{ audio: string }>("advice-audio", code, { template: advice, lang });
      audio.current?.pause();
      audio.current = new Audio(`data:audio/wav;base64,${data}`);
      await audio.current.play();
    } catch {
      setAdviceFailed(true);
    }
  }

  const items: { ok: boolean | null; text: string }[] =
    a.status === "genuine"
      ? [{ ok: true, text: t("okR") }]
      : a.status === "scored"
        ? a.checks.map((c) => ({
            ok: c.status === "unsure" ? null : c.status === "passed",
            text:
              c.status === "unsure"
                ? `${t("unsure")}: ${t(CHECK_TEXT[c.key][0])}`
                : t(c.key === "risky" && a.wrongCode ? "okW" : CHECK_TEXT[c.key][c.status === "passed" ? 0 : 1]),
          }))
        : [];
  const quote = a.status === "scored" || a.status === "genuine" ? a.quote : null;
  // What gives this scam away, whether or not the user noticed: first what came up in this call, then what did not
  const signs = call.genuine || a.status === "silent" ? [] : CALLS[call.callId].scam!.clues;
  const groups = heard
    ? ([["sgIn", signs.filter((s) => heard.includes(s.key))], ["sgOut", signs.filter((s) => !heard.includes(s.key))]] as const).filter(([, list]) => list.length)
    : [];
  const source = SOURCES[call.callId.startsWith("inv") ? "inv" : (call.callId as CallType)];
  const R = 48;
  const C = 2 * Math.PI * R;

  const verdict = (
    <>
        <div className="sc" style={score === null ? { gridTemplateColumns: "1fr" } : undefined}>
          <div>
            <h2>{a.status === "silent" ? t("noVoice") : t(call.genuine ? "wasR" : "wasF")}</h2>
            {score !== null && props.firstScore !== null && <p>{t("first")} {props.firstScore}/10</p>}
            {score !== null && props.beat !== null && <p>{t("beat")} <bdi dir="ltr">{props.beat}/10</bdi></p>}
            {a.status === "unscored" && <p>{t("noScore")}</p>}
            {a.status === "early" && <p>{t("early")}</p>}
          </div>
          {score !== null && (
            <div className="dial" role="img" aria-label={`${score}/10`}>
              <svg viewBox="0 0 104 104">
                <circle cx="52" cy="52" r={R} />
                <circle cx="52" cy="52" r={R} strokeDasharray={C} strokeDashoffset={C * (1 - shown / 10)} />
              </svg>
              <b><span>{shown}<small>/10</small></span></b>
            </div>
          )}
        </div>
        {items.length > 0 && (
          <ul className="pt">
            {items.map((item, i) => (
              <li key={i} className={item.ok === false ? "x" : item.ok === null ? "u" : ""}>
                <Icon name={item.ok ? "ok" : "bad"} />
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        )}
    </>
  );
  const silent = a.status === "silent"; // nothing to show beside the verdict

  return (
    <Screen
      lang={lang}
      layout={silent ? "centred" : "split"}
      name="result"
      onBack={props.onBack}
      side={!silent && verdict}
      bar={
        <>
          <p className="help">{t("help")} <b><a href="tel:1930">1930</a></b> <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">{t("cyber")}</a></p>
          <div className="nav">
            {call.lines.length > 0 ? <button className="go alt" onClick={props.onReplay}>{t("see")}</button> : <span />}
            <button className="go" onClick={props.onNext}>{t(props.nextLabel)}</button>
          </div>
        </>
      }
    >
      {silent && <><WideLine />{verdict}</>}
      {quote && (
        <div className={quote.good ? "mo" : "mo b"}>
          <b>{t(quote.good ? "kg" : "kb")}</b>
          <small>{t("ks")}</small>
          <p className="qt" lang={call.lang} dir="auto">“{quote.line}”</p>
          {a.status === "genuine" && a.asked && <small>{t("kr")}</small>}
        </div>
      )}
      {a.status === "scored" && a.better && (
        <SayIt key={lang} lang={lang} code={code} reply={a.better} />
      )}
      {props.onSame && (a.status === "early" || (score !== null && score < 7)) && (
        <button className="say1 same" onClick={props.onSame}><Icon name="tel" fill />{t("callAgain")}</button>
      )}
      {!quote && call.userEndedCall && (a.status === "scored" ? !a.fellForIt : a.status === "genuine") && (
        <div className="mo"><b>{t("kh")}</b></div>
      )}
      {groups.length > 0 && (
        <div className="mo">
          {groups.map(([title, list]) => (
            <div key={title} className="sgs">
              <b>{t(title)}</b>
              <ul className="signs">{list.map(({ key }) => <li key={key}><Icon name="bad" /><span>{t(key)}</span></li>)}</ul>
            </div>
          ))}
          {source && <a className="src" href={source.url} target="_blank" rel="noreferrer">{t("offic")}: <bdi>{source.who}</bdi></a>}
        </div>
      )}
      {a.status !== "silent" && (
        <button className="adv" onClick={hear}>
          <i><Icon name="vol" /></i>
          <span><b>{t("adv")}</b><br />{t(advice)}{adviceFailed && <><br />{t("failed")}</>}</span>
        </button>
      )}
      {(score !== null || a.status === "genuine") && (
        <Share lang={lang} type={call.callId.startsWith("inv") ? "inv" : (call.callId as CallType)} genuine={call.genuine} score={score} tip={advice} />
      )}
      {a.status !== "silent" && <TellFamily lang={lang} code={code} />}
      <div className="sp" />
    </Screen>
  );
}

function Share({ lang, type, genuine, score, tip }: { lang: Lang; type: CallType; genuine: boolean; score: number | null; tip: Key }) {
  const t = (key: Key) => tr(lang, key);
  const [file, setFile] = useState<File | null>(null);
  const [said, setSaid] = useState<Key | null>(null);
  // The story is four calls, so one score cannot be compared
  const challenge = score !== null && type !== "inv";

  // Drawn early: Safari opens the share menu only straight after the tap
  useEffect(() => {
    let live = true;
    void drawCard({ lang, type, genuine, score, tip }).then((drawn) => live && setFile(drawn)).catch(() => {});
    return () => {
      live = false;
    };
  }, [lang, type, genuine, score, tip]);

  return (
    <div className="sh">
      <button disabled={!file} onClick={async () => setSaid((await shareCard(file!)) === "copied" ? "shareSaved" : null)}>
        <Icon name="share" />{t("share")}
      </button>
      <button onClick={async () => setSaid(({ shared: null, copied: "familyCopied", failed: "failed" } as const)[await (challenge ? shareChallenge(lang, type, score) : shareLink(lang))])}>
        <Icon name="heart" />{t(challenge ? "chB" : "family")}
      </button>
      <small role="status">{said ? t(said) : ""}</small>
    </div>
  );
}

/** Say the better reply aloud: Saaras writes it down, Prism compares the meaning. */
function SayIt({ lang, code, reply }: { lang: Lang; code: string; reply: Key }) {
  const t = (key: Key) => tr(lang, key);
  const [state, setState] = useState<"idle" | "recording" | "checking" | "good" | "again" | "mic" | "failed">("idle");
  const recorder = useRef<MediaRecorder | null>(null);

  useEffect(() => () => recorder.current?.stream.getTracks().forEach((track) => track.stop()), []);

  async function toggle() {
    if (state === "recording") return recorder.current?.stop();
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      return setState("mic");
    }
    const media = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    media.ondataavailable = (e) => chunks.push(e.data);
    media.onstop = async () => {
      clearTimeout(limit);
      stream.getTracks().forEach((track) => track.stop());
      setState("checking");
      const form = new FormData();
      form.set("audio", new Blob(chunks, { type: media.mimeType }));
      form.set("lang", lang);
      form.set("reply", reply);
      try {
        const { match } = await api<{ match: boolean }>("say", code, form);
        setState(match ? "good" : "again");
      } catch {
        setState("failed");
      }
    };
    const limit = setTimeout(() => media.state === "recording" && media.stop(), 8000);
    recorder.current = media;
    media.start();
    setState("recording");
  }

  return (
    <div className="mo">
      <small>{t("kt")}</small>
      <p className="qt">“{t(reply)}”</p>
      <button className="say1" onClick={toggle} disabled={state === "checking"}>
        <Icon name="mic" />
        {t(state === "recording" ? "sayNow" : state === "checking" ? "sayWait" : "sayTap")}
      </button>
      <small role="status">
        {state === "good" ? t("sayGood") : state === "again" ? t("sayAgain") : state === "mic" ? t("micOff") : state === "failed" ? t("failed") : ""}
      </small>
    </div>
  );
}
