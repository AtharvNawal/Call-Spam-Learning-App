"use client";
// The result as a picture, drawn in the browser. It never holds the transcript or a quote.
import { CALL_TYPES, type CallType } from "./calls";
import { tr, type Key, type Lang } from "./strings";

/** The address people see on a shared picture or link. Inside the app, link to "/" instead. */
export const LANDING_PAGE = "https://scamcall.saykart.in";

export type Card = { lang: Lang; type: Key; genuine: boolean; score: number | null; tip: Key };

export function drawCard({ lang, type, genuine, score, tip }: Card): Promise<File | null> {
  return draw(lang, `${tr(lang, type)}: ${tr(lang, genuine ? "wasR" : "wasF")}`, score, 10, tr(lang, tip));
}

/** The picture for someone who has reached the New Year goal. */
export const drawGoal = (lang: Lang) => draw(lang, tr(lang, "ctT"), CALL_TYPES.length, CALL_TYPES.length, tr(lang, "ctS"));

async function draw(lang: Lang, name: string, score: number | null, outOf: number, words: string): Promise<File | null> {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1080;
  const x = canvas.getContext("2d");
  if (!x) return null;
  const family = getComputedStyle(document.body).fontFamily;
  const font = (size: number, weight = 650) => `${weight} ${size}px ${family}`;
  await document.fonts.load(font(60), name + words).catch(() => {});

  /** Writes text over as many lines as it needs and returns where it ended. */
  const write = (text: string, y: number, size: number, colour: string, weight?: number) => {
    x.font = font(size, weight);
    x.fillStyle = colour;
    let line = "";
    for (const word of text.split(" ")) {
      if (line && x.measureText(`${line} ${word}`).width > 920) {
        x.fillText(line, 80, y);
        y += size * 1.3;
        line = word;
      } else line = line ? `${line} ${word}` : word;
    }
    x.fillText(line, 80, y);
    return y + size * 1.3;
  };

  x.fillStyle = "#0c363d";
  x.fillRect(0, 0, 1080, 1080);
  x.fillStyle = "#e0694f";
  x.beginPath();
  x.arc(92, 106, 12, 0, 7);
  x.fill();
  x.font = font(38, 600);
  x.fillStyle = "#cfe2e3";
  x.fillText(tr(lang, "practice"), 122, 120);

  let y = write(name, 270, 68, "#ffffff");
  if (score !== null) {
    x.font = font(290, 700);
    x.fillStyle = "#ffffff";
    x.fillText(String(score), 72, y + 210);
    const width = x.measureText(String(score)).width;
    x.font = font(100);
    x.fillStyle = "#a9cbcd";
    x.fillText(`/${outOf}`, 90 + width, y + 210);
    y += 340;
  } else y += 60;
  write(words, y, 56, "#ffd9cf", 600);
  x.font = font(34, 600);
  x.fillStyle = "#cfe2e3";
  x.fillText(LANDING_PAGE.replace("https://", ""), 80, 1010);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  return blob && new File([blob], "scam-call-practice.png", { type: "image/png" });
}

const cancelled = (error: unknown) => error instanceof Error && error.name === "AbortError";

/** The phone's share menu. Where the browser cannot share a picture it is copied, or opened in a new tab. Nothing is ever downloaded. */
export async function shareCard(file: File): Promise<"shared" | "copied"> {
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return "shared";
    }
  } catch (error) {
    if (cancelled(error)) return "shared";
  }
  try {
    await navigator.clipboard.write([new ClipboardItem({ [file.type]: file })]);
    return "copied";
  } catch {
    const url = URL.createObjectURL(file);
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return "shared";
  }
}

/** Sends the landing page link. */
export async function shareLink(lang: Lang): Promise<"shared" | "copied" | "failed"> {
  return shareText(tr(lang, "familyMsg"), `${LANDING_PAGE}/#${lang}`);
}

/** Sends the same kind of call, with the score to beat. The link holds nothing else. */
export async function shareChallenge(lang: Lang, call: CallType, score: number): Promise<"shared" | "copied" | "failed"> {
  return shareText(tr(lang, "chMsg").replace("{s}", `${score}/10`), `${LANDING_PAGE}/app?${new URLSearchParams({ lang, call, beat: String(score) })}`);
}

/** Sends a message, and a link if there is one. Copies it where there is no share menu. */
export async function shareText(text: string, url?: string): Promise<"shared" | "copied" | "failed"> {
  try {
    if (navigator.share) {
      await navigator.share({ text, url });
      return "shared";
    }
  } catch (error) {
    if (cancelled(error)) return "shared";
  }
  return (await copyText(url ? `${text} ${url}` : text)) ? "copied" : "failed";
}

/** False where the browser has no clipboard or does not allow it. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** A Google Calendar page with a practice at 7 pm every day until the end of January, for the person to save. */
export function reminderLink(lang: Lang, now = new Date()) {
  const first = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (now.getHours() >= 19 ? 1 : 0));
  const day = [first.getFullYear(), first.getMonth() + 1, first.getDate()].map((n) => String(n).padStart(2, "0")).join("");
  const lastYear = first.getMonth() === 0 ? first.getFullYear() : first.getFullYear() + 1;
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: "Scam Call Practice",
    dates: `${day}T190000/${day}T190500`,
    ctz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    recur: `RRULE:FREQ=DAILY;UNTIL=${lastYear}0131T235959Z`,
    details: `${LANDING_PAGE}/app?lang=${lang}`,
  })}`;
}
