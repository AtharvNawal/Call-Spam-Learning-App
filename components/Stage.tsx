"use client";

import { useEffect, useState, type ReactNode } from "react";
import { LANGUAGES } from "@/lib/languages";
import { SIGNS } from "@/lib/signs";
import { tr, type Key, type Lang } from "@/lib/strings";
import { Icon } from "./ui";

/** Screens with room for a drawn phone. Keep the same as the media query in globals.css. */
export const FRAMED = "(min-width:700px) and (min-height:560px)";

function Clock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    const first = setTimeout(tick);
    const timer = setInterval(tick, 5000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);
  return <time>{now}</time>;
}

/** On a large screen, draws a phone around the app and puts help on both sides. A real phone shows only the app. */
export function Stage({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = (key: Key) => tr(lang, key);
  const dir = LANGUAGES[lang].rtl ? "rtl" : undefined;
  return (
    <div className="stage">
      <aside className="side intro" lang={lang} dir={dir}>
        <h1>{t("title")}</h1>
        <p>{t("lead")}</p>
        <p className="lost">{t("help")} <b><a href="tel:1930">1930</a></b> <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">{t("cyber")}</a></p>
      </aside>
      <div className="phone">
        <div className="glass">
          <div className="bar" aria-hidden="true">
            <Clock />
            <i />
            <svg viewBox="0 0 44 14">
              <path d="M1 13V9.5h2.5V13zM5.5 13V7H8v6zM10 13V4h2.5v9zM14.5 13V1H17v12z" />
              <path fillRule="evenodd" d="M25 1h14a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3zm0 1.3A1.7 1.7 0 0 0 23.3 4v6a1.7 1.7 0 0 0 1.7 1.7h14a1.7 1.7 0 0 0 1.7-1.7V4A1.7 1.7 0 0 0 39 2.3zM24.5 3.5H36v7H24.5zM42.7 5.200h1.3v3.600h-1.3z" />
            </svg>
          </div>
          {children}
        </div>
      </div>
      <aside className="side signs" lang={lang} dir={dir}>
        <h2>{t("ckFound")}</h2>
        <ul>
          {Object.values(SIGNS).map(({ key }) => <li key={key}><Icon name="bad" /><span>{t(key)}</span></li>)}
        </ul>
      </aside>
    </div>
  );
}
