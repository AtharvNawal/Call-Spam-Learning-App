import { bad, guard, hear, prism } from "@/lib/server";
import { CALLS } from "@/lib/calls";
import { isCore } from "@/lib/languages";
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
    // Saaras rejects MIME types with a codec suffix
    const clip = new Blob([await audio.arrayBuffer()], { type: audio.type.split(";")[0] });
    const heard = await hear(clip, lang, !isCore(lang));
    if (!heard) return Response.json({ match: false, heard });
    const answer = await prism(`Target reply: ${tr(isCore(lang) ? lang : "en", reply as Key)}\nUser said: ${heard}`, {
      same: "Does what the user said mean the same as the target reply?",
    });
    return Response.json({ match: answer.same >= 0.7, heard });
  } catch {
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
