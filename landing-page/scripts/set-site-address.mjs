// Runs before every build. The picture shown when the link is shared needs the full site address,
// so this fills it in. Vercel provides the address. On another host, set SITE_ADDRESS, for example
// SITE_ADDRESS=my-site.com. With neither set, it changes nothing.
import { readFile, writeFile } from "node:fs/promises";

const file = new URL("../public/home.html", import.meta.url);
let html = await readFile(file, "utf8");

const address = (process.env.SITE_ADDRESS || process.env.VERCEL_PROJECT_PRODUCTION_URL || "")
  .replace(/^https?:\/\//, "")
  .replace(/\/+$/, "");

if (address) {
  html = html.replace('content="/share.png"', `content="https://${address}/share.png"`);
  console.log(`Site address: https://${address}`);
}

// APP_URL is the practice app's address, for example https://my-app.vercel.app. Without it, links open
// the demo. Anything after the address is dropped, so an access code can never end up in the page.
if (process.env.APP_URL) {
  const given = process.env.APP_URL.trim();
  const { origin } = new URL(/^https?:\/\//.test(given) ? given : `https://${given}`);
  html = html.replace(/const APP='[^']*'/, `const APP='${origin}'`);
  console.log(`App address: ${origin}`);
}
await writeFile(file, html);
