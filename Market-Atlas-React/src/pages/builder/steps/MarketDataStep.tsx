// Builder step 4: Market Data.
import { useState } from "react";
import { Field } from "@/components/common/Field";
import { Input } from "@/components/ui/input";

import {
  createEmptyMetric,
  getSeriesOptions,
  yearsBetween,
  type MarketMetric,
  type ResearchReport,
} from "@/lib/research-workspace";

export function MarketDataStep({
  report,
  onUpdate,
}: {
  report: ResearchReport;
  onUpdate: (update: (report: ResearchReport) => ResearchReport) => void;
}) {
  const options = getSeriesOptions(report);
  const [series, setSeries] = useState("global");

  const validSeries = options.some((option) => option.value === series)
    ? series
    : (options[0]?.value ?? "global");

  const years = yearsBetween(report.historicalStartYear, report.forecastEndYear);

  function updateMetric(year: number, key: keyof MarketMetric, value: string) {
    onUpdate((current) => {
      const currentSeries = current.marketData[validSeries] ?? {};
      const metric = currentSeries[String(year)] ?? createEmptyMetric();

      return {
        ...current,
        marketData: {
          ...current.marketData,
          [validSeries]: {
            ...currentSeries,
            [String(year)]: {
              ...metric,
              [key]: value,
            },
          },
        },
      };
    });
  }

  return (
    <div className="editor-section">
      <div className="section-intro">
        <h3>Year-wise market data</h3>
        <p>
          Enter revenue, share and growth for the global market, segments, regions or countries.
        </p>
      </div>

      <div className="data-toolbar">
        <Field label="Data series">
          <select
            className="field-control select-control"
            value={validSeries}
            onChange={(event) => setSeries(event.target.value)}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <div className="data-period-summary">
          <span className="period-dot period-history" />
          Historical{" "}
          <strong>
            {report.historicalStartYear}–{report.historicalEndYear}
          </strong>
          <span className="period-dot period-forecast" />
          Forecast{" "}
          <strong>
            {report.forecastStartYear}–{report.forecastEndYear}
          </strong>
        </div>
      </div>

      {years.length > 0 ? (
        <div className="data-table-wrap">
          <table className="data-entry-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>
                  Market revenue ({report.currency} {report.unit})
                </th>
                <th>Market share (%)</th>
                <th>Growth rate (%)</th>
                <th>CAGR (%)</th>
              </tr>
            </thead>

            <tbody>
              {years.map((year) => {
                const metric =
                  report.marketData[validSeries]?.[String(year)] ?? createEmptyMetric();

                const isForecast = year >= report.forecastStartYear;

                return (
                  <tr key={year}>
                    <td>
                      <span className={`year-chip ${isForecast ? "year-chip-forecast" : ""}`}>
                        {year}
                      </span>
                    </td>

                    {(["revenue", "share", "growth", "cagr"] as const).map((key) => (
                      <td key={key}>
                        <Input
                          className="data-cell-input"
                          inputMode="decimal"
                          aria-label={`${year} ${key}`}
                          value={metric[key]}
                          onChange={(event) => updateMetric(year, key, event.target.value)}
                          placeholder="—"
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="inline-warning">
          Choose a start year that comes before the forecast end year.
        </div>
      )}

      <div className="data-footnote">
        <span>
          <span className="period-dot period-history" />
          Historical data
        </span>
        <span>
          <span className="period-dot period-forecast" />
          Forecast data
        </span>
      </div>
    </div>
  );
}
