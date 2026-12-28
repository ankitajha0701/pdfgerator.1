// Builder step 1: Report Details.
import { Field } from "@/components/common/Field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type ResearchReport } from "@/lib/research-workspace";

export function ReportDetailsStep({
  report,
  updateField,
}: {
  report: ResearchReport;
  updateField: <K extends keyof ResearchReport>(key: K, value: ResearchReport[K]) => void;
}) {
  return (
    <div className="editor-section">
      <div className="section-intro">
        <h3>Market report profile</h3>
        <p>Set the report identity, forecast window and headline market values.</p>
      </div>
      <div className="form-grid form-grid-two">
        <Field label="Report title" className="field-span-two">
          <Input
            className="field-control"
            value={report.title}
            onChange={(event) => updateField("title", event.target.value)}
            placeholder="e.g. Global Slit Lamp Market"
          />
        </Field>
        <Field label="Market name">
          <Input
            className="field-control"
            value={report.marketName}
            onChange={(event) => updateField("marketName", event.target.value)}
            placeholder="e.g. Slit Lamp Market"
          />
        </Field>
        <Field label="Subtitle">
          <Input
            className="field-control"
            value={report.subtitle}
            onChange={(event) => updateField("subtitle", event.target.value)}
            placeholder="Growth outlook and regional opportunity"
          />
        </Field>
        <Field label="Base year">
          <Input
            type="number"
            className="field-control"
            value={report.baseYear}
            onChange={(event) => updateField("baseYear", Number(event.target.value))}
          />
        </Field>
        <Field label="Currency">
          <select
            className="field-control select-control"
            value={report.currency}
            onChange={(event) => updateField("currency", event.target.value)}
          >
            <option>USD</option>
            <option>EUR</option>
            <option>GBP</option>
            <option>JPY</option>
            <option>INR</option>
            <option>CNY</option>
          </select>
        </Field>
        <Field label="Historical start year">
          <Input
            type="number"
            className="field-control"
            value={report.historicalStartYear}
            onChange={(event) => updateField("historicalStartYear", Number(event.target.value))}
          />
        </Field>
        <Field label="Historical end year">
          <Input
            type="number"
            className="field-control"
            value={report.historicalEndYear}
            onChange={(event) => updateField("historicalEndYear", Number(event.target.value))}
          />
        </Field>
        <Field label="Forecast start year">
          <Input
            type="number"
            className="field-control"
            value={report.forecastStartYear}
            onChange={(event) => updateField("forecastStartYear", Number(event.target.value))}
          />
        </Field>
        <Field label="Forecast end year">
          <Input
            type="number"
            className="field-control"
            value={report.forecastEndYear}
            onChange={(event) => updateField("forecastEndYear", Number(event.target.value))}
          />
        </Field>
        <Field label="Market size">
          <div className="input-with-suffix">
            <Input
              className="field-control"
              inputMode="decimal"
              value={report.marketSize}
              onChange={(event) => updateField("marketSize", event.target.value)}
              placeholder="0.0"
            />
            <span>
              {report.currency} · {report.unit}
            </span>
          </div>
        </Field>
        <Field label="Forecast market size">
          <div className="input-with-suffix">
            <Input
              className="field-control"
              inputMode="decimal"
              value={report.forecastMarketSize}
              onChange={(event) => updateField("forecastMarketSize", event.target.value)}
              placeholder="0.0"
            />
            <span>
              {report.currency} · {report.unit}
            </span>
          </div>
        </Field>
        <Field label="Market unit">
          <select
            className="field-control select-control"
            value={report.unit}
            onChange={(event) => updateField("unit", event.target.value)}
          >
            <option>Billion</option>
            <option>Million</option>
            <option>Thousand</option>
            <option>Units</option>
          </select>
        </Field>
        <Field label="CAGR">
          <div className="input-with-suffix">
            <Input
              className="field-control"
              inputMode="decimal"
              value={report.cagr}
              onChange={(event) => updateField("cagr", event.target.value)}
              placeholder="0.0"
            />
            <span>%</span>
          </div>
        </Field>
        <Field label="Report description" className="field-span-two">
          <Textarea
            className="field-control field-textarea"
            value={report.description}
            onChange={(event) => updateField("description", event.target.value)}
            placeholder="Summarize the market scope, research coverage and key themes."
          />
        </Field>
      </div>
    </div>
  );
}
