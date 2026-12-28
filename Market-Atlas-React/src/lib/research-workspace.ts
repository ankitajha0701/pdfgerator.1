import type { ReportStyle } from "./report-style";

// ===============================
// MARKET METRIC
// ===============================

export type MarketMetric = {
  revenue: string;
  share: string;
  growth: string;
  cagr: string;
};

// ===============================
// REPORT SEGMENT
// ===============================

export type ReportSegment = {
  id: string;
  name: string;
  description: string;
  categories: string[];
  children?: string[][] | undefined;
};

// ===============================
// REPORT REGION
// ===============================

export type ReportRegion = {
  id: string;
  name: string;
  description: string;
  countries: string[];
};

// ===============================
// REPORT SECTION
// ===============================

export type ReportSection = {
  id: string;
  title: string;
  body: string;
};

// ===============================
// REPORT COMPANY
// ===============================

export type ReportCompany = {
  id: string;
  name: string;
  headquarters: string;
  website: string;
  description: string;
  products: string;
  developments: string;
  marketShare?: string | undefined;
};

// ===============================
// REPORT TABLE
// ===============================

export type ReportTable = {
  id: string;
  title: string;
  columns: string[];
  rows: string[][];
  headerColor: string;
  textColor: string;
  fontSize: string;
  alignment: "left" | "center" | "right";
  mergedHeader: boolean;
};

// ===============================
// REPORT CHART
// ===============================

export type ChartKind =
  | "area"
  | "line"
  | "column"
  | "stacked-bar"
  | "pie"
  | "donut"
  | "comparison"
  | "market-share"
  | "regional"
  | "country";

export type ReportChart = {
  type: ChartKind;
  title: string;
  xAxis: string;
  yAxis: string;
  series: string;
  legendPosition: "top" | "bottom" | "right";
};

// ===============================
// IMPORTED PDF CONTENT
// ===============================

export type ImportedItem =
  | { t: "ch"; n?: number | undefined; title: string; pb?: number | undefined }
  | { t: "h"; level: 2 | 3 | 4; n?: string | undefined; title: string; pb?: number | undefined }
  | { t: "p"; text: string; pb?: number | undefined }
  | {
      t: "tb";
      n?: number | undefined;
      caption: string;
      source: string;
      columns: string[];
      rows: string[][];
      raw?: string[] | undefined;
      pb?: number | undefined;
    }
  | { t: "fg"; n?: number | undefined; caption: string; source: string; pb?: number | undefined };

// ===============================
// RESEARCH REPORT
// ===============================

export type ResearchReport = {
  id: string;
  title: string;
  marketName: string;
  subtitle: string;
  baseYear: number;
  historicalStartYear: number;
  historicalEndYear: number;
  forecastStartYear: number;
  forecastEndYear: number;
  currency: string;
  unit: string;
  marketSize: string;
  forecastMarketSize: string;
  cagr: string;
  description: string;
  status: "Draft" | "Ready";
  updatedAt: string;
  segments: ReportSegment[];
  regions: ReportRegion[];
  marketData: Record<string, Record<string, MarketMetric>>;
  sections: ReportSection[];
  companies: ReportCompany[];
  tables: ReportTable[];
  chart: ReportChart;
  style?: ReportStyle | undefined;
  imported?: ImportedItem[] | undefined;
};

// ===============================
// REPORT TEMPLATE
// ===============================

export type ReportTemplate = {
  id: string;
  name: string;
  description: string;
  status: "Active" | "Inactive";
  pages: string;
  updatedAt: string;
  html: string;
  css: string;
};

// ===============================
// WORKSPACE STATE
// ===============================

export type WorkspaceState = {
  reports: ResearchReport[];
  templates: ReportTemplate[];
  selectedTemplateId: string;
};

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
  report.segments.forEach((segment) => {
    options.push({
      value: `segment-${segment.id}`,
      label: `Segment: ${segment.name}`,
    });
  });

  // Add regions and countries
  report.regions.forEach((region) => {
    options.push({
      value: `region-${region.id}`,
      label: `Region: ${region.name}`,
    });

    region.countries.forEach((country) => {
      options.push({
        value: `country-${region.id}-${country}`,
        label: `${country} (${region.name})`,
      });
    });
  });

  return options;
}

// ===============================
// YEAR FUNCTIONS
// ===============================

export function yearsBetween(startYear: number, endYear: number): number[] {
  const start = Math.trunc(startYear);
  const end = Math.trunc(endYear);

  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return [];
  }

  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

// ===============================
// ENTITY ID
// ===============================

export function createEntityId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ===============================
// EMPTY METRIC
// ===============================

export function createEmptyMetric(): MarketMetric {
  return {
    revenue: "",
    share: "",
    growth: "",
    cagr: "",
  };
}

// ===============================
// EMPTY WORKSPACE
// ===============================

export function createEmptyWorkspace(): WorkspaceState {
  return {
    reports: [],
    templates: [],
    selectedTemplateId: "",
  };
}

// ===============================
// MONGODB BACKEND API
// ===============================

const API_URL = "http://localhost:5000/api/reports";

export const reportsApi = {
  // Get all reports
  getAll: async (): Promise<ResearchReport[]> => {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch reports");
    }

    return response.json();
  },

  // Get report by ID
  getById: async (id: string): Promise<ResearchReport> => {
    const response = await fetch(`${API_URL}/${id}`);

    if (!response.ok) {
      throw new Error("Failed to fetch report");
    }

    return response.json();
  },

  // Create report
  create: async (data: ResearchReport) => {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error("Failed to create report");
    }

    return response.json();
  },

  // Update report
  update: async (id: string, data: Partial<ResearchReport>) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error("Failed to update report");
    }

    return response.json();
  },

  // Delete report
  delete: async (id: string) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete report");
    }

    return response.json();
  },
};
