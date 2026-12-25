// Server only: every call that needs the Sarvam key. Nothing about a call is logged.
import { checkAccess } from "./proxy";
import type { Line } from "./transcript";
import type { Lang } from "./strings";

const BASE = "https://api.sarvam.ai";
export const SARVAM_LANG: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" };
export const LANG_NAME: Record<Lang, string> = { en: "English", hi: "Hindi", mr: "Marathi" };

/** Bulbul v4 Flash voices made for each language: https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/voices */
export const VOICES: Record<Lang, { male: string; female: string; advice: string }> = {
  en: { male: "shubh_en_recovery", female: "aparna_en_companion", advice: "sanchita_en_companion" },
  hi: { male: "shubh_hi_customer", female: "aparna_hi_customer", advice: "aarti_hi_customer" },
  mr: { male: "nilesh_mr_conversation", female: "ishita_mr_conversational", advice: "ritu_mr_insurance" },
};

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
    length += line.content.length;
  }
  return length <= 8000 ? (value as Line[]) : null;
}

export const numbered = (lines: Line[]) =>
  lines.map((l, i) => `${i + 1}. ${l.role === "user" ? "User" : "Caller"}: ${l.content}`).join("\n");

export async function sarvam(path: string, init: RequestInit, timeoutMs = 15_000): Promise<Response> {
  const signal = AbortSignal.timeout(timeoutMs);
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(BASE + path, { ...init, signal, cache: "no-store" });
    if (response.ok) return response;
    if (![429, 502, 503].includes(response.status) || attempt === 2)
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
