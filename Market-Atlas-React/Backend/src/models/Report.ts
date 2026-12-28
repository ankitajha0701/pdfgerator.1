
import mongoose, { Schema, Document } from "mongoose";

export interface IMarketMetric {
  revenue: string;
  share: string;
  growth: string;
  cagr: string;
}

export interface IReportSegment {
  id: string;
  name: string;
  description: string;
  categories: string[];
  children?: string[][];
}

export interface IReportRegion {
  id: string;
  name: string;
  description: string;
  countries: string[];
}

export interface IReportSection {
  id: string;
  title: string;
  body: string;
}

export interface IReportCompany {
  id: string;
  name: string;
  headquarters: string;
  website: string;
  description: string;
  products: string;
  developments: string;
  marketShare?: string;
}

export interface IReportTable {
  id: string;
  title: string;
  columns: string[];
  rows: string[][];
  headerColor: string;
  textColor: string;
  fontSize: string;
  alignment: "left" | "center" | "right";
  mergedHeader: boolean;
}

export interface IReportChart {
  title: string;
  type: string;
  series: string;
  xAxis: string;
  yAxis: string;
  legendPosition: "top" | "bottom" | "right";
}

export interface IReportStyle {
  bodyFont?: string;
  headingFont?: string;
  bodySize?: number;
  textColor?: string;
  titleColor?: string;
  bandColor?: string;
  headingColor?: string;
  tableHeader?: string;
  tableTint?: string;
  tableHeader2?: string;
  tableTint2?: string;
  chartColors?: string[];
}

export interface IResearchReport extends Document {
  title: string;
  subtitle: string;
  marketName: string;
  description: string;
  currency: string;
  unit: string;
  baseYear: number;
  marketSize: string;
  forecastMarketSize: string;
  cagr: string;
  historicalStartYear: number;
  historicalEndYear: number;
  forecastStartYear: number;
  forecastEndYear: number;
  status: "Draft" | "Ready";
  segments: IReportSegment[];
  regions: IReportRegion[];
  marketData: Record<string, Record<string, IMarketMetric>>;
  sections: IReportSection[];
  companies: IReportCompany[];
  tables: IReportTable[];
  chart: IReportChart;
  style?: IReportStyle;
  imported?: any[];
}

const MarketMetricSchema = new Schema<IMarketMetric>({
  revenue: { type: String, default: "" },
  share: { type: String, default: "" },
  growth: { type: String, default: "" },
  cagr: { type: String, default: "" },
}, { _id: false });

const ReportSegmentSchema = new Schema<IReportSegment>({
  id: { type: String, required: true },
  name: { type: String, default: "" },
  description: { type: String, default: "" },
  categories: { type: [String], default: [] },
  children: { type: [[String]], default: undefined },
}, { _id: false });

const ReportRegionSchema = new Schema<IReportRegion>({
  id: { type: String, required: true },
  name: { type: String, default: "" },
  description: { type: String, default: "" },
  countries: { type: [String], default: [] },
}, { _id: false });

const ReportSectionSchema = new Schema<IReportSection>({
  id: { type: String, required: true },
  title: { type: String, default: "" },
  body: { type: String, default: "" },
}, { _id: false });

const ReportCompanySchema = new Schema<IReportCompany>({
  id: { type: String, required: true },
  name: { type: String, default: "" },
  headquarters: { type: String, default: "" },
  website: { type: String, default: "" },
  description: { type: String, default: "" },
  products: { type: String, default: "" },
  developments: { type: String, default: "" },
  marketShare: { type: String, default: undefined },
}, { _id: false });

const ReportTableSchema = new Schema<IReportTable>({
  id: { type: String, required: true },
  title: { type: String, default: "" },
  columns: { type: [String], default: [] },
  rows: { type: [[String]], default: [] },
  headerColor: { type: String, default: "#103b59" },
  textColor: { type: String, default: "#203442" },
  fontSize: { type: String, default: "13" },
  alignment: {
    type: String,
    enum: ["left", "center", "right"],
    default: "left",
  },
  mergedHeader: { type: Boolean, default: false },
}, { _id: false });

const ReportChartSchema = new Schema<IReportChart>({
  title: { type: String, default: "" },
  type: { type: String, default: "area" },
  series: { type: String, default: "global" },
  xAxis: { type: String, default: "" },
  yAxis: { type: String, default: "" },
  legendPosition: {
    type: String,
    enum: ["top", "bottom", "right"],
    default: "bottom",
  },
}, { _id: false });

const ReportStyleSchema = new Schema<IReportStyle>({
  bodyFont: String,
  headingFont: String,
  bodySize: Number,
  textColor: String,
  titleColor: String,
  bandColor: String,
  headingColor: String,
  tableHeader: String,
  tableTint: String,
  tableHeader2: String,
  tableTint2: String,
  chartColors: [String],
}, { _id: false });

const ResearchReportSchema = new Schema<IResearchReport>({
  title: { type: String, default: "Untitled market report" },
  subtitle: { type: String, default: "" },
  marketName: { type: String, default: "" },
  description: { type: String, default: "" },
  currency: { type: String, default: "USD" },
  unit: { type: String, default: "Billion" },

  baseYear: { type: Number, default: 2024 },
  marketSize: { type: String, default: "" },
  forecastMarketSize: { type: String, default: "" },
  cagr: { type: String, default: "" },

  historicalStartYear: { type: Number, default: 2020 },
  historicalEndYear: { type: Number, default: 2024 },
  forecastStartYear: { type: Number, default: 2025 },
  forecastEndYear: { type: Number, default: 2030 },

  status: {
    type: String,
    enum: ["Draft", "Ready"],
    default: "Draft",
  },

  segments: { type: [ReportSegmentSchema], default: [] },
  regions: { type: [ReportRegionSchema], default: [] },

  marketData: {
    type: Schema.Types.Mixed,
    default: {},
  },

  sections: { type: [ReportSectionSchema], default: [] },
  companies: { type: [ReportCompanySchema], default: [] },
  tables: { type: [ReportTableSchema], default: [] },

  chart: {
    type: ReportChartSchema,
    default: () => ({}),
  },

  style: {
    type: ReportStyleSchema,
    default: undefined,
  },

  imported: {
    type: Schema.Types.Mixed,
    default: undefined,
  },
}, { timestamps: true, strict: true });

export const ResearchReportModel =
  mongoose.models.ResearchReport ||
  mongoose.model<IResearchReport>(
    "ResearchReport",
    ResearchReportSchema
  );
