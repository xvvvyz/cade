// The pictures the site is shown by elsewhere: a link's preview
// (`public/card.png`) and a profile's pictures and banners (`brand/`). The
// preview sets "cade" inside the mark, and both it and the banners run the
// mark's lines off the right edge.
//
//   bun run brand

import { BACKGROUND, lines, mark, MARK_LINES } from "./lib/mark";
import {
  AVATAR,
  drawPictures,
  inAvatar,
  LINKEDIN_BANNER,
  MARK,
  PREVIEW,
  type Size,
} from "./lib/pictures";

/** The dark theme's text in public/index.html. */
const TEXT = "#e8e8e8";

/** A person's banner on LinkedIn, taller than a page's. */
const PROFILE_BANNER: Size = { height: 396, width: 1584 };

/** "cade" in the page's letters, each drawn 28 units square. */
const LETTERS = [
  "M32 3.15H3.15V24.85H32",
  "M-4 3.15H24.85V32M24.85 14H3.15V24.85H24.85",
  "M24.85 -4V32M24.85 11H3.15V24.85H24.85",
  "M32 24.85H3.15V3.15H24.85V14H3.15",
];

/** The word in the middle of a picture, its letters `size` tall. */
const word = ({ height, width }: Size, size: number) => {
  const step = size * 1.15;
  const left = (width - step * (LETTERS.length - 1) - size) / 2;
  return LETTERS.map(
    (d, index) =>
      `<svg x="${left + index * step}" y="${(height - size) / 2}" width="${size}" height="${size}" viewBox="0 0 28 28"><path d="${d}" fill="none" stroke="${TEXT}" stroke-width="6.3"/></svg>`,
  ).join("");
};

/** The mark's lines from `x` to past the right edge, halfway down. */
const running = (
  size: Size,
  {
    band,
    height = band * MARK_LINES,
    x,
  }: Record<"band" | "x", number> & {
    height?: number;
  },
  inside = "",
) =>
  `<svg width="${size.width}" height="${size.height}">${lines({ band, height, width: size.width - x, x, y: (size.height - height) / 2 })}${inside}</svg>`;

const avatar = `<svg viewBox="0 0 70 70">${mark(70)}</svg>`;

await drawPictures(
  [
    {
      body: running(
        PREVIEW,
        { band: 50, height: 502, x: 120 },
        word(PREVIEW, 118),
      ),
      path: "public/card.png",
      size: PREVIEW,
    },
    {
      body: inAvatar(avatar, MARK.square),
      path: "brand/avatar.png",
      size: AVATAR,
    },
    {
      body: inAvatar(avatar, MARK.inCircle),
      path: "brand/avatar-circle.png",
      size: AVATAR,
    },
    {
      body: running(LINKEDIN_BANNER, { band: 28, x: 850 }),
      path: "brand/linkedin-banner.png",
      size: LINKEDIN_BANNER,
    },
    {
      body: running(PROFILE_BANNER, { band: 44, x: 800 }),
      path: "brand/linkedin-profile-banner.png",
      size: PROFILE_BANNER,
    },
  ],
  `body{background:${BACKGROUND}}`,
);
