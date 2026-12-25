import { bad, guard, jsonPost, readLines, sarvam, SARVAM_LANG } from "@/lib/server";

export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const body = await request.json().catch(() => null);
  const lines = readLines(body?.lines);
  if (!lines || lines.length > 60 || (body.lang !== "hi" && body.lang !== "mr")) return bad();
  try {
    const translated: string[] = [];
    // A few at a time, to stay inside the rate limit
    for (let i = 0; i < lines.length; i += 4) {
      translated.push(
        ...(await Promise.all(
          lines.slice(i, i + 4).map(async (line) => {
            const response = await sarvam(
              "/translate",
              jsonPost({
                input: line.content.slice(0, 900),
                source_language_code: SARVAM_LANG[body.lang as "hi" | "mr"],
                target_language_code: "en-IN",
              }),
            );
            return String((await response.json()).translated_text);
          }),
        )),
      );
    }
    return Response.json({ translated });
  } catch {
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
