// The pictures the site is shown by elsewhere: a link's preview
// (`public/card.png`) and a profile's pictures and banners (`brand/`). The
// preview sets "cade" in two rows, and the banners run the mark's arms off the
// right edge.
//
//   bun run brand

import { BACKGROUND, INK, mark, MARK_SIZE } from "./lib/mark";
import {
  AVATAR,
  drawPictures,
  inAvatar,
  LINKEDIN_BANNER,
  MARK,
  PREVIEW,
  type Size,
} from "./lib/pictures";

/** A person's banner on LinkedIn, taller than a page's. */
const PROFILE_BANNER: Size = { height: 396, width: 1584 };

/** "cade" in the page's letters, each drawn 28 units square. */
const LETTERS = [
  "M32 3.15H3.15V24.85H32",
  "M-4 3.15H24.85V32M24.85 14H3.15V24.85H24.85",
  "M24.85 -4V32M24.85 11H3.15V24.85H24.85",
  "M32 24.85H3.15V3.15H24.85V14H3.15",
];

/** The word in the middle of a picture, two letters to a row, each `size` tall
 * and `gap` from the next. */
const word = ({ height, width }: Size, size: number, gap: number) => {
  const step = size + gap;
  const left = (width - step - size) / 2;
  const top = (height - step - size) / 2;
  return LETTERS.map(
    (d, index) =>
      `<svg style="left:${left + (index % 2) * step}px;top:${top + Math.floor(index / 2) * step}px" width="${size}" height="${size}" viewBox="0 0 28 28"><path d="${d}" fill="none" stroke="${INK}" stroke-width="6.3"/></svg>`,
  ).join("");
};

/** The mark halfway down a banner, `size` tall, its arms running from `left`
 * off the right edge. */
const running = ({ height, width }: Size, size: number, left: number) => {
  const scale = size / MARK_SIZE;
  return `<svg width="${width}" height="${height}"><g transform="translate(${left} ${(height - size) / 2}) scale(${scale})">${mark((width - left) / scale)}</g></svg>`;
};

const avatar = `<svg viewBox="0 0 ${MARK_SIZE} ${MARK_SIZE}">${mark()}</svg>`;

await drawPictures(
  [
    {
      body: word(PREVIEW, 200, 40),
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
      body: running(LINKEDIN_BANNER, 160, 1000),
      path: "brand/linkedin-banner.png",
      size: LINKEDIN_BANNER,
    },
    {
      body: running(PROFILE_BANNER, 240, 1000),
      path: "brand/linkedin-profile-banner.png",
      size: PROFILE_BANNER,
    },
  ],
  `body{background:${BACKGROUND}}`,
);
