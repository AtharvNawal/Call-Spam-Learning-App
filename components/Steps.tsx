"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { tr, type Key, type Lang } from "@/lib/strings";
import { Icon, Screen, WideLine } from "./ui";

type Props = { lang: Lang; code: string; title: Key; lead: Key; lines: Key[]; children: ReactNode; onBack: () => void };

/** A short list that can be read aloud: the one-minute lesson, and what to do after a scam. */
export function Steps({ lang, code, title, lead, lines, children, onBack }: Props) {
  const t = (key: Key) => tr(lang, key);
  const [reading, setReading] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const run = useRef(0);
  const sound = useRef<HTMLAudioElement | null>(null);

  function stop() {
    run.current++;
    sound.current?.pause();
    setReading(null);
  }
  // Stops on leaving, and when another language is picked
  useEffect(() => () => { run.current++; sound.current?.pause(); }, [lang]);

  async function read() {
    if (reading !== null) return stop();
    const mine = ++run.current;
    const live = () => mine === run.current;
    setFailed(false);
    const player = (sound.current = new Audio());
    try {
      for (const [i, template] of lines.entries()) {
        setReading(i);
        const { audio } = await api<{ audio: string }>("advice-audio", code, { template, lang });
        if (!live()) return;
        player.src = `data:audio/wav;base64,${audio}`;
        await new Promise<void>((resolve, reject) => {
          player.onended = () => resolve();
          player.onerror = () => reject(new Error("sound"));
          player.play().catch(reject);
        });
        if (!live()) return;
      }
    } catch {
      if (!live()) return;
      setFailed(true);
    }
    setReading(null);
  }

  return (
    <Screen lang={lang} layout="split" name="stepsto" onBack={onBack} side={<><h2>{t(title)}</h2><p className="lead">{t(lead)}</p><WideLine /></>}>
      <ol className="do">
        {lines.map((key, i) => <li key={key} className={reading === i ? "on" : ""}><b>{i + 1}</b><span>{t(key)}</span></li>)}
      </ol>
      <button className="say1" onClick={() => void read()}><Icon name={reading === null ? "vol" : "stop"} />{t(reading === null ? "adv" : "playStop")}</button>
      <p role="status">{failed ? t("failed") : ""}</p>
      <div className="sp" />
      {children}
    </Screen>
  );
}
