import { describe, expect, it } from "vitest";
import { chartPalette, styleVars } from "@/lib/report-style";

describe("report style", () => {
  it("sets nothing for the default style", () => {
    expect(styleVars(undefined)).toEqual({});
    expect(styleVars({})).toEqual({});
  });

  it("maps fonts, size and colours to CSS variables", () => {
    const vars = styleVars({
      bodyFont: "arial",
      headingFont: "georgia",
      bodySize: 12,
      titleColor: "#112233",
      chartColors: ["#111111"],
    });
    expect(vars["--u-font"]).toContain("Arial");
    expect(vars["--u-cond"]).toContain("Georgia");
    expect(vars["--u-size"]).toBe("12pt");
    expect(vars["--u-navy"]).toBe("#112233");
    expect(vars["--u-c1"]).toBe("#111111");
  });

  it("ignores anything that is not a known font or a plain hex colour", () => {
    const vars = styleVars({
      bodyFont: "x; background:url(//evil)",
      titleColor: "red; } body { display:none",
      bodySize: 999,
    });
    expect(vars).toEqual({});
    expect(chartPalette({ chartColors: ["javascript:1"] })[0]).toBe("#4f81bd");
  });
});
