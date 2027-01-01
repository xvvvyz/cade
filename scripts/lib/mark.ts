// The mark: a "c" in the page's block letters drawn as three lines, one inside
// the other, each in a color of the page's rows.

/** The dark theme's background in public/index.html. */
export const BACKGROUND = "#111";

/** From the outside in, the fills of the rows for Keptnew, Cue and llog in
 * public/index.html. */
const COLORS = ["#f04a1d", "#ffbd6b", "#b5a9f5"];

/** The lines, each `band` thick, around a box and open to its right. Each
 * runs on halfway under the next, so no gap shows where two meet. */
export const lines = (box: {
  band: number;
  height: number;
  width: number;
  x: number;
  y: number;
}) =>
  COLORS.map((color, index) => {
    const thick = box.band * (index < COLORS.length - 1 ? 1.5 : 1);
    const inset = index * box.band + thick / 2;
    const right = box.x + box.width;
    return `<path d="M${right} ${box.y + inset}H${box.x + inset}V${box.y + box.height - inset}H${right}" fill="none" stroke="${color}" stroke-width="${thick}"/>`;
  }).join("");

/** How many lines fit the mark's height: three over its middle, three under
 * it, and the space between them, which is as tall as one. */
export const MARK_LINES = 2 * COLORS.length + 1;

/** The mark in a square `side` wide, with `margin` left around it. */
export const mark = (side: number, margin = 0) => {
  const size = side - 2 * margin;
  return lines({
    band: size / MARK_LINES,
    height: size,
    width: size,
    x: margin,
    y: margin,
  });
};
