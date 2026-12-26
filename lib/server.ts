// Server only: every call that needs the Sarvam key. Nothing about a call is logged.
import { checkAccess } from "./proxy";
import type { Line } from "./transcript";
import { LANGUAGES, type Lang } from "./languages";

const BASE = "https://api.sarvam.ai";

type Voices = { male: string; female: string; advice: string; code: string };
/** Bulbul v4 Flash voices made for each language: https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/voices */
const VOICES = {
  en: { male: "shubh_en_recovery", female: "aparna_en_companion", advice: "sanchita_en_companion", code: "en-IN" },
  hi: { male: "shubh_hi_customer", female: "aparna_hi_customer", advice: "aarti_hi_customer", code: "hi-IN" },
  mr: { male: "nilesh_mr_conversation", female: "ishita_mr_conversational", advice: "ritu_mr_insurance", code: "mr-IN" },
  bn: { male: "arnab_bn_conversation", female: "roopa_bn_conversational", advice: "roopa_bn_conversational", code: "bn-IN" },
  gu: { male: "bhavik_gu_conversation", female: "pooja_gu_customer", advice: "pooja_gu_customer", code: "gu-IN" },
  pa: { male: "anand_pa_conversation", female: "aparna_hi_customer", advice: "aparna_hi_customer", code: "pa-IN" },
  ta: { male: "arun_ta_customer", female: "nila_ta_customer", advice: "nila_ta_customer", code: "ta-IN" },
  te: { male: "srinath_te_customer", female: "bindu_te_customer", advice: "bindu_te_customer", code: "te-IN" },
  kn: { male: "darshan_kn_customer", female: "sahana_kn_customer", advice: "sahana_kn_customer", code: "kn-IN" },
  ml: { male: "sreejith_ml_customer", female: "anagha_ml_companion", advice: "anagha_ml_companion", code: "ml-IN" },
  or: { male: "manas_or_customer", female: "ipsita_or_customer", advice: "ipsita_or_customer", code: "od-IN" },
} satisfies Partial<Record<Lang, Voices>>;

/** A related voice for languages Bulbul has none for. Saaras could understand each of these. */
const NEAR: Partial<Record<Lang, Voices>> = {
  as: VOICES.bn, kok: VOICES.mr,
  ur: VOICES.hi, ne: VOICES.hi, mai: VOICES.hi, doi: VOICES.hi, sd: VOICES.hi, sa: VOICES.hi, ks: VOICES.hi,
};
export const voicesFor = (lang: Lang): Voices | null => (VOICES as Partial<Record<Lang, Voices>>)[lang] ?? NEAR[lang] ?? null;

const hits = new Map<string, number[]>();

/**
 * Off switch, access code and a simple per-address limit. The count lives in memory,
 * so on a host with several servers, such as Vercel, it is best effort only.
 */
export function guard(request: Request): Response | null {
  const access = checkAccess(request.headers.get("x-access-code"), process.env);
  if (!access.ok) return Response.json({ error: access.error }, { status: access.status });
  const who = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const now = Date.now();
  const recent = (hits.get(who) ?? []).filter((t) => now - t < 600_000);
  if (recent.length >= access.limit) return Response.json({ error: "limit" }, { status: 429 });
  hits.set(who, [...recent, now]);
  return null;
}

export const bad = () => Response.json({ error: "bad request" }, { status: 400 });

/** The transcript as sent by the browser, or null if it is not usable. */
export function readLines(value: unknown): Line[] | null {
  if (!Array.isArray(value) || value.length > 200) return null;
  let length = 0;
  for (const line of value) {
    if ((line?.role !== "user" && line?.role !== "bot") || typeof line.content !== "string") return null;
    if (line.en !== undefined && typeof line.en !== "string") return null;
    length += Math.max(line.content.length, line.en?.length ?? 0);
  }
  return length <= 12_000 ? (value as Line[]) : null;
}

/** The words the checks read: English where the line has it. */
export const inEnglish = (line: Line) => line.en || line.content;

export const numbered = (lines: Line[]) =>
  lines.map((l, i) => `${i + 1}. ${l.role === "user" ? "User" : "Caller"}: ${inEnglish(l)}`).join("\n");

export async function sarvam(path: string, init: RequestInit, timeoutMs = 15_000, tries = 3): Promise<Response> {
  const signal = AbortSignal.timeout(timeoutMs);
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(BASE + path, { ...init, signal, cache: "no-store" });
    if (response.ok) return response;
    if (![429, 502, 503].includes(response.status) || attempt + 1 >= tries)
      throw new Error(`Sarvam ${path} ${response.status}`);
    await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
  }
}

const json = (headers: Record<string, string>, body: unknown): RequestInit => ({
  method: "POST",
  headers: { ...headers, "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
export const keyHeader = () => ({ "api-subscription-key": process.env.SARVAM_API_KEY! });

export async function prism(
  state: string,
  questions: Record<string, string>,
  timeoutMs = 6000,
): Promise<Record<string, number>> {
  const response = await sarvam(
    "/v2/systemone",
    json(
      { Authorization: `Bearer ${process.env.SARVAM_API_KEY}` },
      {
        model: "sarvam-prism",
        state,
        questions: Object.fromEntries(
          Object.entries(questions).map(([k, instructions]) => [k, { type: "noul", instructions }]),
        ),
      },
    ),
    timeoutMs,
  );
  const data = await response.json();
  return Object.fromEntries(
    Object.entries(data.answers as Record<string, { noul: number }>).map(([k, a]) => [k, a.noul]),
  );
}

/** Ask 105B for JSON; returns null if the reply is not valid JSON. */
export async function askJson<T>(prompt: string, timeoutMs = 6000): Promise<T | null> {
  const response = await sarvam(
    "/v1/chat/completions",
    json(keyHeader(), {
      model: "sarvam-105b",
      reasoning_effort: null,
      messages: [{ role: "user", content: prompt }],
    }),
    timeoutMs,
  );
  const text: string = (await response.json()).choices?.[0]?.message?.content ?? "";
  try {
    return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as T;
  } catch {
    return null;
  }
}

export const jsonPost = (body: unknown) => json(keyHeader(), body);

export async function translate(text: string, from: Lang, to: Lang, gender?: "male" | "female", formal = false): Promise<string> {
  const response = await sarvam(
    "/translate",
    jsonPost({
      input: text.slice(0, 1900),
      source_language_code: LANGUAGES[from].code,
      target_language_code: LANGUAGES[to].code,
      ...(formal ? { model: "mayura:v1", mode: "formal" } : { model: "sarvam-translate:v1" }),
      ...(gender ? { speaker_gender: gender === "male" ? "Male" : "Female" } : {}),
    }),
  );
  return String((await response.json()).translated_text ?? "").trim();
}

/** What was said, in its own language or, with `english`, translated by Saaras. */
export async function hear(audio: Blob, lang: Lang, english = false): Promise<string> {
  const upload = new FormData();
  upload.set("model", "saaras:v4");
  upload.set("language_code", LANGUAGES[lang].code);
  if (english) upload.set("mode", "translate");
  upload.set("file", audio, "turn.wav");
  const response = await sarvam("/speech-to-text", { method: "POST", headers: keyHeader(), body: upload });
  return String((await response.json()).transcript ?? "").trim();
}

/** These callers' voices work on Bulbul v4 Flash only. Three of the languages have a Pro narrator for the advice. */
const FLASH_ONLY: Lang[] = ["ta", "te", "kn", "ml", "or"];
const PRO_ADVICE: Partial<Record<Lang, string>> = { ta: "gokul_ta_narration", te: "kavitha_te_narration", kn: "suchitra_kn_narration" };
const performed = new Map<string, string>();

/**
 * A fixed line of the app, spoken by the expressive Bulbul v4 Pro. `feeling` is a Pro tag and is not spoken.
 * Pro takes few requests at once, so any trouble falls straight back to Flash. Replies made during a call use speak().
 */
export async function perform(text: string, lang: Lang, who: "male" | "female" | "advice", feeling = ""): Promise<string | null> {
  const voices = voicesFor(lang);
  if (!voices) return null;
  const speaker = !FLASH_ONLY.includes(lang) ? voices[who] : who === "advice" ? PRO_ADVICE[lang] : undefined;
  if (!speaker) return speak(text, lang, who);
  const id = `${speaker}:${voices.code}:${feeling}${text}`;
  const ready = performed.get(id);
  if (ready) return ready;
  try {
    const response = await sarvam(
      "/text-to-speech",
      jsonPost({ text: feeling + text, model: "bulbul:v4-pro", speaker, language_code: voices.code }),
      6000,
      1,
    );
    const audio: string = (await response.json()).audios[0];
    if (!audio) throw new Error("no audio");
    performed.set(id, audio);
    return audio;
  } catch {
    return speak(text, lang, who);
  }
}

/** Base64 WAV, or null for a language with no voice. */
export async function speak(text: string, lang: Lang, who: "male" | "female" | "advice"): Promise<string | null> {
  const voices = voicesFor(lang);
  if (!voices) return null;
  const response = await sarvam(
    "/text-to-speech",
    jsonPost({ text, model: "bulbul:v4-flash", speaker: voices[who], target_language_code: voices.code }),
  );
  return (await response.json()).audios[0];
}
