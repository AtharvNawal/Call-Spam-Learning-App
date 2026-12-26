import { bad, guard, readLines, translate } from "@/lib/server";
import { LANGS, type Lang } from "@/lib/strings";

export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const body = await request.json().catch(() => null);
  const lines = readLines(body?.lines);
  const lang = LANGS.find((l) => l === body?.lang && l !== "en") as Lang | undefined;
  if (!lines || lines.length > 60 || !lang) return bad();
  try {
    const translated: string[] = [];
    // A few at a time, to stay inside the rate limit
    for (let i = 0; i < lines.length; i += 4) {
      const some = lines.slice(i, i + 4);
      translated.push(...(await Promise.all(some.map((line) => translate(line.content, lang, "en")))));
    }
    return Response.json({ translated });
  } catch {
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
