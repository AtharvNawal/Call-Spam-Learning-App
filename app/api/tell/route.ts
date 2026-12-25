import { bad, guard, keyHeader, sarvam } from "@/lib/server";
import { LANGUAGES } from "@/lib/languages";
import { LANGS, type Lang } from "@/lib/strings";

/** Dictate turns what the user says into a tidy message for their family. */
export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  const lang = form?.get("lang") as Lang;
  if (!(audio instanceof Blob) || audio.size > 1_000_000 || !LANGS.includes(lang)) return bad();
  try {
    const upload = new FormData();
    upload.set("file", new Blob([await audio.arrayBuffer()], { type: "audio/wav" }), "message.wav");
    // Dictate writes Odia as or-IN, unlike the other speech APIs
    upload.set("language_code", lang === "or" ? "or-IN" : LANGUAGES[lang].code);
    const response = await sarvam("/v2/dictate", { method: "POST", headers: keyHeader(), body: upload }, 20_000);
    return Response.json({ text: String((await response.json()).text ?? "").trim() });
  } catch {
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
