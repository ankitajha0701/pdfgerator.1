/* ====================================================================== *
 * Fonts and colours the user can change for the generated PDF.
 * Only values from this file's lists / valid hex colours ever reach CSS.
 * ====================================================================== */

import type { CSSProperties } from "react";

/* ---------------------------------------------------------------------- *
 * Types
 * ---------------------------------------------------------------------- */

export type FontOption = {
  key: string;
  label: string;
  /** CSS font-family stack. Empty string = use the report default. */
  stack: string;
  /** Google Fonts family name (URL-encoded), if it must be loaded. */
  google?: string;
};

export type ReportStyle = {
  bodyFont?: string | undefined;
  headingFont?: string | undefined;
  /** Body text size in pt. */
  bodySize?: number | undefined;
  textColor?: string | undefined;
  titleColor?: string | undefined;
  bandColor?: string | undefined;
  headingColor?: string | undefined;
  tableHeader?: string | undefined;
  tableTint?: string | undefined;
  tableHeader2?: string | undefined;
  tableTint2?: string | undefined;
  chartColors?: string[] | undefined;
};

/**
 * CSSProperties extended to support custom CSS variables.
 */
export type ReportStyleVars = CSSProperties & {
  [key: `--${string}`]: string | undefined;
};

/* ---------------------------------------------------------------------- *
 * Fonts
 * ---------------------------------------------------------------------- */

export const FONT_OPTIONS: FontOption[] = [
  { key: "default", label: "Franklin Gothic (report default)", stack: "" },
  {
    key: "arial",
    label: "Arial",
    stack: 'Arial, "Liberation Sans", Helvetica, sans-serif',
  },
  {
    key: "calibri",
    label: "Calibri",
    stack: 'Calibri, Carlito, "Segoe UI", Arial, sans-serif',
  },
  {
    key: "segoe",
    label: "Segoe UI",
    stack: '"Segoe UI", "Open Sans", Arial, sans-serif',
  },
  {
    key: "verdana",
    label: "Verdana",
    stack: 'Verdana, "DejaVu Sans", Geneva, sans-serif',
  },
  {
    key: "tahoma",
    label: "Tahoma",
    stack: 'Tahoma, "DejaVu Sans", Geneva, sans-serif',
  },
  {
    key: "trebuchet",
    label: "Trebuchet MS",
    stack: '"Trebuchet MS", "Fira Sans", Arial, sans-serif',
  },
  {
    key: "georgia",
    label: "Georgia",
    stack: 'Georgia, "Gelasio", "Times New Roman", serif',
  },
  {
    key: "times",
    label: "Times New Roman",
    stack: '"Times New Roman", "Liberation Serif", Times, serif',
  },
  {
    key: "cambria",
    label: "Cambria",
    stack: "Cambria, Caladea, Georgia, serif",
  },
  {
    key: "garamond",
    label: "Garamond",
    stack: 'Garamond, "EB Garamond", "Times New Roman", serif',
    google: "EB+Garamond",
  },
  {
    key: "courier",
    label: "Courier New",
    stack: '"Courier New", "Liberation Mono", monospace',
  },
  {
    key: "inter",
    label: "Inter",
    stack: 'Inter, "Segoe UI", Arial, sans-serif',
    google: "Inter",
  },
  {
    key: "roboto",
    label: "Roboto",
    stack: 'Roboto, "Segoe UI", Arial, sans-serif',
    google: "Roboto",
  },
  {
    key: "opensans",
    label: "Open Sans",
    stack: '"Open Sans", "Segoe UI", Arial, sans-serif',
    google: "Open+Sans",
  },
  {
    key: "lato",
    label: "Lato",
    stack: 'Lato, "Segoe UI", Arial, sans-serif',
    google: "Lato",
  },
  {
    key: "montserrat",
    label: "Montserrat",
    stack: 'Montserrat, "Segoe UI", Arial, sans-serif',
    google: "Montserrat",
  },
  {
    key: "poppins",
    label: "Poppins",
    stack: 'Poppins, "Segoe UI", Arial, sans-serif',
    google: "Poppins",
  },
  {
    key: "merriweather",
    label: "Merriweather",
    stack: "Merriweather, Georgia, serif",
    google: "Merriweather",
  },
  {
    key: "playfair",
    label: "Playfair Display",
    stack: '"Playfair Display", Georgia, serif',
    google: "Playfair+Display",
  },
];

export const SIZE_OPTIONS = [9, 10, 10.5, 11, 11.5, 12, 13];

/* ---------------------------------------------------------------------- *
 * Defaults & presets
 * ---------------------------------------------------------------------- */

/** What the report looks like when nothing has been changed. */
export const STYLE_DEFAULTS = {
  bodySize: 11,
  textColor: "#000000",
  titleColor: "#1f497d",
  bandColor: "#daeef3",
  headingColor: "#365f91",
  tableHeader: "#c0504d",
  tableTint: "#f2dbdb",
  tableHeader2: "#f79646",
  tableTint2: "#fde9d9",
  chartColors: ["#4f81bd", "#c0504d", "#9bbb59", "#8064a2", "#4bacc6", "#f79646"] as [
    string,
    string,
    string,
    string,
    string,
    string,
  ],
} as const;

export const STYLE_PRESETS: { name: string; style: ReportStyle }[] = [
  {
    name: "Report default",
    style: {},
  },
  {
    name: "Ocean",
    style: {
      titleColor: "#0b4f6c",
      bandColor: "#d6eef7",
      headingColor: "#176b87",
      tableHeader: "#176b87",
      tableTint: "#dcedf3",
      tableHeader2: "#2a9d8f",
      tableTint2: "#dcf1ee",
      chartColors: ["#176b87", "#2a9d8f", "#64ccc5", "#e9c46a", "#f4a261", "#e76f51"],
    },
  },
  {
    name: "Forest",
    style: {
      titleColor: "#1b4332",
      bandColor: "#e1f0e3",
      headingColor: "#2d6a4f",
      tableHeader: "#2d6a4f",
      tableTint: "#e0eee5",
      tableHeader2: "#b08968",
      tableTint2: "#f3e9de",
      chartColors: ["#2d6a4f", "#74c69d", "#b08968", "#d4a373", "#40916c", "#95d5b2"],
    },
  },
  {
    name: "Slate",
    style: {
      titleColor: "#1f2937",
      bandColor: "#e5e7eb",
      headingColor: "#374151",
      tableHeader: "#374151",
      tableTint: "#e5e7eb",
      tableHeader2: "#6b7280",
      tableTint2: "#f0f1f3",
      chartColors: ["#374151", "#6b7280", "#9ca3af", "#2563eb", "#10b981", "#f59e0b"],
    },
  },
  {
    name: "Burgundy",
    style: {
      titleColor: "#6d1a36",
      bandColor: "#f7e3e8",
      headingColor: "#8c2f4b",
      tableHeader: "#8c2f4b",
      tableTint: "#f5dfe5",
      tableHeader2: "#c9a227",
      tableTint2: "#f8f0d5",
      chartColors: ["#8c2f4b", "#c9a227", "#4f6d7a", "#d1495b", "#6d597a", "#2a9d8f"],
    },
  },
];

/* ---------------------------------------------------------------------- *
 * Helpers
 * ---------------------------------------------------------------------- */

const HEX = /^#[0-9a-f]{6}$/i;

export const isHex = (value: unknown): value is string =>
  typeof value === "string" && HEX.test(value);

export function fontStack(key: string | undefined): string {
  return FONT_OPTIONS.find((option) => option.key === key)?.stack ?? "";
}

/**
 * Chart colours in use: the user's choices on top of the defaults.
 * Always returns exactly 6 valid hex colors.
 */
export function chartPalette(style: ReportStyle | undefined): string[] {
  const own = style?.chartColors ?? [];
  const base = STYLE_DEFAULTS.chartColors;

  return base.map((fallback, index) => (isHex(own[index]) ? own[index] : fallback));
}

/**
 * CSS custom properties for the document.
 * Only changed values are set, so stylesheet defaults keep applying.
 * Supports CSS custom properties and React CSSProperties.
 */
export function styleVars(style: ReportStyle | undefined): ReportStyleVars {
  const vars: Record<string, string> = {};

  if (!style) {
    return vars as ReportStyleVars;
  }

  const body = fontStack(style.bodyFont);
  const heading = fontStack(style.headingFont);

  if (body) {
    vars["--u-font"] = body;
  }

  if (heading) {
    vars["--u-cond"] = heading;
    vars["--u-demi"] = heading;
    vars["--u-demi-weight"] = "700";
  }

  if (typeof style.bodySize === "number" && style.bodySize >= 8 && style.bodySize <= 14) {
    vars["--u-size"] = `${style.bodySize}pt`;
    vars["--u-lh"] = `${Math.round(style.bodySize * 1.727 * 10) / 10}pt`;
  }

  const colors: [keyof ReportStyle, string[]][] = [
    ["textColor", ["--u-text"]],
    ["titleColor", ["--u-navy", "--u-cap"]],
    ["bandColor", ["--u-band"]],
    ["headingColor", ["--u-h2", "--u-h3", "--u-toc2"]],
    ["tableHeader", ["--u-hdr1"]],
    ["tableTint", ["--u-tint1"]],
    ["tableHeader2", ["--u-hdr2"]],
    ["tableTint2", ["--u-tint2"]],
  ];

  for (const [key, names] of colors) {
    const value = style[key];

    if (isHex(value)) {
      for (const name of names) {
        vars[name] = value;
      }
    }
  }

  // Chart colors: expose the first 5 as --u-c1 .. --u-c5 only when set.
  const palette = chartPalette(style);

  palette.slice(0, 5).forEach((color, index) => {
    if (style.chartColors && isHex(style.chartColors[index])) {
      vars[`--u-c${index + 1}`] = color;
    }
  });

  return vars as ReportStyleVars;
}

/**
 * Google Fonts families used by the chosen fonts,
 * so the preview and PDF can show them.
 */
export function googleFontsFor(style: ReportStyle | undefined): string[] {
  return [style?.bodyFont, style?.headingFont]
    .map((key) => FONT_OPTIONS.find((option) => option.key === key)?.google)
    .filter((family): family is string => !!family);
}
