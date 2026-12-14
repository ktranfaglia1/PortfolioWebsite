import { describe, expect, it } from "vitest";
import { LOGO, logoSvg, markMarkup, type LogoMark } from "./logo";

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
