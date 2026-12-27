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

/** The phone's share menu, or a download where the browser cannot share files. */
export async function shareCard(file: File): Promise<"shared" | "saved"> {
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return "shared";
    }
  } catch (error) {
    if (cancelled(error)) return "shared";
  }
  download(file);
  return "saved";
}

function download(file: File) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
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
  return navigator.clipboard.writeText(url ? `${text} ${url}` : text).then(
    () => "copied" as const,
    () => "failed" as const,
  );
}

/** A calendar file with a practice every day at 7 pm until the end of January. */
export function saveReminder(lang: Lang, now = new Date()) {
  const two = (n: number) => String(n).padStart(2, "0");
  const day = `${now.getFullYear()}${two(now.getMonth() + 1)}${two(now.getDate())}`;
  const lastYear = now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1;
  const text = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Scam Call Practice//EN", "BEGIN:VEVENT",
    `UID:scam-call-practice-${day}`, `DTSTAMP:${day}T000000Z`, `DTSTART:${day}T190000`, "DURATION:PT5M",
    `RRULE:FREQ=DAILY;UNTIL=${lastYear}0131T235959`, `SUMMARY:Scam Call Practice: ${tr(lang, "nextUp")}`, `URL:${LANDING_PAGE}/app?lang=${lang}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0M", "DESCRIPTION:Scam Call Practice", "END:VALARM", "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  download(new File([text], "scam-call-practice.ics", { type: "text/calendar" }));
}
