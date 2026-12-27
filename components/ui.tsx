"use client";

import { createContext, use, useEffect, useRef, type ReactNode, type WheelEvent } from "react";
import { LANGUAGES } from "@/lib/languages";
import { tr, type Lang } from "@/lib/strings";

const PATHS = {
  chev: "M9 6l6 6l-6 6",
  down: "M6 9l6 6l6 -6",
  shut: "M6 6l12 12 M18 6l-12 12",
  globe: "M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0 M3.6 9h16.8 M3.6 15h16.8 M11.5 3a17 17 0 0 0 0 18 M12.5 3a17 17 0 0 1 0 18",
  school: "M22 9l-10 -4l-10 4l10 4l10 -4v6 M6 10.6v5.4a6 3 0 0 0 12 0v-5.4",
  shop: "M3 21h18 M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4 M5 21v-10 M19 21v-10 M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4",
  chair: "M5 11a2 2 0 0 1 2 2v2h10v-2a2 2 0 1 1 4 0v4a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2 M5 11v-5a3 3 0 0 1 3 -3h8a3 3 0 0 1 3 3v5 M6 19v2 M18 19v2",
  back: "M15 6l-6 6l6 6",
  bank: "M3 21h18 M3 10h18 M5 6l7 -3l7 3 M4 10v11 M20 10v11 M8 14v3 M12 14v3 M16 14v3",
  pay: "M7 15h-3a1 1 0 0 1 -1 -1v-8a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v3 M7 10a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1z M12 14a2 2 0 1 0 4 0a2 2 0 0 0 -4 0",
  ref: "M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2l-3 2 M15 14v-2a2 2 0 0 0 -2 -2h-4l2 -2m0 4l-2 -2",
  del: "M12 3l8 4.5v9l-8 4.5l-8 -4.5v-9z M12 12l8 -4.5 M12 12v9 M12 12l-8 -4.5 M16 5.25l-8 4.5",
  fam: "M5 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0 M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2 M16 3.1a4 4 0 0 1 0 7.8 M21 21v-2a4 4 0 0 0 -3 -3.9",
  job: "M3 9a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z M8 7v-2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v2 M12 12v.01 M3 13a20 20 0 0 0 18 0",
  case: "M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3 M9 12h6 M12 9v6",
  pow: "M13 3v7h6l-8 11v-7h-6z",
  win: "M3 8h18v4h-18z M12 8v13 M19 12v7a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-7 M7.5 8a2.5 2.5 0 0 1 0 -5a4.8 8 0 0 1 4.5 5a4.8 8 0 0 1 4.5 -5a2.5 2.5 0 0 1 0 5",
  any: "M8 8a3.5 3 0 0 1 3.5 -3h1a3.5 3 0 0 1 3.5 3a3 3 0 0 1 -2 3a3 4 0 0 0 -2 4 M12 19v.01",
  inv: "M4 19h16 M4 15l4 -6l4 2l4 -5l4 4",
  user: "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0 M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2",
  tel: "M9 3a1 1 0 0 1 .9 .6l2 5a1 1 0 0 1 -.4 1.2l-1.7 1a10 10 0 0 0 3.2 3.2l1 -1.7a1 1 0 0 1 1.2 -.4l5 2a1 1 0 0 1 .6 .9v4c0 1.7 -1.3 3 -3 3c-8.6 -.5 -15.4 -7.4 -16 -16a3 3 0 0 1 2.8 -3z",
  mic: "M9 5a3 3 0 0 1 6 0v5a3 3 0 0 1 -6 0z M5 10a7 7 0 0 0 14 0 M8 21h8 M12 17v4",
  vol: "M15 8a5 5 0 0 1 0 8 M17.7 5a9 9 0 0 1 0 14 M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5",
  play: "M7 4v16l13 -8z",
  stop: "M6 6h12v12h-12z",
  share: "M12 15v-11 M8 8l4 -4l4 4 M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-5",
  heart: "M19.5 12.6l-7.5 7.4l-7.5 -7.4a5 5 0 1 1 7.5 -6.6a5 5 0 1 1 7.5 6.6",
  msg: "M8 9h8 M8 13h6 M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3z",
  ok: "M5 12l5 5l10 -10",
  cal: "M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z M16 3v4 M8 3v4 M4 11h16",
  size: "M3 7v-2h13v2 M10 5v14 M12 19h-4 M15 13v-1h6v1 M18 12v7 M17 19h2",
  bad: "M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0 M12 8v4 M12 16h.01",
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, fill }: { name: IconName; fill?: boolean }) {
  return (
    <svg className={fill ? "i f" : "i"} viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Practice({ lang }: { lang: Lang }) {
  return <div className="pr">{tr(lang, "practice")}</div>;
}

/** Opens the panel of languages. Null on a screen that has no language button. */
export const OpenLanguages = createContext<(() => void) | null>(null);

type ScreenProps = {
  lang: Lang;
  /** How the parts sit on a wide window. On a phone they stack in this order and look the same in every layout. */
  layout: "split" | "centred" | "band";
  /** Names one screen, for its own sizes in globals.css. */
  name?: string;
  call?: boolean;
  hidden?: boolean;
  onBack?: () => void;
  /** Split: the teal panel. Band: the teal header. */
  side?: ReactNode;
  /** Split: words at the foot of the teal panel that a phone shows before the content. */
  note?: ReactNode;
  children?: ReactNode;
  /** Split: controls at the foot of the teal panel that a phone shows after the content. */
  tail?: ReactNode;
  /** The bar along the bottom. */
  bar?: ReactNode;
};

/** On a laptop only the right side scrolls. The wheel moves it from over the teal panel too. */
function scrollBody(event: WheelEvent<HTMLElement>) {
  const page = event.currentTarget;
  const body = page.querySelector(":scope > .body");
  if (!body || body.contains(event.target as Node) || page.scrollHeight > page.clientHeight + 1) return;
  body.scrollBy(0, event.deltaMode ? event.deltaY * 30 : event.deltaY);
}

export function Screen({ lang, layout, name = "", call, hidden, onBack, side, note, children, tail, bar }: ScreenProps) {
  const openLanguages = use(OpenLanguages);
  return (
    <main className={`s ${layout} ${name}${call ? " call" : ""}${hidden ? " hide" : ""}`} lang={lang} onWheel={layout === "split" ? scrollBody : undefined}>
      {call && (
        <div className="sky">
          <i />
          <i />
        </div>
      )}
      <div className="side">
        <div className="head">
          <h1 className="hid" lang="en">Scam Call Practice</h1>
          {onBack && <button className="bk" onClick={onBack}><span className="flip"><Icon name="back" /></span>{tr(lang, "goBack")}</button>}
          {openLanguages && (
            <button className="pick" aria-haspopup="dialog" onClick={openLanguages}>
              <Icon name="globe" />
              <span>{LANGUAGES[lang].name}</span>
              <Icon name="down" />
              <span className="hid">{tr(lang, "chl")}</span>
            </button>
          )}
          <Practice lang={lang} />
        </div>
        {side}
      </div>
      {note && <div className="tail">{note}</div>}
      <div className="body">{children}</div>
      {tail && <div className="tail">{tail}</div>}
      {bar && <div className="bar">{bar}</div>}
    </main>
  );
}

/** The window has room for the teal panels. Matches the same rule in globals.css. */
export const wide = () => typeof matchMedia === "function" && matchMedia("(min-width:700px),(min-width:540px) and (max-height:480px)").matches;

/** The voice line beside the words on a wide window. A phone does not show it. */
export function WideLine({ warm }: { warm?: boolean }) {
  return <VoiceLine className="voice wide" lines={14} get={() => ({ a: 0.7, c: warm ? "#ffb7a5" : "#bfeef0" })} />;
}

/** The moving voice line. `get` returns how loud it is now (0 to 1) and its colour. */
export function VoiceLine({ get, className = "voice", lines = 11 }: { get: () => { a: number; c: string }; className?: string; lines?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const source = useRef(get);
  useEffect(() => {
    source.current = get;
  });
  useEffect(() => {
    const canvas = ref.current!;
    const x = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let amp = still ? 0.5 : 0.1;
    let t = 0;
    let frame = 0;
    const draw = () => {
      if (!still) frame = requestAnimationFrame(draw);
      if (!canvas.clientWidth) return; // hidden at this window size
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
      x.setTransform(ratio, 0, 0, ratio, 0, 0);
      x.clearRect(0, 0, w, h);
      const { a, c } = source.current();
      amp = still ? 0.5 + (a - 0.5) * 0.08 : amp + (a - amp) * 0.08;
      t = still ? 0.045 : t + 0.045;
      for (let k = 0; k < lines; k++) {
        x.beginPath();
        for (let i = 0; i <= w; i += 4) {
          const u = i / w;
          const y = h / 2 + Math.sin(Math.PI * u) ** 2 * amp * h * 0.42 * Math.sin(u * (7 + k * 0.55) + t * (1 + k * 0.05) + k * 0.32) * Math.cos(u * 3 - t * 0.6 + k * 0.12);
          if (i) x.lineTo(i, y);
          else x.moveTo(i, y);
        }
        x.strokeStyle = c;
        x.globalAlpha = 0.16 + 0.6 * (1 - Math.abs(k / lines - 0.5) * 1.6);
        x.lineWidth = 1.3;
        x.stroke();
      }
    };
    draw();
    // Without motion nothing else draws it again at its new size
    const resized = still ? new ResizeObserver(draw) : null;
    resized?.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      resized?.disconnect();
    };
  }, [lines]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
