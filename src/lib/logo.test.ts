import { describe, expect, it } from "vitest";
import {
  FAVICON_VIEWBOX,
  LOGO,
  faviconSvg,
  logoSvg,
  markMarkup,
  type LogoMark,
} from "./logo";

const marks = Object.keys(LOGO) as LogoMark[];

describe("logo geometry", () => {
  it.each(marks)("%s has lines and exactly one accent color role", (mark) => {
    const g = LOGO[mark];
    expect(g.lines.length).toBeGreaterThan(0);
    expect(g.accent.length).toBeGreaterThan(0);
    expect(g.viewBox.split(" ")).toHaveLength(4);
  });

  it("colors the lines and the accent separately", () => {
    const svg = markMarkup("glaux", "#111111", "#b49cfb");
    expect(svg).toContain('stroke="#111111"');
    // Both pupils are accent-filled.
    expect(svg.match(/fill="#b49cfb"/g)).toHaveLength(2);
  });
});

describe("logoSvg", () => {
  it("draws a tile behind the mark when given a background", () => {
    const svg = logoSvg("monogram", {
      size: 64,
      fg: "#fff",
      accent: "#b49cfb",
      background: "#15171b",
      radius: 14,
      scale: 0.8,
    });
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
    expect(svg).toContain(
      '<rect width="64" height="64" rx="14" fill="#15171b"/>',
    );
    // An 80% mark is inset by 10% on each side.
    expect(svg).toContain('x="6.4" y="6.4" width="51.2" height="51.2"');
  });

  it("leaves the background transparent by default", () => {
    const svg = logoSvg("glaux", { size: 32, fg: "#fff", accent: "#000" });
    expect(svg).not.toContain("<rect");
  });
});

describe("faviconSvg", () => {
  const svg = faviconSvg({
    light: { fg: "#1f2125", accent: "#6d3fd6" },
    dark: { fg: "#f2f3f5", accent: "#b49cfb" },
  });

  it("has no background and switches ink with the color scheme", () => {
    expect(svg).not.toContain("<rect");
    expect(svg).toContain("svg{color:#1f2125}");
    expect(svg).toContain(
      "@media (prefers-color-scheme:dark){svg{color:#f2f3f5}.a{fill:#b49cfb}}",
    );
  });

  it("crops to the owl, stroke included", () => {
    // Head spans x 12–52, y 12–58; half the 4-unit stroke sits outside it.
    const [x, y, w, h] = FAVICON_VIEWBOX.split(" ").map(Number);
    expect(w).toBe(h);
    expect(x!).toBeLessThanOrEqual(10);
    expect(y!).toBeLessThanOrEqual(10);
    expect(x! + w!).toBeGreaterThanOrEqual(54);
    expect(y! + h!).toBeGreaterThanOrEqual(60);
  });
});

describe("crop", () => {
  it.each(Object.keys(LOGO) as LogoMark[])(
    "%s crop sits inside its square grid",
    (mark) => {
      const { x, y, w, h } = LOGO[mark].crop;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + w).toBeLessThanOrEqual(64);
      expect(y + h).toBeLessThanOrEqual(64);
    },
  );
});
