"use client";

import { useId, useRef } from "react";
import { LANGUAGES } from "@/lib/languages";
import { LANGS, tr, type Lang } from "@/lib/strings";
import { Icon } from "./ui";

/** Shows the current language. A tap opens a panel of all the languages, and picking one stays on the same screen. */
export function LanguagePicker({ lang, onPick }: { lang: Lang; onPick: (lang: Lang) => void }) {
  const panel = useRef<HTMLDialogElement>(null);
  const title = useId();
  return (
    <>
      <button className="link pick" aria-haspopup="dialog" onClick={() => panel.current?.showModal()}>
        <Icon name="globe" />
        <span lang={lang}>{LANGUAGES[lang].name}</span>
        <Icon name="down" />
        <span className="hid">{tr(lang, "chl")}</span>
      </button>
      {/* A click on the dialog itself, not on what is in it, is a click outside the panel */}
      <dialog ref={panel} className="sheet" aria-labelledby={title} onClick={(e) => e.target === e.currentTarget && panel.current?.close()}>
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
