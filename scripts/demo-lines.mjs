// The lines that landing-page/public/demo.html says aloud, read from the page itself.
import { readFile } from "node:fs/promises";

export async function demoLines() {
  const page = await readFile(new URL("../landing-page/public/demo.html", import.meta.url), "utf8");
  const words = new Function(`${page.slice(page.indexOf("const D={"), page.indexOf("\nconst DAYS="))};return D`)();
  const calls = page.slice(page.indexOf("const V={"), page.indexOf("function qr("));
  const keys = new Set(["g0", "g1", "g2"]);
  for (const [said] of calls.matchAll(/c\.say\((?:[^()]|\([^()]*\))*\)/g))
    // Leave out the replies inside ask(...) and the clue, which are not spoken
    for (const [, key] of said.replace(/c\.ask\([^()]*\)/g, "").matchAll(/'(\w+)'/g)) if (key !== "g" && !key.startsWith("c_")) keys.add(key);
  const lines = [...keys].map((key) => ({ name: key, key, who: key[0] === "m" ? "female" : "male" }));
  // Meera ends her call with the parcel desk's last line
  lines.push({ name: "d4f", key: "d4", who: "female" });
  for (const key of ["abank", "apay", "aref", "adel", "adels", "ai1", "ai3", "ai7"]) lines.push({ name: key, key, who: "advice" });
  return lines.flatMap(({ name, key, who }) =>
    ["en", "hi", "mr"].map((lang, i) => ({ file: `${lang}/${name}.mp3`, name, lang, who, text: words[key][i] })),
  );
}
