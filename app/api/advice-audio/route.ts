import { ADVICE_KEYS } from "@/lib/calls";
import { bad, guard, jsonPost, sarvam, SARVAM_LANG, VOICES } from "@/lib/server";
import { LANGS, tr, type Key, type Lang } from "@/lib/strings";

const cache = new Map<string, string>();

// Accepts a template ID and a language, never free text.
export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const body = await request.json().catch(() => null);
  const key = body?.template as Key;
  const lang = body?.lang as Lang;
  if (!ADVICE_KEYS.includes(key) || !LANGS.includes(lang)) return bad();

  const id = `${key}:${lang}`;
  let audio = cache.get(id);
  if (!audio) {
    try {
      const response = await sarvam(
        "/text-to-speech",
        jsonPost({
          text: tr(lang, key),
          model: "bulbul:v4-flash",
          speaker: VOICES[lang].advice,
          target_language_code: SARVAM_LANG[lang],
        }),
      );
      audio = (await response.json()).audios[0] as string;
      cache.set(id, audio);
    } catch {
      return Response.json({ error: "failed" }, { status: 502 });
    }
  }
  return Response.json({ audio });
}
