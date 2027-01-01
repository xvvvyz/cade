// Draws the pictures this project is shown by on other sites: a profile's
// picture, its banner and a link's preview. Each is a page of HTML held to one
// size, so it can use the project's own fonts, colors and drawings.
//
// Every project that has one keeps the same copy of this file, so their
// pictures come out in the same sizes and their marks at the same weight.

import { mkdir, readFile } from "node:fs/promises";
import { dirname } from "node:path";
import { chromium } from "playwright";

/** The size a picture is laid out in, drawn at twice that for sharp screens
 * unless `scale` says otherwise. */
export type Size = { height: number; scale?: number; width: number };

export const AVATAR: Size = { height: 500, width: 500 };

export const LINKEDIN_BANNER: Size = { height: 256, width: 1512 };

/** Every network wants a preview at exactly this size. Some crop it to the
 * square in its middle, so all that matters in one stays inside that. */
export const PREVIEW: Size = { height: 630, scale: 1, width: 1200 };

/** How much of an avatar its mark takes. A round mark takes more than a
 * square one to look the same size. A square one gets a second avatar for
 * circles, where its corners come as near the edge as a round one does. */
export const MARK = { inCircle: 0.477, round: 0.675, square: 0.6 };

/** An avatar's mark, an SVG with no size of its own, in the middle of it and
 * `share` of its width. */
export const inAvatar = (mark: string, share: number) =>
  `<div style="inset:0;margin:auto;height:fit-content;width:${share * 100}%">${mark}</div>`;

/** What is at the top of `body` is laid over the whole picture, each placed by
 * its own `left` and `top`. */
type Picture = { body: string; path: string; size: Size };

/** A font's file as CSS, as a page with no address can't load one. */
export const fontFace = async (family: string, path: string) =>
  `@font-face{font-family:'${family}';font-weight:100 900;src:url(data:font/woff2;base64,${await readFile(path, "base64")})}`;

export const drawPictures = async (pictures: Picture[], css: string) => {
  const browser = await chromium.launch();

  try {
    for (const { body, path, size } of pictures) {
      const page = await browser.newPage({
        deviceScaleFactor: size.scale ?? 2,
        viewport: size,
      });

      await page.setContent(
        `<!doctype html><style>*{box-sizing:border-box;margin:0}body{-webkit-font-smoothing:antialiased;height:100vh;overflow:hidden}body>*{position:absolute}svg{display:block}${css}</style>${body}`,
      );

      await page.evaluate(() => document.fonts.ready);
      await mkdir(dirname(path), { recursive: true });

      await page.screenshot(
        path.endsWith(".jpg") ? { path, quality: 92, type: "jpeg" } : { path },
      );

      await page.close();
      console.log(`Wrote ${path}`);
    }
  } finally {
    await browser.close();
  }
};
