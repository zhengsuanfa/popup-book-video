// Downloads small font subsets (only the characters this video uses) from Google Fonts
// into public/fonts, so rendering needs no network and no full CJK font.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const src = readdirSync("src").filter((f) => /\.(tsx?|json)$/.test(f)).map((f) => readFileSync(join("src", f), "utf8")).join("");
const cjk = [...new Set(src.match(/[　-鿿＀-￯·“”≠✦]/g))].join("");
const latin = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:-";
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const fonts = [
  { out: "serif-900.woff2", family: "Noto+Serif+SC:wght@900", text: cjk + latin },
  { out: "hand.woff2", family: "Ma+Shan+Zheng", text: cjk },
  { out: "type.woff2", family: "Special+Elite", text: latin },
];

for (const f of fonts) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${f.family}&text=${encodeURIComponent(f.text)}`, { headers: { "User-Agent": UA } })).text();
  const urls = [...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]);
  if (urls.length !== 1) throw new Error(`Expected one font file for ${f.family}, got ${urls.length}`);
  const buf = Buffer.from(await (await fetch(urls[0])).arrayBuffer());
  writeFileSync(join("public/fonts", f.out), buf);
  console.log(f.out, buf.length, "bytes");
}
console.log("characters:", cjk.length);
