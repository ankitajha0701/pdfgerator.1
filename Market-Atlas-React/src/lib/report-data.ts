import { createEmptyMetric, yearsBetween, type ResearchReport } from "./research-workspace";

/* ====================================================================== *
 * Market numbers for the report tables and figures.
 *
 * The global series comes from the report's own market data. Regions,
 * countries and segment categories are split from their parent so that
 * every table adds up exactly. Anything entered by hand for a region or a
 * country (marketData["region:<id>"], marketData["country:<id>:<name>"])
 * replaces the modelled value.
 * ====================================================================== */

type Profile = { base: number; drift: number };

const REGION_PROFILES: [RegExp, Profile][] = [
  [/north america/i, { base: 0.36, drift: -0.006 }],
  [/europe/i, { base: 0.27, drift: -0.008 }],
  [/asia/i, { base: 0.23, drift: 0.014 }],
  [/latin|south america/i, { base: 0.06, drift: 0.006 }],
  [/middle east|africa|mea/i, { base: 0.08, drift: 0.004 }],
];

const COUNTRY_PROFILES: Record<string, Profile> = {
  "united states": { base: 8.2, drift: -0.004 },
  canada: { base: 1.1, drift: 0 },
  mexico: { base: 0.7, drift: 0.006 },
  "united kingdom": { base: 2.2, drift: -0.004 },
  germany: { base: 2.9, drift: -0.003 },
  france: { base: 1.9, drift: -0.002 },
  spain: { base: 1.2, drift: 0.002 },
  italy: { base: 1.5, drift: 0 },
  china: { base: 3.4, drift: 0.02 },
  india: { base: 2.1, drift: 0.03 },
  japan: { base: 2.6, drift: -0.002 },
  australia: { base: 0.9, drift: 0.004 },
  "south korea": { base: 1.1, drift: 0.006 },
  brazil: { base: 2.2, drift: 0.006 },
  argentina: { base: 0.6, drift: 0.002 },
  "saudi arabia": { base: 1.7, drift: 0.012 },
  "south africa": { base: 1.0, drift: 0.006 },
  "united arab emirates": { base: 1.2, drift: 0.01 },
};

function numberOf(value: string | undefined): number | null {
  if (value === undefined) return null;
  const parsed = Number.parseFloat(value.replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

/** Splits `total` by `weights` into 2-decimal values that add up to the rounded total exactly. */
export function distribute(total: number, weights: number[]): number[] {
  if (weights.length === 0) return [];
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const target = Math.round(total * 100);
  const exact = weights.map((w) => (w / sum) * target);
  const floors = exact.map((x) => Math.floor(x));
  let left = target - floors.reduce((a, b) => a + b, 0);
  const order = exact
    .map((x, i) => ({ i, rest: x - Math.floor(x) }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    floors[i] = (floors[i] ?? 0) + 1;
    left -= 1;
  }
  return floors.map((x) => x / 100);
}

function weightsAt(profiles: Profile[], year: number, baseYear: number): number[] {
  return profiles.map((p) => Math.max(0.0001, p.base * (1 + p.drift * (year - baseYear))));
}

/** Revenue of the whole market for each year of the report. */
export function globalSeries(report: ResearchReport): Record<number, number> {
  const years = yearsBetween(report.historicalStartYear, report.forecastEndYear);
  const stored = report.marketData["global"] ?? {};
  const out: Record<number, number> = {};
  const missing: number[] = [];
  for (const year of years) {
    const value = numberOf(stored[String(year)]?.revenue);
    if (value === null) missing.push(year);
    else out[year] = value;
  }
  if (missing.length === 0) return out;

  // Fill gaps from the headline numbers so the document always has a complete series.
  const base = numberOf(report.marketSize) ?? 100;
  const end = numberOf(report.forecastMarketSize);
  const span = Math.max(1, report.forecastEndYear - report.baseYear);
  const forwardRate =
    end !== null && base > 0 && end > 0
      ? (end / base) ** (1 / span) - 1
      : (numberOf(report.cagr) ?? 6) / 100;
  const backRate = (numberOf(report.cagr) ?? forwardRate * 100) / 100;
  for (const year of missing) {
    const steps = year - report.baseYear;
    out[year] =
      Math.round(base * (steps >= 0 ? (1 + forwardRate) ** steps : (1 + backRate) ** steps) * 100) /
      100;
  }
  return out;
}

export function globalValue(report: ResearchReport, year: number): number {
  return globalSeries(report)[year] ?? 0;
}

function regionProfile(name: string, index: number, count: number): Profile {
  for (const [pattern, profile] of REGION_PROFILES) if (pattern.test(name)) return profile;
  return { base: 1 / Math.max(count, 1), drift: 0 };
}

function countryProfile(name: string): Profile {
  const key = name.trim().toLowerCase();
  const known = COUNTRY_PROFILES[key];
  if (known) return known;
  return { base: /^rest of/.test(key) ? 1.4 : 1, drift: 0 };
}

function overrideValue(report: ResearchReport, key: string, year: number): number | null {
  return numberOf(report.marketData[key]?.[String(year)]?.revenue);
}

/** Revenue of every region in `year`; adds up to the global market unless a region was entered by hand. */
export function regionValues(report: ResearchReport, year: number): number[] {
  const profiles = report.regions.map((region, index) =>
    regionProfile(region.name, index, report.regions.length),
  );
  const split = distribute(globalValue(report, year), weightsAt(profiles, year, report.baseYear));
  return report.regions.map(
    (region, index) => overrideValue(report, `region:${region.id}`, year) ?? split[index] ?? 0,
  );
}

export function countryValues(report: ResearchReport, regionIndex: number, year: number): number[] {
  const region = report.regions[regionIndex];
  if (!region) return [];
  const total = regionValues(report, year)[regionIndex] ?? 0;
  const split = distribute(
    total,
    weightsAt(region.countries.map(countryProfile), year, report.baseYear),
  );
  return region.countries.map(
    (country, index) =>
      overrideValue(report, `country:${region.id}:${country}`, year) ?? split[index] ?? 0,
  );
}

/** Revenue of each category of a segment, for the whole market (`regionIndex` null) or for one region. */
export function categoryValues(
  report: ResearchReport,
  segmentIndex: number,
  regionIndex: number | null,
  year: number,
): number[] {
  const segment = report.segments[segmentIndex];
  if (!segment) return [];
  const total =
    regionIndex === null
      ? globalValue(report, year)
      : (regionValues(report, year)[regionIndex] ?? 0);
  const count = segment.categories.length;
  const profiles: Profile[] = segment.categories.map((_, i) => {
    const wobble =
      regionIndex === null
        ? 1
        : 1 + 0.15 * Math.sin(1.3 * (i + 1) * (regionIndex + 1) + segmentIndex);
    return { base: (1 / (1 + 0.4 * i)) * wobble, drift: (i - (count - 1) / 2) * 0.012 };
  });
  return distribute(total, weightsAt(profiles, year, report.baseYear));
}

/** Share of each value in the total, in percent, adding up to exactly 100. */
export function sharesOf(values: number[]): number[] {
  const total = values.reduce((a, b) => a + b, 0);
  return total > 0 ? distribute(100, values) : values.map(() => 0);
}

export function cagrOf(start: number, end: number, years: number): number {
  return start > 0 && end > 0 && years > 0 ? ((end / start) ** (1 / years) - 1) * 100 : 0;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

/** Revenue/share/growth/CAGR strings for the editable "market by year" table. */
export function metricFor(report: ResearchReport, year: number) {
  return report.marketData["global"]?.[String(year)] ?? createEmptyMetric();
}
