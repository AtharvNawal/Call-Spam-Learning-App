"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { SIGNS, type Found } from "@/lib/signs";
import { shareText } from "@/lib/share";
import { tr, type Key, type Lang } from "@/lib/strings";
import { useRecorder } from "./useRecorder";
import { Icon, Screen, VoiceLine, WideLine } from "./ui";

type Props = { lang: Lang; code: string; onBack: () => void };

/** A smaller JPEG. Drawing it again also drops the place and time a phone stores in a photo. */
async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const x = canvas.getContext("2d")!;
  x.fillStyle = "#fff";
  x.fillRect(0, 0, canvas.width, canvas.height);
  x.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error())), "image/jpeg", 0.88));
}

/** Point out the warning signs in a picture of a message or letter. */
export function CheckMessage({ lang, code, onBack }: Props) {
  const t = (key: Key) => tr(lang, key);
  const [state, setState] = useState<"idle" | "reading" | "done" | "failed">("idle");
  const [signs, setSigns] = useState<Found[] | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function check(file: File) {
    setState("reading");
    try {
      const form = new FormData();
      form.set("picture", await shrink(file), "message.jpg");
      form.set("lang", lang);
      const data = await api<{ signs: Found[] | null }>("message", code, form);
      setSigns(data.signs);
      setState("done");
    } catch {
      setState("failed");
    }
  }

  return (
    <Screen
      lang={lang}
      layout="split"
      name="message"
      onBack={onBack}
      side={
        <>
          <span className="mark wide"><Icon name="msg" /></span>
          <h2>{t("ckT")}</h2>
          <p className="lead">{t("ckLead")}</p>
        </>
      }
      note={<p className="warn"><b>{t("ckHide")}</b> {t("ckSent")}</p>}
    >
      {state !== "done" && (
        <div className="blank wide">
          {state === "reading" ? <VoiceLine className="fill" lines={14} get={() => ({ a: 0.7, c: "#1f7680" })} /> : <Icon name="msg" />}
        </div>
      )}
      <div role="status">
        {state === "failed" && <p>{t("failed")}</p>}
        {state === "done" && !signs && <p>{t("ckNone")}</p>}
        {state === "done" && signs?.length === 0 && <p>{t("ckClear")}</p>}
        {state === "done" && !!signs?.length && (
          <>
            <b className="ckh">{t("ckFound")}</b>
            <ul className="pt">
              {signs.map(({ sign, quote }) => (
                <li key={sign} className="x">
                  <Icon name="bad" />
                  <span>{t(SIGNS[sign].key)}{quote && <small dir="auto">“{quote}”</small>}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {state === "done" && signs && <p className="ckd">{t("ckDo")}</p>}
      </div>
      <div className="sp" />
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void check(file);
        }}
      />
      <button className="go" disabled={state === "reading"} onClick={() => input.current?.click()}>
        {t(state === "reading" ? "ckRead" : state === "done" ? "ckMore" : "ckPick")}
      </button>
    </Screen>
  );
}

/** Copies the user's own voice once, to show that a familiar voice proves nothing. */
export function CopyVoice({ lang, code, onBack }: Props) {
  const t = (key: Key) => tr(lang, key);
  const [agreed, setAgreed] = useState(false);
  const [state, setState] = useState<"idle" | "copying" | "done" | "mic" | "short" | "failed">("idle");
  const [words, setWords] = useState("");
  const copy = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => copy.current?.pause(), []);

  const { recording, start, stop } = useRecorder(14, async (clip, seconds) => {
    if (!clip.size) return setState("failed");
    if (seconds < 5) return setState("short");
    setState("copying");
    try {
      const form = new FormData();
      form.set("audio", clip, "voice.wav");
      form.set("lang", lang);
      form.set("agreed", "yes");
      const data = await api<{ audio: string; words: string }>("copy-voice", code, form);
      copy.current = new Audio(`data:audio/wav;base64,${data.audio}`);
      setWords(data.words);
      setState("done");
    } catch {
      setState("failed");
    }
  });

  async function toggle() {
    if (recording) return stop();
    copy.current?.pause();
    setState((await start()) ? "idle" : "mic");
  }

  return (
    <Screen
      lang={lang}
      layout="split"
      name="copy"
      onBack={onBack}
      side={
        <>
          <h2>{t("vcT")}</h2>
          <p className="lead">{t("vcLead")}</p>
          <WideLine warm />
        </>
      }
      note={state !== "done" && <p className="warn">{t("vcKeep")}</p>}
    >
      {state === "done" ? (
        <>
          <button className="adv" style={{ margin: "18px 0" }} onClick={() => { copy.current!.currentTime = 0; void copy.current!.play().catch(() => setState("failed")); }}>
            <i><Icon name="vol" /></i>
            <span><b>{t("vcPlay")}</b><br />“{words}”</span>
          </button>
          <p className="ckd">{t("vcDo")}</p>
          <div className="sp" />
          <button className="go" onClick={onBack}>{t("goBack")}</button>
        </>
      ) : (
        <>
          <div className="mo" style={{ marginTop: 18 }}>
            <small>{t("vcRead")}</small>
            <p className="qt">“{t("vcLine")}”</p>
          </div>
          <label className="agree">
            <input type="checkbox" checked={agreed} disabled={recording} onChange={(e) => setAgreed(e.target.checked)} />
            <span>{t("vcOk")}</span>
          </label>
          <p role="status" className="after">{state === "mic" ? t("micOff") : state === "short" ? t("vcShort") : state === "failed" ? t("failed") : ""}</p>
          <div className="sp after" />
          <button className="go after" disabled={!agreed || state === "copying"} onClick={toggle}>
            <span className="wide"><Icon name="mic" /></span>
            {t(state === "copying" ? "vcWait" : recording ? "sayNow" : "sayTap")}
          </button>
        </>
      )}
    </Screen>
  );
}

/** Speak a few words after a call. Dictate writes them as a message to send. */
export function TellFamily({ lang, code }: { lang: Lang; code: string }) {
  const t = (key: Key) => tr(lang, key);
  const [state, setState] = useState<"idle" | "writing" | "mic" | "failed" | "copied">("idle");
  const [text, setText] = useState("");

  const { recording, start, stop } = useRecorder(25, async (clip) => {
    setState("writing");
    try {
      const form = new FormData();
      form.set("audio", clip, "message.wav");
      form.set("lang", lang);
      const data = await api<{ text: string }>("tell", code, form);
      setText(data.text);
      setState(data.text ? "idle" : "failed");
    } catch {
      setState("failed");
    }
  });

  return (
    <div className="mo tell">
      <b>{t("tlT")}</b>
      <small>{t("tlS")}</small>
      {text && <p className="qt">{text}</p>}
      <button className="say1" disabled={state === "writing"} onClick={async () => { if (recording) stop(); else setState((await start()) ? "idle" : "mic"); }}>
        <Icon name="mic" />{t(recording ? "sayNow" : state === "writing" ? "tlWait" : "sayTap")}
      </button>
      {text && !recording && state !== "writing" && (
        <button className="say1" onClick={async () => setState(({ shared: "idle", copied: "copied", failed: "failed" } as const)[await shareText(text)])}>
          <Icon name="share" />{t("tlSend")}
        </button>
      )}
      <small role="status">{state === "mic" ? t("micOff") : state === "failed" ? t("failed") : state === "copied" ? t("familyCopied") : ""}</small>
    </div>
  );
}
