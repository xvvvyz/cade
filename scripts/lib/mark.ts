// The mark: a solid "c" in the page's block letters, heavier than they are so
// it holds up in a tab, on a yellow that stands out on light and dark alike.

export const BACKGROUND = "#ffd21f";

/** The light theme's text in public/index.html. */
export const INK = "#111";

/** The mark's height. Its strokes are 3 thick, with 4 between them. */
export const MARK_SIZE = 10;

/** The mark from the top left corner, its arms `width` long. */
export const mark = (width = MARK_SIZE) =>
  `<path d="M0 0H${width}V3H3V7H${width}V10H0Z" fill="${INK}"/>`;
