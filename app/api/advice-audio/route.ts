import { ADVICE_KEYS } from "@/lib/calls";
import { bad, guard, perform, voicesFor } from "@/lib/server";
import { LANGS, loadLang, tr, type Key, type Lang } from "@/lib/strings";

// Accepts a template ID and a language, never free text.
export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const body = await request.json().catch(() => null);
  const key = body?.template as Key;
  const lang = body?.lang as Lang;
  if (!ADVICE_KEYS.includes(key) || !LANGS.includes(lang) || !voicesFor(lang)) return bad();

  try {
    await loadLang(lang);
    return Response.json({ audio: await perform(tr(lang, key), lang, "advice") });
  } catch {
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
