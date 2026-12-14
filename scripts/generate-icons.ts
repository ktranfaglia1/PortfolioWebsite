/**
 * Generates the icon set in public/ from the Glaux mark (src/lib/logo.ts):
 * favicon.svg (transparent, follows the browser's light/dark scheme),
 * favicon.ico (32px PNG inside an ICO container),
 * apple-touch-icon.png (180px), icon-192.png and icon-512.png (Android and
 * the web manifest; maskable, so the mark sits inside the 80% safe zone), and
 * site.webmanifest. Run with `pnpm icons` after changing the mark.
 *
 * Colors mirror the dark tokens in src/styles/global.css (keep in sync).
 */
import { writeFile } from "node:fs/promises";
import sharp from "sharp";
import { faviconSvg, logoSvg } from "../src/lib/logo.ts";
import { site } from "../src/site.config.ts";

const tile = "#15171b";
const fg = "#f2f3f5";
const accent = "#b49cfb";
const canvas = "#0b0c0f";

/** Wrap one PNG in an ICO container (PNG-in-ICO is supported everywhere). */
function pngToIco(png: Buffer, size: number): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // image count
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0);
  entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt16LE(1, 4); // color planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(header.length + entry.length, 12);
  return Buffer.concat([header, entry, png]);
}

const glaux = (size: number, radius: number, scale: number) =>
  logoSvg("glaux", { size, fg, accent, background: tile, radius, scale });
const png = (svg: string, size: number) =>
  sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();

// Browser tabs: no tile, the owl filling the icon, inked for the browser's
// light or dark scheme (light tokens: fg and accent from global.css).
await writeFile(
  "public/favicon.svg",
  faviconSvg({
    light: { fg: "#1f2125", accent: "#6d3fd6" },
    dark: { fg, accent },
  }),
);
// The .ico can't switch colors, so it keeps the tile (readable on any tab).
await writeFile(
  "public/favicon.ico",
  pngToIco(await png(glaux(64, 14, 0.84), 32), 32),
);

// iOS masks its own rounded corners, so the touch icon is a full square.
await writeFile(
  "public/apple-touch-icon.png",
  await png(glaux(180, 0, 0.68), 180),
);

// Android crops maskable icons to a circle or squircle: keep the owl in the
// middle 60% so the ear tufts survive any mask.
for (const size of [192, 512]) {
  await writeFile(
    `public/icon-${size}.png`,
    await png(glaux(size, 0, 0.6), size),
  );
}

const manifest = {
  name: site.name,
  short_name: site.name.split(" ")[0],
  start_url: "/",
  display: "standalone",
  background_color: canvas,
  theme_color: canvas,
  icons: [
    {
      src: "/icon-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any maskable",
    },
    {
      src: "/icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any maskable",
    },
  ],
};
await writeFile(
  "public/site.webmanifest",
  `${JSON.stringify(manifest, null, 2)}\n`,
);

console.log(
  "Wrote public/favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, site.webmanifest",
);
