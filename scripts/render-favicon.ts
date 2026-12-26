// The site's icons: the "c" of "cade" in the page's block letters, as four
// letters blur at the size of a tab. It is on its own color, so it reads on any
// tab bar or home screen.
//
//   bun run favicon

import { writeFile } from "node:fs/promises";
import sharp from "sharp";

/** The first row's colors in public/index.html. */
const BACKGROUND = "#f04a1d";
const TEXT = "#120603";

/** Drawn on the 16 pixels of a tab's icon, so every edge there is sharp. */
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
  <path d="M0 0H16V16H0Z" fill="${BACKGROUND}" />
  <path d="M13 3H3V13H13V10H6V6H13Z" fill="${TEXT}" />
</svg>
`;

/** The icon as a PNG, drawn at its own size rather than scaled to it. */
const png = (size: number) =>
  sharp(Buffer.from(svg), { density: (72 * size) / 16 })
    .resize(size, size)
    .png();

await writeFile("public/favicon.svg", svg);
await png(180).toFile("public/apple-touch-icon.png");

// An ICO is a directory of images; each entry here holds a whole PNG.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((size) => png(size).toBuffer()));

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
