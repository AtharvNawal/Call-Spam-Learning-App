"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { api } from "@/lib/api";
import { tr, type Key, type Lang } from "@/lib/strings";
import type { Finished } from "./Result";
import { Icon, Screen } from "./ui";

export function Replay({ lang, code, call, clips, onBack }: { lang: Lang; code: string; call: Finished; clips: (Blob | null)[] | null; onBack: () => void }) {
  const t = (key: Key) => tr(lang, key);
  const { lines } = call;
  const [marks, setMarks] = useState<Record<number, Key[]>>({});
  const [picked, setPicked] = useState<number | null>(null);
  const [english, setEnglish] = useState<string[] | null>(null);
  const [translating, setTranslating] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (call.genuine) return;
    api<{ marks: Record<number, Key[]> }>("replay", code, { callId: call.callId, lines })
      .then((data) => setMarks(data.marks))
      .catch(() => {}); // without marks the transcript still shows
  }, [call, code, lines]);

  const firstClue = Object.keys(marks).map(Number)[0];
  const i = picked ?? firstClue ?? 0;
  const select = (n: number) => {
    stop();
    setPicked((n + lines.length) % lines.length);
  };

  const [playing, setPlaying] = useState<"line" | "all" | null>(null);
  const [noSound, setNoSound] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const finish = useRef<((played: boolean) => void) | null>(null);

  function stop() {
    audio.current?.pause();
    finish.current?.(false);
  }
  useEffect(
    () => () => {
      audio.current?.pause();
      finish.current?.(false);
    },
    [],
  );

  /** Plays one clip from memory. Gives false if it was stopped. */
  function playClip(clip: Blob): Promise<boolean> {
    const player = (audio.current ??= new Audio()); // one player, so Safari keeps allowing it
    const url = URL.createObjectURL(clip);
    return new Promise<boolean>((resolve, reject) => {
      finish.current = resolve;
      player.onended = () => resolve(true);
      player.onerror = reject;
      player.src = url;
      player.play().catch(reject);
    }).finally(() => {
      URL.revokeObjectURL(url);
      finish.current = null;
    });
  }

  async function play(kind: "line" | "all") {
    if (playing) return stop();
    setPlaying(kind);
    setNoSound(false);
    try {
      for (let n = kind === "all" ? 0 : i; n < clips!.length; n++) {
        const clip = clips![n];
        if (!clip) continue; // this language has no voice for the caller
        setPicked(n);
        if (!(await playClip(clip)) || kind === "line") break;
      }
    } catch {
      setNoSound(true);
    }
    setPlaying(null);
  }

  async function readEnglish() {
    if (lines.every((l) => l.en)) return setEnglish(lines.map((l) => l.en!));
    setTranslating(true);
    setFailed(false);
    try {
      const data = await api<{ translated: string[] }>("translate", code, { lang: call.lang, lines });
      setEnglish(data.translated);
    } catch {
      setFailed(true);
    }
    setTranslating(false);
  }

  // Bar heights are decoration; the same line always draws the same way
  // A wide window has room for twice as many
  const bars = (text: string, k: number) =>
    Array.from({ length: 2 * Math.max(2, Math.min(lines.length > 9 ? 3 : 5, Math.ceil(text.length / 8))) }, (_, j) => 12 + ((k * 31 + j * 17 + text.length * 7) % 38));

  return (
    <Screen
      lang={lang}
      layout="band"
      name="replay"
      onBack={onBack}
      side={<h2>{t(call.genuine ? "convR" : "conv")}</h2>}
      bar={<button className="go" onClick={onBack}>{t("back")}</button>}
    >
      <div className="wave">
        {lines.map((line, n) => (
          <button
            key={n}
            className={`seg${line.role === "user" ? " me" : ""}${marks[n] ? " c" : ""}`}
            style={{ flexGrow: Math.max(3, Math.min(9, line.content.length / 8)) }}
            aria-pressed={n === i}
            aria-label={`${t(line.role === "user" ? "you" : "caller")}: ${line.content}`}
            onClick={() => select(n)}
          >
            {bars(line.content, n).map((h, j, heights) => (
              <i key={j} className={j < heights.length / 2 ? undefined : "wide"} style={{ "--h": h } as CSSProperties} />
            ))}
          </button>
        ))}
      </div>
      <div className="q" aria-live={playing ? "off" : "polite"}>
        <small>{t(lines[i].role === "user" ? "you" : "caller")}</small>
        <p lang={call.lang} dir="auto">{lines[i].content}</p>
        {english && (
          <p className="en" lang="en">
            <small>{t("machine")}</small>
            {english[i]}
          </p>
        )}
        {marks[i]?.map((key) => (
          <p key={key} className="cl">{t("clue")}: {t(key)}</p>
        ))}
      </div>
      <div className="ctl">
        {clips && (
          <div className="sh">
            <button onClick={() => play("line")} disabled={playing === "all" || !clips[i]}>
              <Icon name={playing === "line" ? "stop" : "play"} fill />{t(playing === "line" ? "playStop" : "playLine")}
            </button>
            <button onClick={() => play("all")} disabled={playing === "line"}>
              <Icon name={playing === "all" ? "stop" : "play"} fill />{t(playing === "all" ? "playStop" : "playAll")}
            </button>
            <small role="status">{t(noSound ? "failed" : "playNote")}</small>
          </div>
        )}
        {call.lang !== "en" && !english && (
          <button className="link" onClick={readEnglish} disabled={translating}>
            {translating ? t("sayWait") : failed ? t("failed") : t("readEnglish")}
          </button>
        )}
        <div className="nav">
          <button className="go alt" onClick={() => select(i - 1)}>{t("prev")}</button>
          <button className="go alt" onClick={() => select(i + 1)}>{t("next")}</button>
        </div>
      </div>
    </Screen>
  );
}
