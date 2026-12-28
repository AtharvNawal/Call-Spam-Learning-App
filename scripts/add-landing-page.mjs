// Runs before every build and `npm run dev`. Copies the landing page into public/, which Git ignores,
// and points its buttons at the practice app. next.config.ts shows it at "/". Edit it in landing-page/public.
import { cp, readFile, rm, writeFile } from "node:fs/promises";

const from = new URL("../landing-page/public/", import.meta.url);
const to = new URL("../public/", import.meta.url);
await rm(to, { recursive: true, force: true });
await cp(from, to, { recursive: true });

const home = new URL("home.html", to);
let html = await readFile(home, "utf8");
const swap = (find, put) => {
  if (!html.includes(find)) throw new Error(`home.html no longer has: ${find}`);
  html = html.replace(find, put);
};
// On Vercel without a Sarvam key the app cannot make calls, so the buttons keep opening the demo.
if (!process.env.VERCEL || process.env.SARVAM_API_KEY) {
  swap("const APP=''", "const APP='/app'");
  // The sample links to the app as well
  const sample = new URL("demo.html", to);
  const page = await readFile(sample, "utf8");
  if (!page.includes("const APP=''")) throw new Error("demo.html no longer has: const APP=''");
  await writeFile(sample, page.replace("const APP=''", "const APP='/app'"));
}
// The picture shown when the link is shared needs the full site address. Vercel provides it.
const address = process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (address) swap('content="/share.png"', `content="https://${address}/share.png"`);
await writeFile(home, html);
