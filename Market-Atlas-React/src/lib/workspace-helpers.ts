import {
  createEmptyWorkspace,
  type ReportTemplate,
  type ResearchReport,
  type WorkspaceState,
} from "@/lib/research-workspace";

// ===============================
// CREATE BLANK REPORT
// ===============================

export function createBlankReport(): ResearchReport {
  const now = new Date().toISOString();

  return {
    id: "",

    title: "Untitled market report",
    marketName: "",
    subtitle: "",
    description: "",
    status: "Draft",

    currency: "USD",
    unit: "Billion",

    historicalStartYear: 2024,
    historicalEndYear: 2025,
    forecastStartYear: 2026,
    forecastEndYear: 2032,
    baseYear: 2025,

    marketSize: "",
    forecastMarketSize: "",
    cagr: "",

    segments: [],
    regions: [],
    sections: [],
    companies: [],
    tables: [],

    chart: {
      type: "line",
      title: "Market Growth",
      xAxis: "Year",
      yAxis: "Market Size",
      series: "global",
      legendPosition: "bottom",
    },

    marketData: {
      global: {},
    },

    style: {
      fontFamily: "Arial",
      primaryColor: "#17364b",
      accentColor: "#157c94",
    },

    updatedAt: now,
  } as ResearchReport;
}

// ===============================
// MARKET DATA SERIES OPTIONS
// ===============================

export type SeriesOption = {
  value: string;
  label: string;
};

export function getSeriesOptions(report: ResearchReport): SeriesOption[] {
  const options: SeriesOption[] = [
    {
      value: "global",
      label: "Global Market",
    },
  ];

  // Add segments
  report.segments?.forEach((segment) => {
    options.push({
      value: `segment-${segment.id}`,
      label: `Segment: ${segment.name}`,
    });
  });

  // Add regions and countries
  report.regions?.forEach((region) => {
    options.push({
      value: `region-${region.id}`,
      label: `Region: ${region.name}`,
    });

    region.countries?.forEach((country) => {
      options.push({
        value: `country-${region.id}-${country}`,
        label: `${country} (${region.name})`,
      });
    });
  });

  return options;
}

// ===============================
// MOVE / REORDER ITEMS
// ===============================

export function moveItem<T>(items: T[], fromIndex: number, direction: -1 | 1): T[] {
  const toIndex = fromIndex + direction;

  if (fromIndex < 0 || fromIndex >= items.length || toIndex < 0 || toIndex >= items.length) {
    return items;
  }

  const updatedItems = [...items];

  const movedItem = updatedItems[fromIndex]!;
  updatedItems.splice(fromIndex, 1);

  updatedItems.splice(toIndex, 0, movedItem);

  return updatedItems;
}

// ===============================
// SLUGIFY
// ===============================

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "report"
  );
}

// ===============================
// PRINT REPORT
// ===============================

export function printReport(title: string): void {
  const originalTitle = document.title;

  document.title = slugify(title);

  try {
    window.print();
  } finally {
    document.title = originalTitle;
  }
}

// ===============================
// DOWNLOAD JSON
// ===============================

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

// ===============================
// WORKSPACE HELPERS
// ===============================

export { createEmptyWorkspace };

export type { ReportTemplate, ResearchReport, WorkspaceState };

// ===============================
// FORMAT SHORT DATE
// ===============================

export function shortDate(value: string): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
