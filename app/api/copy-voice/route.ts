import { bad, guard, keyHeader, sarvam, voicesFor } from "@/lib/server";
import { LANGUAGES } from "@/lib/languages";
import { LANGS, loadLang, tr, type Lang } from "@/lib/strings";

export const maxDuration = 30;

/**
 * Copies the voice in one short clip, once, to say one fixed warning. The browser cannot choose the words,
 * and the clip goes in this request only, so no voice is saved.
 */
export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  const lang = form?.get("lang") as Lang;
  if (form?.get("agreed") !== "yes" || !(audio instanceof Blob) || audio.size > 600_000 || !LANGS.includes(lang)) return bad();
  try {
    await loadLang(lang);
    // The voice copier has 12 languages. Others use the related language that also reads their calls, or English.
    const voice = voicesFor(lang);
    const spoken: Lang = LANGUAGES[lang].voice === "own" || lang === "as" ? lang : voice?.code === "mr-IN" ? "mr" : voice ? "hi" : "en";
    const upload = new FormData();
    upload.set("ref_audio", new Blob([await audio.arrayBuffer()], { type: "audio/wav" }), "voice.wav");
    upload.set("text", tr(spoken, "vcCopy"));
    upload.set("language_code", LANGUAGES[spoken].code);
    const response = await sarvam("/voices/clone", { method: "POST", headers: keyHeader(), body: upload }, 25_000);
    return Response.json({ audio: (await response.json()).audio_b64, words: tr(spoken, "vcCopy") });
  } catch {
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
