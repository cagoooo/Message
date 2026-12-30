#!/usr/bin/env node
/**
 * 產生網站圖示：信封裡升起的太陽（和 src/components/scene/BrandMark.tsx 同一個標誌）
 *  - favicon.svg／favicon.ico（16+32+48）
 *  - icon-192.png、icon-512.png：滿版底色，Android 會自己裁成圓形或圓角
 *  - apple-touch-icon.png（180）：iOS 會自己裁圓角
 */
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import toIco from "png-to-ico";
import sharp from "sharp";

const PUBLIC = resolve(dirname(fileURLToPath(import.meta.url)), "..", "public");
const GREEN = "#286253";
const SUN = "#f9bf80";

const mark = (radius, scale = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
  <rect width="48" height="48" rx="${radius}" fill="${GREEN}"/>
  <g transform="translate(24 24) scale(${scale}) translate(-24 -24)">
    <circle cx="24" cy="20" r="8.5" fill="${SUN}"/>
    <path d="M9 21.5 24 32l15-10.5V35a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4Z" fill="#fff"/>
  </g>
</svg>
`;
const png = (svg, px) =>
  sharp(Buffer.from(svg), { density: 72 * Math.ceil(px / 48) }).resize(px, px).png().toBuffer();

writeFileSync(resolve(PUBLIC, "favicon.svg"), mark(13));
for (const [px, file] of [
  [192, "icon-192.png"],
  [512, "icon-512.png"],
  [180, "apple-touch-icon.png"],
]) {
  writeFileSync(resolve(PUBLIC, file), await png(mark(0, 0.88), px));
}
writeFileSync(
  resolve(PUBLIC, "favicon.ico"),
  await toIco(await Promise.all([16, 32, 48].map((px) => png(mark(11, 1.1), px)))),
);
console.log("✓ 網站圖示完成");
