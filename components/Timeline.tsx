"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { DAY_NUMBER } from "@/lib/calls";
import { tr, type Key, type Lang } from "@/lib/strings";
import type { Finished } from "./Result";
import { Icon, Screen, WideLine } from "./ui";

type Item = { trick: string; quote: string | null; outcome: "resisted" | "wavered" | "accepted" };

const fell = (call: Finished) =>
  (call.analysis.status === "scored" || call.analysis.status === "unscored") && call.analysis.fellForIt;

/** Built from the checks alone, for when 105B cannot answer. */
function simple(lang: Lang, calls: Finished[]): Item[] {
  return calls.map((call) => ({
    trick: tr(lang, `tr${DAY_NUMBER[call.callId]}` as Key),
    quote: call.analysis.status === "scored" ? (call.analysis.quote?.line ?? null) : null,
    outcome: fell(call) ? "accepted" : "resisted",
  }));
}

export function Timeline({ lang, code, calls, onBack, onDone }: { lang: Lang; code: string; calls: Finished[]; onBack: () => void; onDone: () => void }) {
  const t = (key: Key) => tr(lang, key);
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    let live = true; // picking another language asks again, and drops the answer on its way
    api<{ items: Item[] | null }>("timeline", code, { lang, calls: calls.map((c) => c.lines) })
      .then((data) => data.items ?? simple(lang, calls))
      .catch(() => simple(lang, calls))
      .then((found) => live && setItems(found));
    return () => {
      live = false;
    };
  }, [lang, code, calls]);

  if (!items) return <Screen lang={lang} layout="centred" onBack={onBack}><div className="sp" /><WideLine /><h2>{t("sayWait")}</h2><div className="sp" /></Screen>;

  // A tap or the Prism check is firmer than the model's reading
  const rows = items.map((item, i) => {
    if (!fell(calls[i])) return item;
    const a = calls[i].analysis;
    return { ...item, outcome: "accepted" as const, quote: a.status === "scored" ? (a.quote?.line ?? null) : null };
  });
  const any = rows.some((r) => r.outcome !== "resisted");
  return (
    <Screen
      lang={lang}
      layout="band"
      name="timeline"
      onBack={onBack}
      side={
        <>
          <h2>{t(any ? "where" : "nowhere")}</h2>
          <p className="lead">{t("built")}</p>
        </>
      }
      bar={
        <>
          <p className="help"><b>{t("rem")}</b> {t("help")} <a href="tel:1930">1930</a> <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">{t("cyber")}</a></p>
          <button className="go" onClick={onDone}>{t("again")}</button>
        </>
      }
    >
      {rows.map((row, i) => (
        <div className="tl" key={i}>
          <b>{t("day")} {DAY_NUMBER[calls[i].callId]}</b>
          <div>
            <strong>{row.trick}</strong>
            <p className={row.outcome === "resisted" ? "" : "x"}>
              <span className="wide"><Icon name={row.outcome === "resisted" ? "ok" : "bad"} /></span>
              {t(row.outcome === "resisted" ? "safe" : "went")}
              {row.quote && (<><br /><q dir="auto">{row.quote}</q></>)}
            </p>
          </div>
        </div>
      ))}
      <div className="sp" />
    </Screen>
  );
}
