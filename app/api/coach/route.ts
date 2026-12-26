import { randomUUID } from "node:crypto";
import { coachMessage, readAdvice } from "@/lib/coach";
import { readPast } from "@/lib/progress";
import { bad, guard, translate } from "@/lib/server";
import { LANGS, type Lang } from "@/lib/strings";

export const maxDuration = 45;

// A Sarvam Managed Agent. Its instructions are in agents/coach.md: https://docs.sarvam.ai/managed-agents
const BASE = "https://chat.sarvamclaw.sarvam.ai/v1";
const AGENT = process.env.SARVAM_COACH_AGENT_ID || "01MAS5FK1P41C23RAGR09GHX2Q"; // an ID, not a secret

async function agents(path: string, signal: AbortSignal, method = "GET", body?: unknown) {
  const response = await fetch(BASE + path, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.SARVAM_API_KEY}`,
      "X-Panja-Origin": "managed_agents",
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Sarvam agents ${response.status}`);
  return response.status === 204 ? null : response.json();
}

type Message = { role: string; parts: { type: string; text?: string }[] };

async function ask(text: string) {
  const signal = AbortSignal.timeout(18_000);
  const session = `/conversations/${encodeURIComponent((await agents("/conversations", signal, "POST", { agentId: AGENT })).id)}`;
  try {
    const { responseId } = await agents("/responses", signal, "POST", {
      id: session.split("/")[2],
      stream: false,
      message: { id: randomUUID(), role: "user", parts: [{ type: "text", text }] },
    });
    const turn = `${session}/responses/${encodeURIComponent(responseId)}`;
    let status = "in_progress";
    while (status === "in_progress") {
      await new Promise((resolve) => setTimeout(resolve, 400));
      status = (await agents(`${turn}/status`, signal)).status;
    }
    if (status !== "completed") throw new Error("no answer");
    const { output } = (await agents(turn, signal)) as { output: Message[] };
    // The output also holds the message that was sent
    return readAdvice(output.filter((m) => m.role === "assistant").flatMap((m) => m.parts).map((p) => (p.type === "text" ? p.text : "")).join(""));
  } finally {
    await agents(session, AbortSignal.timeout(4000), "DELETE").catch(() => {});
  }
}

// Sarvam Translate is closer in meaning, but can speak to the reader as "tum" or "tu"
const INFORMAL: Partial<Record<Lang, RegExp>> = { hi: /(?<!\p{L})(?:तुम|तू|तुझ)/u, mr: /(?<!\p{L})(?:तू|तुझ|तुला)/u };
async function say(text: string, lang: Lang) {
  const said = await translate(text, "en", lang, "male");
  return INFORMAL[lang]?.test(said) ? translate(text, "en", lang, "male", true) : said;
}

/** Takes scores only. The session is deleted once the coach has answered. */
export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const body = await request.json().catch(() => null);
  const lang = body?.lang as Lang;
  const past = readPast(JSON.stringify(body?.past ?? null));
  if (!past.length || !LANGS.includes(lang)) return bad();
  try {
    const message = coachMessage(past, body.hard === true);
    const advice = (await ask(message)) ?? (await ask(message)); // one more try if the answer cannot be shown
    if (!advice) throw new Error("no answer");
    if (lang === "en") return Response.json(advice);
    const [good, work] = await Promise.all([say(advice.good, lang), say(advice.work, lang)]);
    if (!good || !work) throw new Error("no translation");
    return Response.json({ good, work });
  } catch {
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
