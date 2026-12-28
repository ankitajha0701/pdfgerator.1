import {
  cagrOf,
  categoryValues,
  countryValues,
  formatNumber,
  formatPercent,
  globalSeries,
  regionValues,
  sharesOf,
} from "./report-data";
import {
  createEmptyMetric,
  yearsBetween,
  type ImportedItem,
  type MarketMetric,
  type ResearchReport,
} from "./research-workspace";

/* ====================================================================== *
 * Text pieces — long text is split into paragraph-sized pieces that can be
 * laid out (and edited) one at a time. Joining the pieces always gives the
 * original text back exactly.
 * ====================================================================== */
export type TextPiece = { text: string; joinBefore: string };
type Unit = { text: string; sep: string };

export const MAX_PIECE_CHARS = 1100;
const SPLIT_LEVELS = [/((?<=[.!?])\s+)/, /(\s+)/];

function explode(text: string, level: number, max: number, tail: string): Unit[] {
  if (text.length <= max || level >= SPLIT_LEVELS.length) return [{ text, sep: tail }];
  const parts = text.split(SPLIT_LEVELS[level]!);
  const units: Unit[] = [];
  for (let index = 0; index < parts.length; index += 2) {
    units.push(
      ...explode(
        parts[index] ?? "",
        level + 1,
        max,
        index + 1 < parts.length ? (parts[index + 1] ?? "") : tail,
      ),
    );
  }
  return units;
}

export function splitPieces(text: string, max: number = MAX_PIECE_CHARS): TextPiece[] {
  const parts = text.split(/(\n+)/);
  const pieces: TextPiece[] = [];
  for (let index = 0; index < parts.length; index += 2) {
    const joinBefore = index === 0 ? "" : (parts[index - 1] ?? "");
    const paragraph = parts[index] ?? "";
    if (paragraph.length <= max) {
      pieces.push({ text: paragraph, joinBefore });
      continue;
    }
    // Over-long paragraph: pack sentences into pieces of at most `max` characters.
    const units = explode(paragraph, 0, max, "");
    let buffer = "";
    let lastSep = "";
    let join = joinBefore;
    let started = false;
    for (const unit of units) {
      if (started && buffer.length + lastSep.length + unit.text.length > max) {
        pieces.push({ text: buffer, joinBefore: join });
        join = lastSep;
        buffer = unit.text;
      } else {
        buffer = started ? buffer + lastSep + unit.text : unit.text;
      }
      started = true;
      lastSep = unit.sep;
    }
    pieces.push({ text: buffer, joinBefore: join });
  }
  return pieces;
}

export function joinPieces(pieces: TextPiece[]): string {
  return pieces.map((piece) => piece.joinBefore + piece.text).join("");
}

export function replacePiece(
  text: string,
  index: number,
  next: string,
  max: number = MAX_PIECE_CHARS,
): string {
  const pieces = splitPieces(text, max);
  if (!pieces[index]) return text;
  pieces[index] = { ...pieces[index], text: next };
  return joinPieces(pieces);
}

/* ====================================================================== *
 * Edits — every editable spot in the document is described by an Edit so the
 * document can write changes straight back into the report.
 * ====================================================================== */
export type Edit =
  | { kind: "field"; key: "title" | "subtitle" }
  | { kind: "descriptionPiece"; piece: number }
  | { kind: "sectionTitle"; index: number }
  | { kind: "sectionPiece"; index: number; piece: number }
  | { kind: "tableTitle"; index: number }
  | { kind: "tableColumn"; index: number; col: number }
  | { kind: "tableCell"; index: number; row: number; col: number }
  | { kind: "segmentDescription"; index: number }
  | { kind: "segmentCategory"; index: number; cat: number }
  | { kind: "regionDescription"; index: number }
  | { kind: "regionCountry"; index: number; country: number }
  | {
      kind: "company";
      index: number;
      field: "name" | "headquarters" | "website" | "description" | "products" | "developments";
    }
  | { kind: "metric"; year: number; key: keyof MarketMetric }
  | { kind: "imported"; item: number; part: "title" | "text" | "caption" | "source" }
  | { kind: "importedColumn"; item: number; col: number }
  | { kind: "importedCell"; item: number; row: number; col: number };

function mapAt<T>(items: T[], index: number, change: (item: T) => T): T[] {
  return items.map((item, i) => (i === index ? change(item) : item));
}

export function applyEdit(report: ResearchReport, edit: Edit, value: string): ResearchReport {
  switch (edit.kind) {
    case "field":
      return { ...report, [edit.key]: value };
    case "descriptionPiece":
      return { ...report, description: replacePiece(report.description, edit.piece, value) };
    case "sectionTitle":
      return {
        ...report,
        sections: mapAt(report.sections, edit.index, (s) => ({ ...s, title: value })),
      };
    case "sectionPiece":
      return {
        ...report,
        sections: mapAt(report.sections, edit.index, (s) => ({
          ...s,
          body: replacePiece(s.body, edit.piece, value),
        })),
      };
    case "tableTitle":
      return {
        ...report,
        tables: mapAt(report.tables, edit.index, (t) => ({ ...t, title: value })),
      };
    case "tableColumn":
      return {
        ...report,
        tables: mapAt(report.tables, edit.index, (t) => ({
          ...t,
          columns: mapAt(t.columns, edit.col, () => value),
        })),
      };
    case "tableCell":
      return {
        ...report,
        tables: mapAt(report.tables, edit.index, (t) => ({
          ...t,
          rows: mapAt(t.rows, edit.row, (row) => mapAt(row, edit.col, () => value)),
        })),
      };
    case "segmentDescription":
      return {
        ...report,
        segments: mapAt(report.segments, edit.index, (s) => ({ ...s, description: value })),
      };
    case "segmentCategory":
      return {
        ...report,
        segments: mapAt(report.segments, edit.index, (s) => ({
          ...s,
          categories: mapAt(s.categories, edit.cat, () => value),
        })),
      };
    case "regionDescription":
      return {
        ...report,
        regions: mapAt(report.regions, edit.index, (r) => ({ ...r, description: value })),
      };
    case "regionCountry":
      return {
        ...report,
        regions: mapAt(report.regions, edit.index, (r) => ({
          ...r,
          countries: mapAt(r.countries, edit.country, () => value),
        })),
      };
    case "company":
      return {
        ...report,
        companies: mapAt(report.companies, edit.index, (c) => ({ ...c, [edit.field]: value })),
      };
    case "imported":
      return {
        ...report,
        imported: mapAt(
          report.imported ?? [],
          edit.item,
          (item) =>
            ({ ...item, [edit.part === "text" ? "text" : edit.part]: value }) as ImportedItem,
        ),
      };
    case "importedColumn":
      return {
        ...report,
        imported: mapAt(report.imported ?? [], edit.item, (item) =>
          item.t === "tb" ? { ...item, columns: mapAt(item.columns, edit.col, () => value) } : item,
        ),
      };
    case "importedCell":
      return {
        ...report,
        imported: mapAt(report.imported ?? [], edit.item, (item) =>
          item.t === "tb"
            ? {
                ...item,
                rows: mapAt(item.rows, edit.row, (row) => mapAt(row, edit.col, () => value)),
              }
            : item,
        ),
      };
    case "metric": {
      const global = report.marketData["global"] ?? {};
      const existing = global[String(edit.year)] ?? createEmptyMetric();
      return {
        ...report,
        marketData: {
          ...report.marketData,
          global: { ...global, [String(edit.year)]: { ...existing, [edit.key]: value } },
        },
      };
    }
  }
}

/* ====================================================================== *
 * Document structure — chapters, numbered headings, paragraphs, tables and
 * figures, in the order they appear in the report.
 * ====================================================================== */
export type TableTheme = "red" | "orange";
export type Source = string;

export type ChartSeries = { name: string; values: number[] };
export type ChartSpec =
  | { kind: "columns"; labels: string[]; series: ChartSeries[]; stacked: boolean }
  | { kind: "donuts"; charts: { title: string; labels: string[]; values: number[] }[] }
  | { kind: "diagram"; columns: 1 | 2 | 3; items: { label: string; text: string }[] };

type Break = { pageBreak?: boolean | undefined };

export type Block =
  | ({
      id: string;
      type: "chapter";
      number: string;
      title: string;
      edit?: Edit | undefined;
    } & Break)
  | ({
      id: string;
      type: "heading";
      level: 2 | 3 | 4;
      number: string;
      title: string;
      edit?: Edit | undefined;
    } & Break)
  | ({
      id: string;
      type: "para";
      text: string;
      bold?: boolean;
      tight?: boolean;
      edit?: Edit | undefined;
      placeholder?: string;
    } & Break)
  | { id: string; type: "facts"; rows: { label: string; value: string; edit?: Edit | undefined }[] }
  | ({
      id: string;
      type: "table";
      n: number;
      caption: string;
      captionEdit?: Edit | undefined;
      theme: TableTheme;
      columns: string[];
      columnEdits: (Edit | undefined)[];
      rows: string[][];
      cellEdits: (Edit | undefined)[][];
      source: Source;
      /** Relative column widths (defaults to a wider first column). */
      widths?: number[] | undefined;
    } & Break)
  | ({
      id: string;
      type: "chart";
      n: number;
      caption: string;
      source: Source;
      spec?: ChartSpec | undefined;
    } & Break)
  | { id: string; type: "overview"; n: number; caption: string; source: Source };

/** No built-in source wording: a "Source:" line is only shown when the user supplies one. */
export const DEFAULT_SOURCE = "";
export const WIDE_SOURCE = "";

const SMALL_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "by",
  "for",
  "in",
  "of",
  "on",
  "or",
  "the",
  "to",
  "vs",
]);

export function titleCase(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .map((word, index) =>
      index > 0 && SMALL_WORDS.has(word.toLowerCase())
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");
}

export function unitLabel(report: ResearchReport): string {
  return [report.currency, report.unit].filter(Boolean).join(" ");
}

export function reportRange(report: ResearchReport): string {
  return `${report.historicalStartYear}-${report.forecastEndYear}`;
}

export function reportName(report: ResearchReport): string {
  return report.title.trim() || "Untitled Market Report";
}

export function bannerTitle(report: ResearchReport): string {
  return `${reportName(report)} Research Report, ${reportRange(report)}`;
}

type SectionKind = "summary" | "overview" | "drivers" | "method" | "conclusion" | "other";

function sectionKind(title: string): SectionKind {
  if (/summary/i.test(title)) return "summary";
  if (/overview/i.test(title)) return "overview";
  if (/driver|opportunit|restrain|challenge/i.test(title)) return "drivers";
  if (/method|research scope|approach/i.test(title)) return "method";
  if (/conclusion/i.test(title)) return "conclusion";
  return "other";
}

type Scope = { label: string; regionIndex: number | null };

function importedChartSpec(caption: string): ChartSpec {
  const range = /\b((?:19|20)\d\d)\s*-\s*((?:19|20)\d\d)\b/.exec(caption);
  let labels = ["Category 1", "Category 2", "Category 3", "Category 4"];
  if (range) {
    const years = yearsBetween(Number(range[1]), Number(range[2]));
    if (years.length >= 2 && years.length <= 12) labels = years.map(String);
  }
  return {
    kind: "columns",
    labels,
    series: [{ name: "Value", values: labels.map(() => 0) }],
    stacked: false,
  };
}

/** Builds the document from content imported from a PDF — each original page starts on a new page. */
function buildImportedBlocks(report: ResearchReport): Block[] {
  const blocks: Block[] = [];
  let ch = 0;
  (report.imported ?? []).forEach((item, index) => {
    const id = `imp-${index}`;
    const brk = item.pb ? { pageBreak: true as const } : {};
    switch (item.t) {
      case "ch":
        ch += 1;
        blocks.push({
          id,
          type: "chapter",
          number: String(item.n ?? ch),
          title: item.title,
          edit: { kind: "imported", item: index, part: "title" },
          ...brk,
        });
        break;
      case "h":
        blocks.push({
          id,
          type: "heading",
          level: item.level,
          number: item.n ?? "",
          title: item.title,
          edit: { kind: "imported", item: index, part: "title" },
          ...brk,
        });
        break;
      case "p":
        blocks.push({
          id,
          type: "para",
          text: item.text,
          edit: { kind: "imported", item: index, part: "text" },
          placeholder: "Text",
          ...brk,
        });
        break;
      case "tb": {
        const plain = item.columns.length === 0;
        const columns = plain ? ["Details"] : item.columns.map((c) => c || "Item");
        const rows = plain ? (item.raw ?? []).map((line) => [line]) : item.rows;
        const widths = columns.length === 3 && columns[0] === "Sr. No." ? [1, 3, 9] : undefined;
        blocks.push({
          id,
          type: "table",
          n: blocks.filter((b) => b.type === "table").length + 1,
          caption: item.caption,
          captionEdit: { kind: "imported", item: index, part: "caption" },
          theme: "red",
          columns,
          columnEdits: plain
            ? []
            : columns.map((_, col) => ({ kind: "importedColumn", item: index, col }) as Edit),
          rows,
          cellEdits: plain
            ? []
            : rows.map((row, r) =>
                row.map((_, col) => ({ kind: "importedCell", item: index, row: r, col }) as Edit),
              ),
          source: item.source,
          widths,
          ...brk,
        });
        break;
      }
      case "fg":
        blocks.push({
          id,
          type: "chart",
          n: blocks.filter((b) => b.type === "chart").length + 1,
          caption: item.caption,
          source: item.source,
          spec: importedChartSpec(item.caption),
          ...brk,
        });
        break;
    }
  });
  return blocks;
}

export function buildBlocks(report: ResearchReport): Block[] {
  if (report.imported && report.imported.length > 0) return buildImportedBlocks(report);
  const blocks: Block[] = [];
  const name = reportName(report);
  const base = name.replace(/\s+market$/i, "");
  const core = name.replace(/^global\s+/i, "");
  const coreBase = core.replace(/\s+market$/i, "");
  const units = unitLabel(report);
  const hist = `${report.historicalStartYear}-${report.historicalEndYear}`;
  const fore = `${report.forecastStartYear}-${report.forecastEndYear}`;
  const histYears = yearsBetween(report.historicalStartYear, report.historicalEndYear);
  const foreYears = yearsBetween(report.forecastStartYear, report.forecastEndYear);
  const allYears = yearsBetween(report.historicalStartYear, report.forecastEndYear);
  const global = globalSeries(report);
  const regionNames = report.regions.map(
    (region, index) => region.name.trim() || `Region ${index + 1}`,
  );
  const segmentLabels = report.segments.map((segment, index) => {
    const label = segment.name.trim() || `Segment ${index + 1}`;
    return /^by\b/i.test(label) ? titleCase(label.replace(/^by\s+/i, "")) : titleCase(label);
  });

  let chapterNo = 0;
  let n2 = 0;
  let n3 = 0;
  let n4 = 0;
  let tableNo = 0;
  let figureNo = 0;

  const brk = (pageBreak?: boolean) => (pageBreak ? { pageBreak: true as const } : {});

  const chapter = (id: string, title: string, edit?: Edit | undefined) => {
    chapterNo += 1;
    n2 = 0;
    n3 = 0;
    n4 = 0;
    blocks.push({ id, type: "chapter", number: String(chapterNo), title, edit });
  };
  const heading = (
    id: string,
    level: 2 | 3 | 4,
    title: string,
    edit?: Edit | undefined,
    pageBreak?: boolean,
  ) => {
    let number: string;
    if (level === 2) {
      n2 += 1;
      n3 = 0;
      n4 = 0;
      number = `${chapterNo}.${n2}.`;
    } else if (level === 3) {
      n3 += 1;
      n4 = 0;
      number = `${chapterNo}.${n2}.${n3}`;
    } else {
      n4 += 1;
      number = `${chapterNo}.${n2}.${n3}.${n4}`;
    }
    blocks.push({ id, type: "heading", level, number, title, edit, ...brk(pageBreak) });
  };
  const paragraphs = (
    idPrefix: string,
    value: string,
    editFor: (piece: number) => Edit,
    placeholder: string,
  ) => {
    const pieces = splitPieces(value);
    pieces.forEach((piece, index) => {
      if (!piece.text.trim() && pieces.length > 1) return;
      // A paragraph that was split to fit on a page flows straight into its next piece.
      const next = pieces[index + 1];
      blocks.push({
        id: `${idPrefix}-${index}`,
        type: "para",
        text: piece.text,
        tight: !!next && !next.joinBefore.includes("\n"),
        edit: editFor(index),
        placeholder,
      });
    });
  };
  const note = (id: string, value: string, bold = false) =>
    blocks.push({ id, type: "para", text: value, bold });
  const figure = (
    id: string,
    caption: string,
    spec: ChartSpec,
    pageBreak?: boolean,
    source: Source = WIDE_SOURCE,
  ) => {
    figureNo += 1;
    blocks.push({ id, type: "chart", n: figureNo, caption, source, spec, ...brk(pageBreak) });
  };
  const table = (
    id: string,
    caption: string,
    columns: string[],
    rows: string[][],
    options: {
      theme?: TableTheme;
      pageBreak?: boolean;
      source?: Source;
      widths?: number[];
      cellEdits?: (Edit | undefined)[][];
    } = {},
  ) => {
    tableNo += 1;
    blocks.push({
      id,
      type: "table",
      n: tableNo,
      caption,
      theme: options.theme ?? "red",
      columns,
      columnEdits: [],
      rows,
      cellEdits: options.cellEdits ?? [],
      source: options.source ?? WIDE_SOURCE,
      widths: options.widths,
      ...brk(options.pageBreak),
    });
  };

  /* ---- numbers ---- */
  type Item = { label: string; values: Record<number, number> };
  const collect = (labels: string[], valuesFor: (year: number) => number[]): Item[] => {
    const perYear = new Map(allYears.map((year) => [year, valuesFor(year)] as const));
    return labels.map((label, index) => ({
      label,
      values: Object.fromEntries(allYears.map((year) => [year, perYear.get(year)?.[index] ?? 0])),
    }));
  };
  const totalOf = (items: Item[], year: number) =>
    items.reduce((sum, item) => sum + (item.values[year] ?? 0), 0);
  const cagrFor = (values: Record<number, number>) =>
    cagrOf(
      values[report.baseYear] ?? 0,
      values[report.forecastEndYear] ?? 0,
      report.forecastEndYear - report.baseYear,
    );

  const valueRows = (items: Item[], years: number[], withCagr: boolean): string[][] => {
    const rows = items.map((item) => [
      item.label,
      ...years.map((year) => formatNumber(item.values[year] ?? 0)),
      ...(withCagr ? [formatPercent(cagrFor(item.values))] : []),
    ]);
    if (items.length > 1) {
      const totals = Object.fromEntries(allYears.map((year) => [year, totalOf(items, year)]));
      rows.push([
        "Total",
        ...years.map((year) => formatNumber(totals[year] ?? 0)),
        ...(withCagr ? [formatPercent(cagrFor(totals))] : []),
      ]);
    }
    return rows;
  };
  const shareRows = (items: Item[], years: number[]): string[][] => {
    const shares = new Map(
      years.map((year) => [year, sharesOf(items.map((item) => item.values[year] ?? 0))] as const),
    );
    const rows = items.map((item, index) => [
      item.label,
      ...years.map((year) => formatPercent(shares.get(year)?.[index] ?? 0)),
    ]);
    rows.push(["Total", ...years.map((year) => (items.length ? "100.00%" : "0.00%"))]);
    return rows;
  };
  const yearHeader = (first: string, years: number[], withCagr: boolean) => [
    first,
    ...years.map(String),
    ...(withCagr ? ["CAGR %"] : []),
  ];
  const columnsSpec = (items: Item[], years: number[]): ChartSpec => ({
    kind: "columns",
    labels: years.map(String),
    series: items.map((item) => ({
      name: item.label,
      values: years.map((year) => item.values[year] ?? 0),
    })),
    stacked: items.length > 1,
  });
  const donutSpec = (items: Item[], years: number[]): ChartSpec => ({
    kind: "donuts",
    charts: years.map((year) => ({
      title: String(year),
      labels: items.map((item) => item.label),
      values: items.map((item) => item.values[year] ?? 0),
    })),
  });

  /** One "value table + chart" page for a period. */
  const periodPage = (
    id: string,
    scope: string,
    firstCol: string,
    items: Item[],
    period: "hist" | "fore",
    pageBreak: boolean,
    orange = true,
  ) => {
    const years = period === "hist" ? histYears : foreYears;
    const range = period === "hist" ? hist : fore;
    table(
      `${id}-t`,
      `${scope}, (${units}) (${range})`,
      yearHeader(firstCol, years, period === "fore"),
      valueRows(items, years, period === "fore"),
      { theme: orange ? "orange" : "red", pageBreak },
    );
    figure(
      `${id}-f`,
      `${scope}, (${range}), (${units})${firstCol === "Market" ? "" : `, by ${firstCol}`}`,
      columnsSpec(items, years),
    );
  };
  const sharePage = (
    id: string,
    scope: string,
    firstCol: string,
    items: Item[],
    period: "hist" | "fore",
  ) => {
    const years = period === "hist" ? histYears : foreYears;
    const range = period === "hist" ? hist : fore;
    const pick = period === "hist" ? report.historicalEndYear : report.forecastEndYear;
    table(
      `${id}-t`,
      `${scope} share by ${firstCol.toLowerCase()}, (%) (${range})`,
      yearHeader(firstCol, years, false),
      shareRows(items, years),
      { pageBreak: true },
    );
    figure(
      `${id}-f`,
      `${scope} share, (${pick}), by ${firstCol.toLowerCase()}`,
      donutSpec(items, [pick]),
    );
  };

  /* ---- sections supplied by the user, by purpose ---- */
  const sectionsOf = (kind: SectionKind) =>
    report.sections
      .map((section, index) => ({ section, index }))
      .filter(({ section }) => sectionKind(section.title) === kind);
  const userParagraphs = (kind: SectionKind) =>
    sectionsOf(kind).forEach(({ section, index }) => {
      if (section.body.trim())
        paragraphs(
          `sec-${index}`,
          section.body,
          (piece) => ({ kind: "sectionPiece", index, piece }),
          "Write this section…",
        );
    });

  const regionItems = (labelFor: (index: number) => string = (i) => regionNames[i] ?? ""): Item[] =>
    collect(
      regionNames.map((_, i) => labelFor(i)),
      (year) => regionValues(report, year),
    );
  const countryItems = (regionIndex: number): Item[] => {
    const region = report.regions[regionIndex];
    return region
      ? collect(
          region.countries.map((country) => country.trim() || "Country"),
          (year) => countryValues(report, regionIndex, year),
        )
      : [];
  };
  const categoryItems = (segmentIndex: number, regionIndex: number | null): Item[] => {
    const segment = report.segments[segmentIndex];
    return segment
      ? collect(
          segment.categories.map((category) => category.trim() || "Category"),
          (year) => categoryValues(report, segmentIndex, regionIndex, year),
        )
      : [];
  };
  const globalItem: Item[] = [
    {
      label: "Global Market",
      values: Object.fromEntries(allYears.map((year) => [year, global[year] ?? 0])),
    },
  ];

  /* ---- 1. Overview ---------------------------------------------------- */
  chapter("ch-overview", `${name}–Report Overview`);
  if (report.marketSize.trim() && report.forecastMarketSize.trim()) {
    figureNo += 1;
    blocks.push({
      id: "ov-figure",
      type: "overview",
      n: figureNo,
      caption: "Market overview",
      source: WIDE_SOURCE,
    });
  }
  if (report.description.trim())
    paragraphs(
      "ov-desc",
      report.description,
      (piece) => ({ kind: "descriptionPiece", piece }),
      "Describe the report",
    );
  userParagraphs("overview");

  if (report.segments.length > 0) {
    heading("ov-segment-h", 2, "Market Segment Analysis", undefined, true);
    table(
      "ov-segment-t",
      "Market segment",
      ["Segment", "Categories"],
      [
        ...report.segments.map((segment, index) => [
          segment.name.trim() || `Segment ${index + 1}`,
          segment.categories.filter((c) => c.trim()).join("\n"),
        ]),
        ...(report.regions.length ? [["By Region", regionNames.join("\n")]] : []),
      ],
      { widths: [1, 2] },
    );
  }
  if (report.regions.length) {
    const items = regionItems();
    figure(
      "ov-region-f",
      "Regional share",
      donutSpec(items, [report.baseYear, report.forecastEndYear]),
    );
  }

  report.segments.forEach((segment, index) => {
    const label = segmentLabels[index] ?? "";
    heading(`seg-${index}`, 2, `Market Analysis by ${label} (${units})`, undefined, true);
    if (segment.description.trim())
      blocks.push({
        id: `seg-${index}-d`,
        type: "para",
        text: segment.description,
        edit: { kind: "segmentDescription", index },
        placeholder: "Describe this segment",
      });
    const items = categoryItems(index, null);
    if (items.length) {
      heading(
        `seg-${index}-share`,
        3,
        `${name} Share by ${label} (${report.baseYear}-${report.forecastEndYear})`,
      );
      const edge = [report.baseYear, report.forecastEndYear];
      const totals = Object.fromEntries(allYears.map((year) => [year, totalOf(items, year)]));
      table(
        `seg-${index}-t`,
        `${name} growth rate by ${label} (${units}) (${report.baseYear}-${report.forecastEndYear})`,
        [`By ${label}`, ...edge.map(String), `CAGR (${report.baseYear}-${report.forecastEndYear})`],
        [
          ...items.map((item) => [
            item.label,
            ...edge.map((year) => formatNumber(item.values[year] ?? 0)),
            formatPercent(cagrFor(item.values)),
          ]),
          [
            "Total",
            ...edge.map((year) => formatNumber(totals[year] ?? 0)),
            formatPercent(cagrFor(totals)),
          ],
        ],
        { source: DEFAULT_SOURCE },
      );
    }
    segment.categories.forEach((category, cat) => {
      if (!category.trim()) return;
      heading(`seg-${index}-c${cat}`, 3, category, { kind: "segmentCategory", index, cat });
      (segment.children?.[cat] ?? []).forEach((child, childIndex) => {
        if (child.trim()) heading(`seg-${index}-c${cat}-${childIndex}`, 4, child);
      });
    });
    if (items.length)
      figure(
        `seg-${index}-f`,
        `${name} share by ${label} in ${report.baseYear} & ${report.forecastEndYear}`,
        donutSpec(items, [report.baseYear, report.forecastEndYear]),
        true,
        DEFAULT_SOURCE,
      );
  });

  /* ---- Drivers & opportunities: only what the user wrote -------------------- */
  if (sectionsOf("drivers").some(({ section }) => section.body.trim())) {
    chapter("ch-droc", "Drivers and Opportunities");
    userParagraphs("drivers");
  }

  /* ---- 5. Companies analysis -------------------------------------------- */
  if (report.companies.length > 0) {
    chapter("ch-companies", "Companies Analysis");
    heading("co-players", 2, `Players Covered: Ranking by ${coreBase} Revenue`);
    table(
      "co-table",
      `Company’s rank by ${coreBase.toLowerCase()} revenue`,
      ["Company", "Company’s rank by revenue", "Headquarters"],
      report.companies.map((c, index) => [c.name, String(index + 1), c.headquarters || "—"]),
      {
        cellEdits: report.companies.map((_, index) => [
          { kind: "company", index, field: "name" } as Edit,
          undefined,
          { kind: "company", index, field: "headquarters" } as Edit,
        ]),
      },
    );
    const shares = report.companies.map((c) => Number.parseFloat(c.marketShare ?? ""));
    if (shares.every((value) => Number.isFinite(value) && value >= 0)) {
      const total = shares.reduce((a, b) => a + b, 0);
      const labels = [...report.companies.map((c) => c.name), ...(total < 100 ? ["Others"] : [])];
      const values = [...shares, ...(total < 100 ? [100 - total] : [])];
      heading("co-share-h", 2, "Top Companies Market Share (%)");
      figure("co-share-f", "Top companies market share (%)", {
        kind: "donuts",
        charts: [{ title: String(report.baseYear), labels, values }],
      });
    }
  }

  /* ---- Executive summary: the user's numbers and their own summary text ----------- */
  const hasMarketNumbers = !!(
    report.marketSize.trim() ||
    report.forecastMarketSize.trim() ||
    Object.keys(report.marketData["global"] ?? {}).length > 0
  );
  const hasSummaryText = sectionsOf("summary").some(({ section }) => section.body.trim());
  if (hasMarketNumbers || hasSummaryText) {
    chapter("ch-summary", "Executive Summary");
    if (hasMarketNumbers) {
      const summaryYears = [report.baseYear, report.forecastEndYear];
      const summaryItems: Item[] = [
        { label: `${name} (${units})`, values: global },
        ...regionItems().map((item) => ({ ...item, label: `${item.label} (${units})` })),
      ];
      table(
        "sum-t",
        `${name}, ${report.baseYear} – ${report.forecastEndYear}`,
        ["Market", ...summaryYears.map(String), "CAGR %"],
        summaryItems.map((item) => [
          item.label,
          ...summaryYears.map((year) => formatNumber(item.values[year] ?? 0)),
          formatPercent(cagrFor(item.values)),
        ]),
      );
    }
    userParagraphs("summary");
  }

  /* ---- 7. Forecast ------------------------------------------------------- */
  const range = reportRange(report);
  if (hasMarketNumbers) {
    chapter("ch-forecast", `${base} Market Forecast, ${range}, (${units})`);
    if (report.regions.length) {
      heading("fc-regions", 2, `${name} Revenue and Market Share by Regions`);
      figure("fc-regional-f", "Regional analysis", columnsSpec(regionItems(), allYears));
      const countryTotals: Item[] = report.regions.flatMap((_, regionIndex) =>
        countryItems(regionIndex),
      );
      const top = [...countryTotals]
        .sort((a, b) => (b.values[report.baseYear] ?? 0) - (a.values[report.baseYear] ?? 0))
        .slice(0, 8);
      figure("fc-country-f", "Country analysis", {
        kind: "columns",
        labels: top.map((item) => item.label),
        series: [
          {
            name: `${report.baseYear}`,
            values: top.map((item) => item.values[report.baseYear] ?? 0),
          },
          {
            name: `${report.forecastEndYear}`,
            values: top.map((item) => item.values[report.forecastEndYear] ?? 0),
          },
        ],
        stacked: false,
      });
    }
    if (Object.keys(report.marketData["global"] ?? {}).length > 0) {
      heading("fc-outlook", 2, `${base} Market Revenue Outlook`, undefined, true);
      figureNo += 1;
      blocks.push({
        id: "fc-chart",
        type: "chart",
        n: figureNo,
        caption: report.chart.title || `${base} market revenue`,
        source: WIDE_SOURCE,
      });
    }
    const years = allYears.filter(
      (year) => report.marketData["global"]?.[String(year)] !== undefined,
    );
    if (years.length > 0) {
      heading("fc-year", 2, `${base} Market by Year (${range})`, undefined, true);
      tableNo += 1;
      blocks.push({
        id: "fc-table",
        type: "table",
        n: tableNo,
        caption: `${base} market by year, ${units} (${range})`,
        theme: "orange",
        columns: ["Year", `Revenue (${units})`, "Share (%)", "Growth (%)", "CAGR (%)"],
        columnEdits: [],
        rows: years.map((year) => {
          const metric = report.marketData["global"]?.[String(year)] ?? createEmptyMetric();
          return [String(year), metric.revenue, metric.share, metric.growth, metric.cagr];
        }),
        cellEdits: years.map((year) => [
          undefined,
          ...(["revenue", "share", "growth", "cagr"] as const).map((key): Edit => ({
            kind: "metric",
            year,
            key,
          })),
        ]),
        source: WIDE_SOURCE,
      });
    }
    periodPage("fc-global-h", `${name}`, "Market", globalItem, "hist", true);
    periodPage("fc-global-f", `${name}`, "Market", globalItem, "fore", true);
    if (report.regions.length) {
      const items = regionItems();
      heading("fc-region-h", 2, `${name} and Market Share by Region (${hist})`, undefined, true);
      periodPage("fc-reg-hv", `${name} by region`, "Region", items, "hist", false);
      sharePage("fc-reg-hs", name, "Region", items, "hist");
      heading("fc-region-f", 2, `${name} and Market Share by Region (${fore})`, undefined, true);
      periodPage("fc-reg-fv", `${name} by region`, "Region", items, "fore", false);
      sharePage("fc-reg-fs", name, "Region", items, "fore");
      heading("fc-each-h", 2, `${base} Market by Region (${range})`, undefined, true);
      report.regions.forEach((_, index) => {
        const label = regionNames[index] ?? "";
        const item = [regionItems()[index]]
          .filter((entry): entry is Item => !!entry)
          .map((entry) => ({ ...entry, label: `${label} Market` }));
        heading(`fc-each-${index}`, 3, label, undefined, index > 0);
        periodPage(`fc-each-${index}-h`, `${label} ${core}`, "Market", item, "hist", false);
        periodPage(`fc-each-${index}-f`, `${label} ${core}`, "Market", item, "fore", true);
      });
    }
  }

  /* ---- Regions: country analysis ----------------------------------------- */
  report.regions.forEach((region, ri) => {
    const label = regionNames[ri] ?? "";
    const countries = countryItems(ri);
    chapter(`ch-reg-${ri}`, `${label} ${core} Analysis by Countries, (${units})`);
    heading(`reg-${ri}`, 2, `${label} ${coreBase} Revenue and Market Share by Countries`);
    if (region.description.trim())
      blocks.push({
        id: `reg-${ri}-d`,
        type: "para",
        text: region.description,
        edit: { kind: "regionDescription", index: ri },
        placeholder: "Describe this region",
      });
    if (countries.length) {
      heading(
        `reg-${ri}-hv`,
        2,
        `${label} ${core} and Market Share by Country (${hist})`,
        undefined,
        true,
      );
      periodPage(
        `reg-${ri}-hv`,
        `${label} ${core} by country`,
        "Country",
        countries,
        "hist",
        false,
        false,
      );
      sharePage(`reg-${ri}-hs`, `${label} ${core}`, "Country", countries, "hist");
      heading(
        `reg-${ri}-fv`,
        2,
        `${label} ${core} and Market Share by Country (${fore})`,
        undefined,
        true,
      );
      periodPage(
        `reg-${ri}-fv`,
        `${label} ${core} by country`,
        "Country",
        countries,
        "fore",
        false,
        false,
      );
      sharePage(`reg-${ri}-fs`, `${label} ${core}`, "Country", countries, "fore");
    }
    region.countries.forEach((country, ci) => {
      if (!country.trim()) return;
      const item = countries[ci];
      if (!item) return;
      const entry = [{ ...item, label: `${country} Market` }];
      heading(
        `reg-${ri}-c${ci}`,
        3,
        country,
        { kind: "regionCountry", index: ri, country: ci },
        true,
      );
      periodPage(`reg-${ri}-c${ci}-h`, `${country} ${core}`, "Market", entry, "hist", false);
      periodPage(`reg-${ri}-c${ci}-f`, `${country} ${core}`, "Market", entry, "fore", true);
    });
  });

  /* ---- Segments: global and by region -------------------------------------- */
  const scopes: Scope[] = [
    { label: name, regionIndex: null },
    ...report.regions.map((_, index): Scope => ({
      label: `${regionNames[index] ?? ""} ${core}`,
      regionIndex: index,
    })),
  ];
  scopes.forEach((scope, si) => {
    report.segments.forEach((segment, segIndex) => {
      const items = categoryItems(segIndex, scope.regionIndex);
      if (!items.length) return;
      const label = segmentLabels[segIndex] ?? "";
      const key = `sg-${si}-${segIndex}`;
      chapter(`ch-${key}`, `${scope.label} Segment by ${label}, (${units})`);
      heading(`${key}-h`, 2, `${scope.label} and Market Share by ${label} (${hist})`);
      table(
        `${key}-ht`,
        `${scope.label} by ${label.toLowerCase()}, ${units} (${hist})`,
        yearHeader(label, histYears, false),
        valueRows(items, histYears, false),
        { theme: "orange" },
      );
      heading(
        `${key}-fh`,
        2,
        `${scope.label} and Market Share by ${label} (${fore})`,
        undefined,
        true,
      );
      table(
        `${key}-ft`,
        `${scope.label} by ${label.toLowerCase()}, ${units} (${fore})`,
        yearHeader(label, foreYears, true),
        valueRows(items, foreYears, true),
        { theme: "orange" },
      );
    });
  });

  /* ---- Data tables supplied by the user --------------------------------------- */
  if (report.tables.length > 0) {
    chapter("ch-tables", `${base} Market Data Tables`);
    report.tables.forEach((entry, index) => {
      tableNo += 1;
      blocks.push({
        id: `tbl-${index}`,
        type: "table",
        n: tableNo,
        caption: entry.title || `Table ${index + 1}`,
        captionEdit: { kind: "tableTitle", index },
        theme: "red",
        columns: entry.columns,
        columnEdits: entry.columns.map((_, col): Edit => ({ kind: "tableColumn", index, col })),
        rows: entry.rows,
        cellEdits: entry.rows.map((row, r) =>
          row.map((_, col): Edit => ({ kind: "tableCell", index, row: r, col })),
        ),
        source: DEFAULT_SOURCE,
      });
    });
  }

  /* ---- Company profiles ----------------------------------------------------------- */
  if (report.companies.length > 0) {
    chapter("ch-profiles", "Company Profiles");
    report.companies.forEach((company, index) => {
      heading(
        `co-${index}`,
        2,
        company.name || `Company ${index + 1}`,
        { kind: "company", index, field: "name" },
        index > 0,
      );
      heading(`co-${index}-details`, 3, "Company Details");
      const details: {
        item: string;
        value: string;
        field: "name" | "website" | "headquarters" | "description";
      }[] = [
        { item: "Company Name", value: company.name, field: "name" },
        ...(company.website.trim()
          ? [{ item: "Website", value: company.website, field: "website" as const }]
          : []),
        ...(company.headquarters.trim()
          ? [{ item: "Headquarters", value: company.headquarters, field: "headquarters" as const }]
          : []),
        ...(company.description.trim()
          ? [
              {
                item: "Company Overview",
                value: company.description,
                field: "description" as const,
              },
            ]
          : []),
      ];
      table(
        `co-${index}-t`,
        `${company.name || `Company ${index + 1}`} — company details`,
        ["Sr. No.", "Item", "Description"],
        details.map((row, i) => [String(i + 1), row.item, row.value]),
        {
          widths: [0.7, 1.4, 4],
          cellEdits: details.map((row) => [
            undefined,
            undefined,
            { kind: "company", index, field: row.field } as Edit,
          ]),
          source: "",
        },
      );
      if (company.products.trim()) {
        heading(`co-${index}-products`, 3, "Product Summary");
        blocks.push({
          id: `co-${index}-p`,
          type: "para",
          text: company.products,
          edit: { kind: "company", index, field: "products" },
          placeholder: "List the main products",
        });
      }
      if (company.developments.trim()) {
        heading(
          `co-${index}-dev`,
          3,
          "Recent Developments (Mergers, Acquisition, Launch & others)",
        );
        blocks.push({
          id: `co-${index}-dv`,
          type: "para",
          text: company.developments,
          edit: { kind: "company", index, field: "developments" },
          placeholder: "Describe recent developments",
        });
      }
    });
  }

  /* ---- Your own extra sections ---------------------------------------------------- */
  sectionsOf("other").forEach(({ section, index }) => {
    chapter(`ch-sec-${index}`, section.title || `Section ${index + 1}`, {
      kind: "sectionTitle",
      index,
    });
    paragraphs(
      `sec-${index}`,
      section.body,
      (piece) => ({ kind: "sectionPiece", index, piece }),
      "Write this section…",
    );
  });

  /* ---- Conclusion, references, methodology: only what the user wrote ---------------- */
  if (sectionsOf("conclusion").some(({ section }) => section.body.trim())) {
    chapter("ch-conclusion", "Conclusion");
    userParagraphs("conclusion");
  }

  const sites = report.companies.map((company) => company.website.trim()).filter(Boolean);
  if (sites.length > 0) {
    chapter("ch-references", "Reference Link");
    sites.forEach((site, index) => note(`ref-${index}`, site));
  }

  if (sectionsOf("method").some(({ section }) => section.body.trim())) {
    chapter("ch-appendix", "Appendix");
    heading("ap-method", 2, "Methodology");
    userParagraphs("method");
  }

  return blocks;
}

/* ---- Table of contents -------------------------------------------------- */
export type TocEntry = { id: string; level: 0 | 1 | 2 | 3 | 4; number: string; title: string };

export function buildToc(blocks: Block[]): TocEntry[] {
  const entries: TocEntry[] = [];
  for (const block of blocks) {
    if (block.type === "chapter")
      entries.push({ id: block.id, level: 1, number: `${block.number}.`, title: block.title });
    else if (block.type === "heading")
      entries.push({ id: block.id, level: block.level, number: block.number, title: block.title });
  }
  return entries;
}

/** "List of tables" and "list of figures": every captioned table and figure, in order. */
export function buildLists(blocks: Block[]): { tables: TocEntry[]; figures: TocEntry[] } {
  const tables: TocEntry[] = [];
  const figures: TocEntry[] = [];
  for (const block of blocks) {
    if (block.type === "table")
      tables.push({ id: block.id, level: 0, number: `TABLE ${block.n}.`, title: block.caption });
    else if (block.type === "chart" || block.type === "overview")
      figures.push({ id: block.id, level: 0, number: `FIGURE ${block.n}.`, title: block.caption });
  }
  return { tables, figures };
}

/* ====================================================================== *
 * Pagination — blocks flow onto pages using their measured heights.
 * Chapters start a new page, headings stay with the content that follows
 * them, and tables continue across pages with their header row repeated.
 * ====================================================================== */
export type LayoutItem = { id: string; breakBefore?: boolean; keepWithNext?: boolean };
export type Measure = {
  height: number;
  /** Tables only: space above the header row, header height, each row's height, and space below the last row. */
  table?: { lead: number; head: number; rows: number[]; tail: number };
};
export type Fragment = {
  id: string;
  rowStart?: number;
  rowEnd?: number;
  firstFragment?: boolean;
  lastFragment?: boolean;
};

export function layoutItem(block: Block): LayoutItem {
  return {
    id: block.id,
    breakBefore:
      block.type === "chapter" ||
      (block.type !== "facts" && block.type !== "overview" && block.pageBreak === true),
    keepWithNext: block.type === "chapter" || block.type === "heading",
  };
}

export function paginate(
  items: LayoutItem[],
  measures: Record<string, Measure | undefined>,
  pageHeight: number,
): Fragment[][] {
  const pages: Fragment[][] = [[]];
  let used = 0;
  const current = (): Fragment[] => pages[pages.length - 1]!;
  const newPage = () => {
    if (current().length > 0) pages.push([]);
    used = 0;
  };

  const minNeed = (index: number): number => {
    const item = items[index];
    const measure = item ? measures[item.id] : undefined;
    if (!item || !measure) return 0;
    const own = measure.table
      ? measure.table.lead +
        measure.table.head +
        (measure.table.rows[0] ?? 0) +
        (measure.table.rows.length <= 1 ? measure.table.tail : 0)
      : measure.height;
    // A following item that starts a new page anyway does not need to share this one.
    return own + (item.keepWithNext && !items[index + 1]?.breakBefore ? minNeed(index + 1) : 0);
  };

  items.forEach((item, index) => {
    const measure = measures[item.id];
    if (!measure) return;
    if (item.breakBefore) newPage();
    if (current().length > 0 && used + minNeed(index) > pageHeight) newPage();

    if (!measure.table) {
      if (current().length > 0 && used + measure.height > pageHeight) newPage();
      current().push({ id: item.id });
      used += measure.height;
      return;
    }

    const table = measure.table;
    let row = 0;
    let first = true;
    for (;;) {
      const lead = first ? table.lead : 0;
      const available = pageHeight - used - lead - table.head;
      let count = 0;
      let sum = 0;
      while (row + count < table.rows.length && sum + table.rows[row + count]! <= available) {
        sum += table.rows[row + count]!;
        count += 1;
      }
      if (
        row + count >= table.rows.length &&
        sum + table.tail > available &&
        table.rows.length > 0
      ) {
        // The closing line does not fit under the last row: carry that row to the next page.
        if (count > 1) {
          count -= 1;
          sum -= table.rows[row + count]!;
        } else {
          count = 0;
          sum = 0;
        }
      }
      if (count === 0 && table.rows.length > 0) {
        if (current().length > 0) {
          newPage();
          continue;
        }
        count = 1; // nothing fits even on an empty page: place one row so we always make progress
        sum = table.rows[row]!;
      }
      const last = row + count >= table.rows.length;
      current().push({
        id: item.id,
        rowStart: row,
        rowEnd: row + count,
        firstFragment: first,
        lastFragment: last,
      });
      used += lead + table.head + sum + (last ? table.tail : 0);
      row += count;
      first = false;
      if (last) break;
      newPage();
    }
  });

  return pages.filter((page) => page.length > 0);
}
