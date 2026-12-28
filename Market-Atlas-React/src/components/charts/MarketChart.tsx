import { LineChart } from "lucide-react";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart as RechartsLineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { type ChartKind, type ResearchReport } from "@/lib/research-workspace";

type RevenuePoint = {
  revenue?: number | string;
  share?: number | string;
};

// Safely get chart data from MongoDB.
function getChartRows(report: ResearchReport, series: string) {
  const marketData = report.marketData ?? {};
  const marketSeries = marketData[series] ?? {};

  return Object.entries(marketSeries)
    .map(([year, point]) => {
      const metric = point ?? {};

      return {
        year: Number(year),
        revenue: Number(metric.revenue ?? 0),
        share: Number(metric.share ?? 0),
      };
    })
    .filter((row) => Number.isFinite(row.year))
    .sort((a, b) => a.year - b.year);
}

export function MarketChart({
  report,
  series = "global",
  type = "area",
  compact = false,
}: {
  report: ResearchReport;
  series?: string;
  type?: ChartKind;
  compact?: boolean;
}) {
  const marketData = report.marketData ?? {};
  const segments = report.segments ?? [];

  const data = getChartRows(report, series);

  const hasValues = data.some((row) => row.revenue > 0 || row.share > 0);

  const finalYear = report.forecastEndYear ?? 0;

  // Safely calculate segment data.
  const segmentData = segments
    .map((segment, index) => {
      const segmentSeries = marketData[`segment:${segment.id}`] ?? {};

      const yearData = (segmentSeries as Record<string, RevenuePoint | undefined>)[
        String(finalYear)
      ];

      return {
        name: segment.name || `Segment ${index + 1}`,
        value: Number(yearData?.revenue ?? 0),
      };
    })
    .filter((entry) => Number.isFinite(entry.value) && entry.value > 0);

  if (!hasValues && segmentData.length === 0) {
    return (
      <div className={`chart-empty ${compact ? "chart-empty-compact" : ""}`}>
        <div className="chart-empty-icon">
          <LineChart size={20} />
        </div>
        <span>No market data for this period</span>
      </div>
    );
  }

  const pieData =
    segmentData.length > 0
      ? segmentData
      : data
          .filter((row) => row.share > 0)
          .map((row) => ({
            name: String(row.year),
            value: row.share,
          }));

  const colors = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
  ];

  return (
    <div className={`chart-canvas ${compact ? "chart-canvas-compact" : ""}`}>
      <ResponsiveContainer width="100%" height="100%">
        {type === "pie" ||
        type === "donut" ||
        type === "market-share" ||
        type === "regional" ||
        type === "country" ? (
          <PieChart>
            <Tooltip />
            <Legend verticalAlign="bottom" height={compact ? 24 : 34} />

            <Pie
              isAnimationActive={false}
              data={pieData}
              dataKey="value"
              nameKey="name"
              innerRadius={type === "donut" ? "56%" : 0}
              outerRadius="78%"
              paddingAngle={3}
              stroke="var(--card)"
              strokeWidth={3}
            >
              {pieData.map((entry, index) => (
                <Cell key={entry.name} fill={colors[index % colors.length]} />
              ))}
            </Pie>
          </PieChart>
        ) : type === "line" ? (
          <RechartsLineChart data={data} margin={{ top: 12, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />

            <XAxis
              dataKey="year"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              width={38}
            />

            <Tooltip />
            {!compact && <Legend verticalAlign="top" height={30} />}

            <Line
              isAnimationActive={false}
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="var(--chart-1)"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "var(--chart-1)" }}
              activeDot={{ r: 5 }}
            />
          </RechartsLineChart>
        ) : type === "column" || type === "stacked-bar" || type === "comparison" ? (
          <BarChart data={data} margin={{ top: 12, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />

            <XAxis
              dataKey="year"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              width={38}
            />

            <Tooltip />
            {!compact && <Legend verticalAlign="top" height={30} />}

            <Bar
              isAnimationActive={false}
              dataKey="revenue"
              name="Revenue"
              fill="var(--chart-2)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        ) : (
          <AreaChart data={data} margin={{ top: 12, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="marketAtlasFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.28} />
                <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="var(--border)" vertical={false} />

            <XAxis
              dataKey="year"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              width={38}
            />

            <Tooltip />
            {!compact && <Legend verticalAlign="top" height={30} />}

            <Area
              isAnimationActive={false}
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="var(--chart-1)"
              strokeWidth={2.5}
              fill="url(#marketAtlasFill)"
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
