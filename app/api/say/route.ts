import { bad, guard, keyHeader, prism, sarvam, SARVAM_LANG } from "@/lib/server";
import { CALLS } from "@/lib/calls";
import { LANGS, tr, type Key, type Lang } from "@/lib/strings";

const REPLIES = new Set<string>(Object.values(CALLS).flatMap((c) => c.scam?.better ?? []));

// The clip goes to Saaras and is dropped. It is never stored.
export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  const lang = form?.get("lang") as Lang;
  const reply = form?.get("reply") as string;
  if (!(audio instanceof Blob) || audio.size > 1_000_000 || !LANGS.includes(lang) || !REPLIES.has(reply))
    return bad();

  try {
    const upload = new FormData();
    upload.set("model", "saaras:v4");
    upload.set("language_code", SARVAM_LANG[lang]);
    // Saaras rejects MIME types with a codec suffix
    upload.set("file", new Blob([await audio.arrayBuffer()], { type: audio.type.split(";")[0] }), "say");
    const response = await sarvam("/speech-to-text", { method: "POST", headers: keyHeader(), body: upload });
    const heard = String((await response.json()).transcript ?? "").trim();
    if (!heard) return Response.json({ match: false, heard });
    const answer = await prism(`Target reply: ${tr(lang, reply as Key)}\nUser said: ${heard}`, {
      same: "Does what the user said mean the same as the target reply?",
    });
    return Response.json({ match: answer.same >= 0.7, heard });
  } catch {
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
