// The site's icons: the mark on its own background, so it reads on any tab bar
// or home screen. A tab's fills all but its edge, as it is drawn smallest.
//
//   bun run favicon

import { writeFile } from "node:fs/promises";
import sharp from "sharp";
import { BACKGROUND, mark } from "./lib/mark";
import { MARK } from "./lib/pictures";

const icon = (size: number, margin: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><path d="M0 0H${size}V${size}H0Z" fill="${BACKGROUND}"/>${mark(size, margin)}</svg>\n`;

/** An icon as a PNG, drawn at its own size rather than scaled to it from the
 * `drawn` units it is laid out in. */
const png = (svg: string, size: number, drawn: number) =>
  sharp(Buffer.from(svg), { density: (72 * size) / drawn })
    .resize(size, size)
    .png();

/** Laid out on the 16 pixels of a tab's icon, so every edge there is sharp. */
const TAB = 16;
const tab = icon(TAB, 1);
await writeFile("public/favicon.svg", tab);

const HOME = 180;
const home = icon(HOME, (HOME * (1 - MARK.square)) / 2);
await png(home, HOME, HOME).toFile("public/apple-touch-icon.png");

// An ICO is a directory of images; each entry here holds a whole PNG.
const sizes = [16, 32, 48];
const pngs = await Promise.all(
  sizes.map((size) => png(tab, size, TAB).toBuffer()),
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
