"use client";

import { useId, useRef, type ReactNode } from "react";
import { LANGUAGES } from "@/lib/languages";
import { LANGS, tr, type Lang } from "@/lib/strings";
import { Icon, OpenLanguages } from "./ui";

/** Puts a language button at the top of the screen inside. It opens a panel of all the languages, and picking one stays on that screen. */
export function WithLanguages({ lang, onPick, off, children }: { lang: Lang; onPick: (lang: Lang) => void; off?: boolean; children: ReactNode }) {
  const panel = useRef<HTMLDialogElement>(null);
  const title = useId();
  return (
    <>
      <OpenLanguages value={off ? null : () => panel.current?.showModal()}>{children}</OpenLanguages>
      {/* A click on the dialog itself, not on what is in it, is a click outside the panel */}
      <dialog ref={panel} className="sheet" lang={lang} dir={LANGUAGES[lang].rtl ? "rtl" : undefined} aria-labelledby={title} onClick={(e) => e.target === e.currentTarget && panel.current?.close()}>
        <div>
          <div className="top">
            <b id={title}>{tr(lang, "chl")}</b>
            <button aria-label={tr(lang, "goBack")} onClick={() => panel.current?.close()}><Icon name="shut" /></button>
          </div>
          <div className="langs">
            {LANGS.map((l) => (
              <button key={l} className={l === lang ? "go" : "go alt"} lang={l} aria-current={l === lang || undefined} autoFocus={l === lang} onClick={() => { panel.current?.close(); onPick(l); }}>
                {LANGUAGES[l].name}
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
