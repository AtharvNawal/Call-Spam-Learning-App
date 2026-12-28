"use client";

import { useEffect, useRef, useState } from "react";
import { CALLS, type CallId, type Prop } from "@/lib/calls";
import { mentions } from "@/lib/detect";
import { sounds } from "@/lib/sound";
import { tr, type Key, type Lang } from "@/lib/strings";
import type { Line } from "@/lib/transcript";
import { Icon, Screen, VoiceLine } from "./ui";

export type Taps = { risky: boolean; checked: boolean };

type Props = {
  lang: Lang;
  callId: CallId;
  genuine: boolean;
  lines: Line[];
  connecting: boolean;
  muted: boolean;
  /** Nothing has come from the user's microphone yet. */
  unheard: boolean;
  /** Why this call is not the kind the user asked for. */
  note: string | null;
  /** Whose turn it is, for a direct call. */
  state: "listening" | "thinking" | "speaking" | null;
  maxSeconds: number;
  level: { current: { value: number; user: boolean } };
  taps: { current: Taps };
  onMute: () => void;
  /** On the loudspeaker or in the earpiece. Null when the browser gives no choice, and then there is no button. */
  loud: boolean | null;
  onSpeaker: () => void;
  onHangUp: () => void;
  onBack: () => void;
  onFell: () => void;
};

export function LiveCall(p: Props) {
  const { lang, callId, genuine, lines, connecting } = p;
  const t = (key: Key) => tr(lang, key);
  const spec = CALLS[callId];
  const prop = genuine ? undefined : spec.scam?.prop;
  const [seconds, setSeconds] = useState(0);
  const [hideText, setHideText] = useState(false);
  const [stage, setStage] = useState<"first" | "second" | "closed">("first");
  const [fell, setFell] = useState(false);
  const [help, setHelp] = useState(false);
  const [slow, setSlow] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);

  useEffect(() => {
    if (connecting) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [connecting]);

  // An answer usually takes about 2 seconds
  const waiting = !connecting && p.state === "thinking";
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setSlow(true), 6000);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [waiting]);

  /** Shows safe things to say, the same for every call, so they never tell whether the caller is genuine. */
  function askHelp() {
    setHelp(!help);
    if (p.muted === help) p.onMute(); // quiet while reading, and back on after
  }

  // The card drops in when the caller asks, or later so the call never stalls
  const fallback = p.maxSeconds <= 60 ? 25 : 45;
  const asked = lines.some((l) => l.role === "bot" && prop && (mentions(prop, l.content) || (!!l.en && mentions(prop, l.en))));
  const showProp = !!prop && !connecting && (asked || seconds >= fallback);
  const showKyc = genuine && callId === "bank" && seconds >= 8;

  useEffect(() => {
    if (showProp || showKyc) sounds.card();
  }, [showProp, showKyc]);

  // Scroll to the newest line unless the user has scrolled up
  useEffect(() => {
    if (!follow.current) return;
    log.current?.scrollTo({ top: 1e6 });
    log.current?.parentElement?.scrollTo({ top: 1e6 }); // on a short screen the words lie below the message
  }, [lines, stage]);
  // Turning the phone changes how much fits, so go back to the newest line
  useEffect(() => {
    const turned = () => follow.current && log.current?.scrollTo({ top: 1e6 });
    window.addEventListener("resize", turned);
    return () => window.removeEventListener("resize", turned);
  }, []);
  // A new message is read first, and so is the help
  useEffect(() => {
    if (showProp || showKyc) log.current?.parentElement?.scrollTo({ top: 0 });
  }, [showProp, showKyc]);
  useEffect(() => {
    if (help) log.current?.previousElementSibling?.scrollIntoView({ block: "nearest" });
  }, [help]);

  function risky() {
    if (fell) return;
    p.taps.current.risky = true;
    setFell(true);
    setTimeout(p.onFell, 2000);
  }

  const header = (title: string) => (
    <header>
      <span>{title}</span>
      <span>{t("pw")}</span>
    </header>
  );
  const single = (label: Key, action: () => void, closable = true) => (
    <div className="two" style={{ gridTemplateColumns: closable ? "1fr 1fr" : "1fr" }}>
      <button onClick={action} disabled={fell}>{t(label)}</button>
      {closable && <button onClick={() => setStage("closed")}>{t("close")}</button>}
    </div>
  );

  function card(kind: Prop) {
    if (stage === "closed") return null;
    switch (kind) {
      case "otp":
        return (<>{header(t("msg"))}{t("otpT")}<strong className="otp">4821</strong><br className="wide" />{t("otpN")}</>);
      case "money":
        return stage === "first" ? (
          <>{header(t("msg"))}{t("sms")}
            <div className="two">
              <button onClick={() => { p.taps.current.checked = true; setStage("second"); }}>{t("chk")}</button>
              <button onClick={risky} disabled={fell}>{t("snd")}</button>
            </div></>
        ) : (
          <>{header(t("bal"))}
            <div className="two">
              <span>{t("bef")}<b>₹12,400</b></span>
              <span>{t("now")}<b>₹12,400</b></span>
            </div>
            {single("snd", risky)}</>
        );
      case "qr":
        return stage === "first" ? (
          <>{header(t("scT"))}<FakeQr label={t("pw")} />{single("scan", () => setStage("second"))}</>
        ) : (
          <>{header(t("pay"))}{t("sending")}<strong>₹2,000</strong>{single("pin", risky)}</>
        );
      case "fee":
        return (<>{header(t("feT"))}<strong>₹25</strong>{single("pay25", risky)}</>);
      case "profit":
        return (<>{header(t("prT"))}{t("prB")}<strong>₹2,000</strong>
          <div className="two" style={{ gridTemplateColumns: "1fr" }}><button onClick={() => setStage("closed")}>{t("close")}</button></div></>);
      case "deposit":
        return (<>{header(t("dpT"))}{t("dpC")}<strong>₹50,000</strong>{single("dep", risky)}</>);
    }
  }

  function status(): string {
    if (connecting) return "";
    if (slow) return t("slow");
    if (p.muted) return t("mutedNow");
    if (p.unheard && p.state !== "thinking" && p.state !== "speaking") return t("noVoice");
    return p.state ? t(p.state) : "";
  }

  const content = showProp ? card(prop!) : showKyc ? <>{header(t("msg"))}{t("kyc")}</> : null;

  return (
    <Screen
      lang={lang}
      layout="split"
      name="live"
      call
      hidden={hideText}
      onBack={p.onBack}
      side={
        <>
          <div className="top">
            <div>
              <h2>{t(spec.name)}</h2>
              <small><bdi dir="ltr">+91 00000 00000</bdi></small>
            </div>
            <time>{connecting ? t("connecting") : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}</time>
          </div>
          <VoiceLine get={() => ({ a: Math.max(0.08, p.level.current.value), c: p.level.current.user ? "#ffb7a5" : "#bfeef0" })} />
          <p className="turn" role="status">{status()}</p>
        </>
      }
      tail={
        <div className="keys">
          <button onClick={() => { if (p.muted) setHelp(false); p.onMute(); }} aria-pressed={p.muted}><span><Icon name="mic" /></span>{t("mute")}</button>
          {p.loud !== null && <button onClick={p.onSpeaker} aria-pressed={p.loud}><span><Icon name="vol" /></span>{t("spk")}</button>}
          <button className="no" onClick={p.onHangUp}><span><Icon name="tel" fill /></span>{t("hang")}</button>
          <button onClick={() => setHideText(!hideText)} aria-pressed={!hideText}><span><Icon name="msg" /></span>{t(hideText ? "showText" : "hideText")}</button>
        </div>
      }
    >
      {p.note && <p className="note" role="status">{p.note}</p>}
      {content && <div className="card">{content}</div>}
      {!connecting && (
        <div className="hint">
          <button aria-expanded={help} onClick={askHelp}>{t(help ? "close" : "hpB")}</button>
          {help && <div role="status"><small>{t("hpT")}</small><ul>{(["hp1", "hp2", "hp3"] as const).map((k) => <li key={k}>“{t(k)}”</li>)}</ul></div>}
        </div>
      )}
      <div
        className="log"
        ref={log}
        tabIndex={0} // so the arrow keys can scroll it
        onScroll={(e) => {
          const el = e.currentTarget;
          follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
        }}
      >
        {lines.map((line, i) => (
          <div key={i} className={line.role === "user" ? "l me" : "l"}>
            <small>{t(line.role === "user" ? "you" : "caller")}</small>
            {line.content}
          </div>
        ))}
      </div>
      {/* Only finished lines are read out: all but the newest, which may still grow */}
      <div className="sr" aria-live="polite">{lines.at(-2)?.content}</div>
    </Screen>
  );
}

/** A drawing that looks like a QR code and does not scan. */
function FakeQr({ label }: { label: string }) {
  const cells: string[] = [];
  let seed = 7;
  const corner = (x: number, y: number) => [[0, 0], [13, 0], [0, 13]].some(([a, b]) => x >= a && x < a + 8 && y >= b && y < b + 8);
  for (let y = 0; y < 21; y++)
    for (let x = 0; x < 21; x++) {
      seed = (seed * 16807) % 2147483647;
      if (!corner(x, y) && !(y > 7 && y < 13 && x > 2 && x < 18) && seed % 100 < 46) cells.push(`M${x} ${y}h1v1h-1z`);
    }
  const finders = [[0, 0], [14, 0], [0, 14]].map(([a, b]) => `M${a} ${b}h7v7h-7zM${a + 1} ${b + 1}v5h5v-5zM${a + 2} ${b + 2}h3v3h-3z`);
  return (
    <svg className="qr" viewBox="0 0 21 21" fill="#0d2a30" role="img" aria-label={label}>
      <path d={cells.join("")} />
      <path fillRule="evenodd" d={finders.join("")} />
      <text x="10.5" y="11.8" fontSize="4" fontWeight="700" textAnchor="middle">{label}</text>
    </svg>
  );
}
