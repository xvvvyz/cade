// A profile's logo (`brand/logo.png`): "xvyz" set two letters to a row, each
// letter a few straight strokes cut square at the edges of its cell, in the
// page's light colors. The mark is as wide as Geoparse's globe in its logo
// (67.5% of the square), so the two sit the same size in a profile's circle.
//
//   bun run brand

import { mkdir } from "node:fs/promises";
import sharp from "sharp";

/** Drawn at twice the size a profile asks for, for sharp screens. */
const SIZE = 800;
const MARK = 0.675;
/** The light theme's background and text in public/index.html. */
const BACKGROUND = "#e8e8e8";
const TEXT = "#111";

/** In mark units: each letter's cell, the gap between cells, the stroke. */
const CELL = 28;
const GAP = 6;
const STROKE = 6.3;

/** Lines and bars in a cell's own units; lines run past the cell, which cuts
 * their ends square. */
const LETTERS: Record<string, { bars?: number[][]; lines: number[][] }> = {
  // Both diagonals, corner to corner.
  x: {
    lines: [
      [-4, -4, 32, 32],
      [32, -4, -4, 32],
    ],
  },
  // Two strokes from the top corners, meeting at the foot's middle.
  v: {
    lines: [
      [-2, -4, 16, 32],
      [30, -4, 12, 32],
    ],
  },
  // The x with its lower right arm gone, the other stopping in the middle.
  y: {
    lines: [
      [-4, -4, 14, 14],
      [32, -4, -4, 32],
    ],
  },
  // Bars top and bottom, and a diagonal from the top bar's right end to the
  // bottom bar's left end.
  z: {
    bars: [
      [0, 0],
      [0, CELL - STROKE],
    ],
    lines: [[37, -6, -9, 34]],
  },
};

const side = 2 * CELL + GAP;
const frame = side / MARK;
const pad = (frame - side) / 2;

const cells = ["x", "v", "y", "z"].map((letter, index) => {
  const x = (index % 2) * (CELL + GAP);
  const y = Math.floor(index / 2) * (CELL + GAP);
  const { bars = [], lines } = LETTERS[letter];

  return `
    <clipPath id="${letter}"><rect width="${CELL}" height="${CELL}" /></clipPath>
    <g transform="translate(${x} ${y})" clip-path="url(#${letter})">
      ${bars.map(([bx, by]) => `<rect x="${bx}" y="${by}" width="${CELL}" height="${STROKE}" />`).join("")}
      ${lines.map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${TEXT}" stroke-width="${STROKE}" />`).join("")}
    </g>`;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="${-pad} ${-pad} ${frame} ${frame}">
  <rect x="${-pad}" y="${-pad}" width="${frame}" height="${frame}" fill="${BACKGROUND}" />
  <g fill="${TEXT}">${cells.join("")}</g>
</svg>`;

await mkdir("brand", { recursive: true });
await sharp(Buffer.from(svg)).png().toFile("brand/logo.png");
console.log("Wrote brand/logo.png");
