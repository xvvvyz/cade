// The site's icons: "cade" two letters to a row, as the mark at the top of
// public/index.html starts. The SVG follows the browser's theme; the ICO and
// the touch icon are drawn on the light theme's background so they read on any
// tab bar or home screen.
//
//   bun run favicon

import { writeFile } from "node:fs/promises";
import sharp from "sharp";

/** Letters in their 28 unit cells, copied from the GLYPHS in public/index.html. */
const CADE = [
  "M32 3.15H3.15V24.85H32",
  "M-4 3.15H24.85V32M24.85 14H3.15V24.85H24.85",
  "M24.85 -4V32M24.85 11H3.15V24.85H24.85",
  "M32 24.85H3.15V3.15H24.85V14H3.15",
];

/** The light and dark themes' background and text in public/index.html. */
const BACKGROUND = "#e8e8e8";
const TEXT = "#111";
const TEXT_DARK = "#ddd";

/** Two cells and the gap between them, in mark units. */
const SIDE = 62;

const cells = CADE.map((d, index) => {
  const x = (index % 2) * 34;
  const y = Math.floor(index / 2) * 34;
  return `<g transform="translate(${x} ${y})" clip-path="url(#cell)"><path d="${d}" /></g>`;
}).join("");

const defs = `<clipPath id="cell"><rect width="28" height="28" /></clipPath>`;

/** The mark at `mark` of a square, on the light background. */
function framed(size: number, mark: number) {
  const frame = SIDE / mark;
  const pad = (frame - SIDE) / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${-pad} ${-pad} ${frame} ${frame}" fill="none" stroke="${TEXT}" stroke-width="6.3">
  ${defs}
  <rect x="${-pad}" y="${-pad}" width="${frame}" height="${frame}" fill="${BACKGROUND}" stroke="none" />
  ${cells}
</svg>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIDE} ${SIDE}" fill="none" stroke="${TEXT}" stroke-width="6.3">
  <style>@media (prefers-color-scheme: dark) { svg { stroke: ${TEXT_DARK} } }</style>
  ${defs}
  ${cells}
</svg>
`;

await writeFile("public/favicon.svg", svg);

await sharp(Buffer.from(framed(180, 0.675)))
  .png()
  .toFile("public/apple-touch-icon.png");

// An ICO is a directory of images; each entry here holds a whole PNG.
const sizes = [16, 32, 48];
const pngs = await Promise.all(
  sizes.map((size) =>
    sharp(Buffer.from(framed(size, 0.8)))
      .png()
      .toBuffer(),
  ),
);

const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;

sizes.forEach((size, index) => {
  const entry = 6 + 16 * index;
  header.writeUInt8(size, entry);
  header.writeUInt8(size, entry + 1);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(pngs[index].length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += pngs[index].length;
});

await writeFile("public/favicon.ico", Buffer.concat([header, ...pngs]));
console.log("Wrote public/favicon.svg, favicon.ico and apple-touch-icon.png");
