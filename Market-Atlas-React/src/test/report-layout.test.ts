import { describe, expect, it } from "vitest";

import {
  applyEdit,
  buildBlocks,
  buildToc,
  joinPieces,
  layoutItem,
  paginate,
  replacePiece,
  splitPieces,
  type Measure,
} from "@/lib/report-layout";
import { createEmptyWorkspace, type ResearchReport } from "@/lib/research-workspace";

const blank: ResearchReport = {
  id: "r",
  title: "Global Test Market",
  marketName: "",
  subtitle: "",
  baseYear: 2025,
  historicalStartYear: 2020,
  historicalEndYear: 2025,
  forecastStartYear: 2026,
  forecastEndYear: 2031,
  currency: "USD",
  unit: "Million",
  marketSize: "",
  forecastMarketSize: "",
  cagr: "",
  description: "",
  status: "Draft",
  updatedAt: "",
  segments: [],
  regions: [],
  marketData: { global: {} },
  sections: [],
  companies: [],
  tables: [],
  chart: { type: "area", title: "", xAxis: "", yAxis: "", series: "global", legendPosition: "top" },
};
const starter: ResearchReport = {
  ...blank,
  marketSize: "10",
  forecastMarketSize: "20",
  cagr: "5",
  description: "My own description.",
  segments: [{ id: "s", name: "By Type", description: "", categories: ["A", "B"] }],
  regions: [{ id: "g", name: "Asia", description: "", countries: ["India"] }],
  sections: [{ id: "x", title: "My notes", body: "Only my words." }],
  companies: [
    {
      id: "c",
      name: "Acme",
      headquarters: "Paris",
      website: "https://acme.test",
      description: "",
      products: "",
      developments: "",
    },
  ],
};
const report = {
  ...starter,
  tables: [
    {
      id: "t",
      title: "T",
      columns: ["A"],
      rows: [["x"]],
      headerColor: "#000",
      textColor: "#000",
      fontSize: "12",
      alignment: "left" as const,
      mergedHeader: false,
    },
  ],
};

describe("splitPieces", () => {
  it("is lossless", () => {
    const samples = [
      "",
      "short",
      "\n\nlead and trail\n",
      "One. Two! Three?\n\nNext\nline.",
      "word ".repeat(900),
      `${"A sentence. ".repeat(300)}\n\n${"x".repeat(4000)}`,
    ];
    for (const sample of samples)
      for (const max of [30, 200, 1100]) expect(joinPieces(splitPieces(sample, max))).toBe(sample);
  });
  it("replaces one piece in place", () => {
    const text = "First.\n\nSecond.\n\nThird.";
    expect(replacePiece(text, 1, "Changed.")).toBe("First.\n\nChanged.\n\nThird.");
  });
});

describe("only the user's words", () => {
  const allText = (r: ResearchReport) =>
    buildBlocks(r)
      .map((b) =>
        b.type === "para"
          ? b.text
          : b.type === "table"
            ? [b.source, b.caption, ...b.rows.flat()].join(" ")
            : b.type === "chart"
              ? b.source
              : "",
      )
      .join(" ");
  it("starts completely empty", () => {
    expect(createEmptyWorkspace()).toEqual({ reports: [], templates: [], selectedTemplateId: "" });
  });
  it("adds no built-in paragraphs or source lines", () => {
    const blocks = buildBlocks(starter);
    const paras = blocks.flatMap((b) => (b.type === "para" ? [b.text] : []));
    expect(paras).toEqual(["My own description.", "Only my words.", "https://acme.test"]);
    expect(allText(starter)).not.toMatch(
      /Source:|Primary Research|Regulatory|SWOT|PESTEL|COVID|Disclaimer/i,
    );
  });
  it("produces no chapters at all for an empty report", () => {
    expect(
      buildBlocks(blank)
        .filter((b) => b.type === "chapter")
        .map((b) => (b.type === "chapter" ? b.title : "")),
    ).toEqual(["Global Test Market–Report Overview"]);
  });
});

describe("buildBlocks", () => {
  const blocks = buildBlocks(report);
  it("numbers chapters and headings", () => {
    const chapters = blocks.filter((b) => b.type === "chapter");
    expect(chapters.map((b) => (b.type === "chapter" ? b.number : ""))).toEqual(
      chapters.map((_, i) => String(i + 1)),
    );
    const h2 = blocks.find((b) => b.type === "heading" && b.level === 2);
    expect(h2 && h2.type === "heading" ? h2.number : "").toBe("1.1.");
  });
  it("has unique ids and a contents entry for each heading", () => {
    expect(new Set(blocks.map((b) => b.id)).size).toBe(blocks.length);
    expect(buildToc(blocks).length).toBe(
      blocks.filter((b) => b.type === "chapter" || b.type === "heading").length,
    );
  });
  it("writes edits back into the report", () => {
    expect(applyEdit(report, { kind: "field", key: "title" }, "New").title).toBe("New");
    expect(
      applyEdit(report, { kind: "tableCell", index: 0, row: 0, col: 0 }, "Z").tables[0]!
        .rows[0]![0],
    ).toBe("Z");
    expect(
      applyEdit(report, { kind: "metric", year: 2030, key: "revenue" }, "9").marketData["global"]![
        "2030"
      ]!.revenue,
    ).toBe("9");
  });
});

describe("paginate", () => {
  const H = 600;
  const items = [
    { id: "c1", breakBefore: true, keepWithNext: true },
    { id: "h", keepWithNext: true },
    { id: "p1" },
    { id: "p2" },
    { id: "c2", breakBefore: true, keepWithNext: true },
    { id: "p3" },
    { id: "t" },
  ];
  const measures: Record<string, Measure> = {
    c1: { height: 40 },
    h: { height: 30 },
    p1: { height: 300 },
    p2: { height: 280 },
    c2: { height: 40 },
    p3: { height: 100 },
    t: {
      height: 900,
      table: { lead: 40, head: 30, rows: Array.from({ length: 10 }, () => 80), tail: 20 },
    },
  };
  const pages = paginate(items, measures, H);

  it("starts every chapter on a new page", () => {
    expect(pages[0]![0]!.id).toBe("c1");
    expect(pages.find((p) => p[0]!.id === "c2")).toBeTruthy();
  });
  it("never overfills a page", () => {
    for (const page of pages) {
      let used = 0;
      for (const f of page) {
        const m = measures[f.id]!;
        used += m.table
          ? (f.firstFragment ? m.table.lead : 0) +
            m.table.head +
            m.table.rows.slice(f.rowStart, f.rowEnd).reduce((a, b) => a + b, 0) +
            (f.lastFragment ? m.table.tail : 0)
          : m.height;
      }
      expect(used).toBeLessThanOrEqual(H);
    }
  });
  it("splits a long table over pages without losing rows", () => {
    const frags = pages.flat().filter((f) => f.id === "t");
    expect(frags.length).toBeGreaterThan(1);
    expect(frags.reduce((sum, f) => sum + (f.rowEnd! - f.rowStart!), 0)).toBe(10);
    expect(frags.at(-1)!.lastFragment).toBe(true);
  });
  it("keeps a heading with the content after it", () => {
    const tight = paginate(
      [{ id: "a" }, { id: "h", keepWithNext: true }, { id: "b" }],
      { a: { height: 520 }, h: { height: 40 }, b: { height: 100 } },
      H,
    );
    expect(tight.map((p) => p.map((f) => f.id))).toEqual([["a"], ["h", "b"]]);
  });
  it("lays out the real report without losing blocks", () => {
    const blocks = buildBlocks(report);
    const real: Record<string, Measure> = Object.fromEntries(
      blocks.map((b) => [
        b.id,
        b.type === "table"
          ? { height: 100, table: { lead: 30, head: 30, rows: b.rows.map(() => 36), tail: 20 } }
          : { height: 60 },
      ]),
    );
    const laid = paginate(blocks.map(layoutItem), real, 500);
    const placed = new Set(laid.flat().map((f) => f.id));
    expect(blocks.every((b) => placed.has(b.id))).toBe(true);
  });
});

describe("imported PDF content", () => {
  const imported: ResearchReport = {
    ...blank,
    imported: [
      { t: "ch", n: 1, title: "ONE", pb: 1 },
      { t: "p", text: "Para" },
      { t: "tb", caption: "CAP", source: "", columns: ["A"], rows: [["x"]] },
    ],
  };
  it("still builds a report from imported items and edits them", () => {
    expect(buildBlocks(imported).map((b) => b.type)).toEqual(["chapter", "para", "table"]);
    const next = applyEdit(imported, { kind: "imported", item: 1, part: "text" }, "Changed");
    expect((next.imported![1] as { text: string }).text).toBe("Changed");
  });
});
