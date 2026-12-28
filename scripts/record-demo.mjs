// Records the caller's lines and the spoken advice of landing-page/public/demo.html with Bulbul v4 Pro,
// so the demo sounds the same on every device. Records only lines that are new or have changed.
// Run it after editing a line: SARVAM_API_KEY=... node scripts/record-demo.mjs   (needs ffmpeg)
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { demoLines } from "./demo-lines.mjs";

// The same voices as in the app
const VOICES = { en: null, hi: null, mr: null };
const server = await readFile(new URL("../lib/server.ts", import.meta.url), "utf8");
for (const lang of Object.keys(VOICES)) {
  const row = server.match(new RegExp(`\\n  ${lang}: \\{ male: "(\\w+)", female: "(\\w+)", advice: "(\\w+)", code: "([\\w-]+)"`));
  VOICES[lang] = { male: row[1], female: row[2], advice: row[3], code: row[4] };
}
const folder = new URL("../landing-page/public/voice/", import.meta.url);
const list = new URL("demo-recorded.json", import.meta.url);
const done = JSON.parse(await readFile(list, "utf8").catch(() => "{}"));
const todo = (await demoLines()).filter(({ file, text }) => done[file] !== text);
console.log(`${todo.length} lines, ${todo.reduce((n, line) => n + line.text.length, 0)} characters`);

async function record({ file, text, lang, who }) {
  const voice = VOICES[lang];
  for (let attempt = 0; ; attempt++) {
    const response = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "content-type": "application/json", "api-subscription-key": process.env.SARVAM_API_KEY ?? "" },
      body: JSON.stringify({ text, model: "bulbul:v4-pro", speaker: voice[who], language_code: voice.code }),
    });
    if (!response.ok) {
      if (attempt === 5) throw new Error(`${file}: ${response.status}`);
      await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
      continue;
    }
    const wav = Buffer.from((await response.json()).audios[0], "base64");
    await mkdir(new URL(`${lang}/`, folder), { recursive: true });
    // MP3 plays in every browser. All lines get the same loudness.
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", "pipe:0", "-af", "loudnorm=I=-16:TP=-1.5", "-ac", "1", "-ar", "24000", "-b:a", "48k", new URL(file, folder).pathname], { input: wav });
    done[file] = text;
    return;
  }
}
await Promise.all([0, 1, 2].map(async () => { while (todo.length) await record(todo.shift()); }));
await writeFile(list, `${JSON.stringify(Object.fromEntries(Object.entries(done).sort()), null, 1)}\n`);
