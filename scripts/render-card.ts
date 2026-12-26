// The card a link to the site unfurls to (`public/card.png`): "cade" two
// letters to a row beside every name on the page, each in its own colors. The
// names, colors and letters come from public/index.html, so run this again
// when they change.
//
//   bun run card

import { readFile } from "node:fs/promises";
import sharp from "sharp";

const WIDTH = 1200;
const HEIGHT = 630;
const PAD = 64;

/** The light theme's background and text in public/index.html. */
const BACKGROUND = "#e8e8e8";
const TEXT = "#111";

const page = await readFile("public/index.html", "utf8");

/** Every match on the page, which has to have some. */
function read(what: string, pattern: RegExp) {
  const found = [...page.matchAll(pattern)].map(([, ...groups]) => groups);
  if (!found.length) throw new Error(`Found no ${what} in public/index.html`);
  return found;
}

/** The page's letters, and the one in "cade" that none of its names use. */
const glyphs: Record<string, string> = {
  ...Object.fromEntries(read("letters", /^\s+(\w): "(M[^"]+)",$/gm)),
  d: "M24.85 -4V32M24.85 11H3.15V24.85H24.85",
};

/** How wide a letter is for its height, where it isn't square. */
const widths: Record<string, string> = Object.fromEntries(
  read("widths", /^\s+(\w): ([\d.]+),$/gm),
);

const rows = read(
  "names",
  /--fill: (#\w+); --text: (#\w+)"\s*>\s*<b>([^<]+)<\/b>/g,
).map(([fill, text, name]) => ({ fill, name: name.toLowerCase(), text }));

/** A letter fitted to a cell without scaling its stroke, as on the page. */
function letter(ch: string, x: number, y: number, w: number, h: number) {
  const stroke = Math.round((h * 6.3) / 28);
  const to = (v: string, size: number) =>
    Math.round(((Number(v) - 3.15) / 21.7) * (size - stroke)) + stroke / 2;
  const d = glyphs[ch].replace(
    /([MLHV])(-?[\d.]+)(?: (-?[\d.]+))?/g,
    (_, command, a, b) => {
      if (command === "V") return `V${to(a, h)}`;
      const x = command + to(a, w);
      return b ? `${x} ${to(b, h)}` : x;
    },
  );
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}"><path d="${d}" stroke-width="${stroke}" /></svg>`;
}

function word(name: string, x: number, y: number, size: number) {
  const gap = Math.round(size * 0.15);
  return [...name]
    .map((ch) => {
      const w = Math.round(size * Number(widths[ch] ?? 1));
      const cell = letter(ch, x, y, w, size);
      x += w + gap;
      return cell;
    })
    .join("");
}

const side = HEIGHT - 2 * PAD;
const cell = Math.round((side * 28) / 62);
const mark = [..."cade"]
  .map((ch, i) =>
    letter(
      ch,
      PAD + (i % 2) * (side - cell),
      PAD + (i >> 1) * (side - cell),
      cell,
      cell,
    ),
  )
  .join("");

const left = HEIGHT;
const tall = HEIGHT / rows.length;
const size = 47;
const bands = rows
  .map(
    ({ fill, name, text }, i) =>
      `<rect x="${left}" y="${i * tall}" width="${WIDTH - left}" height="${tall}" fill="${fill}" stroke="none" />
  <g stroke="${text}">${word(name, left + PAD, i * tall + (tall - size) / 2, size)}</g>`,
  )
  .join("\n  ");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" fill="none">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${BACKGROUND}" />
  <g stroke="${TEXT}">${mark}</g>
  ${bands}
</svg>`;

await sharp(Buffer.from(svg))
  .png({ compressionLevel: 9, palette: true })
  .toFile("public/card.png");
console.log("Wrote public/card.png");
