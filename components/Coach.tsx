"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { CallType } from "@/lib/calls";
import type { Advice } from "@/lib/coach";
import { practiseNext, type Past } from "@/lib/progress";
import { tr, type Key, type Lang } from "@/lib/strings";
import { Icon, Screen, VoiceLine } from "./ui";

type Props = { lang: Lang; code: string; past: Past[]; hard: boolean; onPractise: (type: CallType) => void; onHarder: () => void; onBack: () => void };

/** Reads the scores and says what to practise. It is never sent what was said. */
export function Coach({ lang, code, past, hard, onPractise, onHarder, onBack }: Props) {
  const t = (key: Key) => tr(lang, key);
  const [advice, setAdvice] = useState<{ lang: Lang; said: Advice } | "failed" | null>(null);
  const asked = useRef("");
  const next = practiseNext(past);
  const ready = advice !== null && advice !== "failed" && advice.lang === lang ? advice.said : null;

  function ask() {
    asked.current = lang;
    setAdvice(null);
    api<Advice>("coach", code, { past, hard, lang })
      .then((said) => asked.current === lang && setAdvice({ lang, said }))
      .catch(() => asked.current === lang && setAdvice("failed"));
  }
  // Ask on arrival, and again in a newly picked language
  useEffect(() => {
    if (asked.current !== lang) void Promise.resolve().then(ask);
  });

  return (
    <Screen
      lang={lang}
      layout="split"
      name="coach"
      onBack={onBack}
      side={
        <>
          <span className="mark wide"><Icon name="ok" /></span>
          <h2>{t("coT")}</h2>
          <p className="lead">{t("coLead")}</p>
        </>
      }
      note={<p className="warn">{t("coSent")}</p>}
    >
      {!ready && advice !== "failed" && <VoiceLine className="voice" lines={14} get={() => ({ a: 0.7, c: "#1f7680" })} />}
      <div role="status">
        {advice === "failed" ? <p>{t("failed")}</p> : !ready ? <p>{t("coWait")}</p> : (
          <>
            <b className="ckh">{t("coGood")}</b>
            <ul className="pt"><li><Icon name="ok" /><span>{ready.good}</span></li></ul>
            <b className="ckh">{t("coWork")}</b>
            <ul className="pt"><li className="x"><Icon name="bad" /><span>{ready.work}</span></li></ul>
          </>
        )}
      </div>
      <div className="sp" />
      {advice === "failed" && <button className="go" onClick={ask}>{t("tryAgain")}</button>}
      {ready && next && (
        <button className="go" onClick={() => (next === "hard" ? onHarder() : onPractise(next.type))}>{t("nextUp")}: {t(next === "hard" ? "hard" : next.type)}</button>
      )}
    </Screen>
  );
}
