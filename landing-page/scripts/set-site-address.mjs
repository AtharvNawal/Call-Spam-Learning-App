// Runs before every build. The picture shown when the link is shared needs the full site address,
// so this fills it in. Vercel provides the address. On another host, set SITE_ADDRESS, for example
// SITE_ADDRESS=my-site.com. With neither set, it changes nothing.
import { readFile, writeFile } from "node:fs/promises";

const address = (process.env.SITE_ADDRESS || process.env.VERCEL_PROJECT_PRODUCTION_URL || "")
  .replace(/^https?:\/\//, "")
  .replace(/\/+$/, "");

if (address) {
  const file = new URL("../public/home.html", import.meta.url);
  const html = await readFile(file, "utf8");
  await writeFile(file, html.replace('content="/share.png"', `content="https://${address}/share.png"`));
  console.log(`Site address: https://${address}`);
}
