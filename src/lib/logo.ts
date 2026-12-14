/**
 * The two logos, drawn on one 64-unit grid to the same rules: a 4-unit line
 * (1px at 16px), round ends and joins, one leaf shape, and one violet dot.
 *
 * - Glaux (the owl of Athena) is the primary mark: header, favicon, app icons.
 * - The olive KT monogram is the signature: footer and share images.
 *
 * This file is the only copy of the geometry. `Logo.astro` renders it inline;
 * `scripts/generate-icons.ts` and `src/lib/og.ts` build image files from
 * `logoSvg()`. Never show the two marks side by side as one lockup.
 */

export type LogoMark = "glaux" | "monogram";

type Shape =
  | { tag: "path"; d: string }
  | { tag: "circle"; cx: number; cy: number; r: number };

interface MarkGeometry {
  /** Offset so the drawing's visual center sits in the middle of the box. */
  viewBox: string;
  /**
   * The drawing's own bounds, stroke included: inline marks crop to this so
   * the space beside them is only the layout gap, and they align with text.
   */
  crop: { x: number; y: number; w: number; h: number };
  /** Stroked in the text color. */
  lines: Shape[];
  /** Filled in the text color. */
  solids: Shape[];
  /** Filled in the accent color: the owl's eyes, the olive. */
  accent: Shape[];
}

export const STROKE = 4;

export const LOGO: Record<LogoMark, MarkGeometry> = {
  glaux: {
    viewBox: "0 2 64 64",
    crop: { x: 10, y: 10, w: 44, h: 50 },
    lines: [
      {
        tag: "path",
        d: "M12 12L22 19Q32 15.5 42 19L52 12L52 35Q52 53 32 58Q12 53 12 35Z",
      },
      { tag: "circle", cx: 23, cy: 33, r: 7.2 },
      { tag: "circle", cx: 41, cy: 33, r: 7.2 },
    ],
    solids: [{ tag: "path", d: "M29 43.5L32 49L35 43.5Z" }],
    accent: [
      { tag: "circle", cx: 23, cy: 33, r: 3 },
      { tag: "circle", cx: 41, cy: 33, r: 3 },
    ],
  },
  monogram: {
    viewBox: "3.5 0 64 64",
    crop: { x: 12, y: 7.5, w: 45.5, h: 48.5 },
    lines: [{ tag: "path", d: "M14 14V54M30 14H48M41 14V54" }],
    solids: [
      {
        tag: "path",
        d: "M15.5 35Q28.9 33.5 34 21Q20.6 22.4 15.5 35ZM15.5 37Q19.6 51 34 54Q29.9 40 15.5 37ZM47 14Q53.8 14 57 8Q50.2 8 47 14Z",
      },
    ],
    accent: [{ tag: "circle", cx: 54, cy: 16.5, r: 3 }],
  },
};

/** One shape as SVG markup with the given extra attributes. */
export function shapeMarkup(shape: Shape, attrs: string): string {
  return shape.tag === "path"
    ? `<path d="${shape.d}" ${attrs}/>`
    : `<circle cx="${shape.cx}" cy="${shape.cy}" r="${shape.r}" ${attrs}/>`;
}

/** The mark's inner markup in fixed colors (for image files). */
export function markMarkup(mark: LogoMark, fg: string, accent: string): string {
  const g = LOGO[mark];
  return [
    ...g.lines.map((s) =>
      shapeMarkup(
        s,
        `fill="none" stroke="${fg}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round"`,
      ),
    ),
    ...g.solids.map((s) =>
      shapeMarkup(
        s,
        `fill="${fg}" stroke="${fg}" stroke-width="2" stroke-linejoin="round"`,
      ),
    ),
    ...g.accent.map((s) => shapeMarkup(s, `fill="${accent}"`)),
  ].join("");
}

interface SvgOptions {
  /** Output size in px (square). */
  size: number;
  fg: string;
  accent: string;
  /** Tile color behind the mark; omit for a transparent background. */
  background?: string;
  /** Tile corner radius, in px of `size`. */
  radius?: number;
  /** Share of the box the mark fills (1 = edge to edge). */
  scale?: number;
}

/** A standalone SVG document of one mark, for favicons and share images. */
export function logoSvg(mark: LogoMark, o: SvgOptions): string {
  const scale = o.scale ?? 1;
  const round = (n: number) => Math.round(n * 100) / 100;
  const inner = round(o.size * scale);
  const offset = round((o.size - inner) / 2);
  const tile = o.background
    ? `<rect width="${o.size}" height="${o.size}" rx="${o.radius ?? 0}" fill="${o.background}"/>`
    : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${o.size}" height="${o.size}" viewBox="0 0 ${o.size} ${o.size}">` +
    tile +
    `<svg x="${offset}" y="${offset}" width="${inner}" height="${inner}" viewBox="${LOGO[mark].viewBox}">` +
    markMarkup(mark, o.fg, o.accent) +
    `</svg></svg>`
  );
}

/**
 * The browser-tab favicon: Glaux with no tile, cropped to the drawing (ear
 * tufts to chin, stroke included) so it fills the icon, and inked for the
 * browser's light or dark scheme. The .ico and app icons keep their tile:
 * they can't switch colors, and phones need an opaque square.
 */
export const FAVICON_VIEWBOX = "6.5 9.5 51 51";

export function faviconSvg(colors: {
  light: { fg: string; accent: string };
  dark: { fg: string; accent: string };
}): string {
  const g = LOGO.glaux;
  const line = `fill="none" stroke="currentColor" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round"`;
  const solid = `fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${FAVICON_VIEWBOX}">` +
    `<style>svg{color:${colors.light.fg}}.a{fill:${colors.light.accent}}` +
    `@media (prefers-color-scheme:dark){svg{color:${colors.dark.fg}}.a{fill:${colors.dark.accent}}}</style>` +
    g.lines.map((sh) => shapeMarkup(sh, line)).join("") +
    g.solids.map((sh) => shapeMarkup(sh, solid)).join("") +
    g.accent.map((sh) => shapeMarkup(sh, `class="a"`)).join("") +
    `</svg>`
  );
}
