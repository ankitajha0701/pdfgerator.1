// Builder step 9: Fonts Colors.
import { useEffect, useState, type CSSProperties } from "react";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import {
  FONT_OPTIONS,
  SIZE_OPTIONS,
  STYLE_DEFAULTS,
  STYLE_PRESETS,
  chartPalette,
  isHex,
  styleVars,
  type ReportStyle,
} from "@/lib/report-style";
import { type ResearchReport } from "@/lib/research-workspace";

type ColorKey =
  | "textColor"
  | "titleColor"
  | "bandColor"
  | "headingColor"
  | "tableHeader"
  | "tableTint"
  | "tableHeader2"
  | "tableTint2";

const COLOR_FIELDS: { key: ColorKey; label: string; hint: string }[] = [
  { key: "textColor", label: "Body text", hint: "Paragraphs and table text" },
  {
    key: "titleColor",
    label: "Chapter title",
    hint: "Chapter heading text, rule and figure captions",
  },
  { key: "bandColor", label: "Chapter band", hint: "Background behind chapter headings" },
  { key: "headingColor", label: "Sub-headings", hint: "Section headings and contents entries" },
  {
    key: "tableHeader",
    label: "Table header (style A)",
    hint: "Segment, share and ranking tables",
  },
  { key: "tableTint", label: "Table rows (style A)", hint: "Alternate row shading" },
  { key: "tableHeader2", label: "Table header (style B)", hint: "Yearly market tables" },
  { key: "tableTint2", label: "Table rows (style B)", hint: "Alternate row shading" },
];

function ColorField({
  label,
  hint,
  value,
  onChange,
  onReset,
  changed,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  onReset: () => void;
  changed: boolean;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <Field label={label} hint={hint}>
      <div className="color-input-row">
        <input
          type="color"
          className="color-input"
          value={value}
          aria-label={`${label} color`}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          className="field-control color-hex"
          value={draft}
          aria-label={`${label} hex value`}
          maxLength={7}
          onChange={(event) => {
            setDraft(event.target.value);
            if (isHex(event.target.value)) onChange(event.target.value.toLowerCase());
          }}
          onBlur={() => setDraft(value)}
        />
        {changed ? (
          <button type="button" className="link-button" onClick={onReset}>
            Reset
          </button>
        ) : null}
      </div>
    </Field>
  );
}

export function StyleStep({
  report,
  onUpdate,
}: {
  report: ResearchReport;
  onUpdate: (update: (report: ResearchReport) => ResearchReport) => void;
}) {
  const style: ReportStyle = report.style ?? {};
  const palette = chartPalette(style);
  const vars = styleVars(style) as CSSProperties;

  function patch(change: Partial<ReportStyle>) {
    onUpdate((current) => ({ ...current, style: { ...(current.style ?? {}), ...change } }));
  }
  function setChartColor(index: number, color: string) {
    const next = chartPalette(style).slice(0, 6);
    next[index] = color;
    patch({ chartColors: next });
  }
  const changedCount = Object.values(style).filter((value) => value !== undefined).length;

  return (
    <div className="editor-section">
      <div className="section-intro">
        <h3>Fonts & colors</h3>
        <p>
          Change how the PDF looks. The page layout, chapters and tables stay the same; only fonts
          and colors change, and the preview updates at once.
        </p>
      </div>

      <div className="style-presets" role="group" aria-label="Color presets">
        {STYLE_PRESETS.map((preset) => (
          <Button
            key={preset.name}
            variant="outline"
            size="sm"
            onClick={() =>
              onUpdate((current) => ({
                ...current,
                style: {
                  ...preset.style,
                  ...(preset.name === "Report default"
                    ? {}
                    : {
                        bodyFont: current.style?.bodyFont,
                        headingFont: current.style?.headingFont,
                        bodySize: current.style?.bodySize,
                        textColor: current.style?.textColor,
                      }),
                },
              }))
            }
          >
            {preset.name}
          </Button>
        ))}
      </div>

      <h4 className="style-heading">Fonts</h4>
      <div className="form-grid form-grid-two">
        <Field label="Body font" hint="Paragraphs, tables and contents">
          <select
            className="field-control select-control"
            aria-label="Body font"
            value={style.bodyFont ?? "default"}
            onChange={(event) =>
              patch({ bodyFont: event.target.value === "default" ? undefined : event.target.value })
            }
          >
            {FONT_OPTIONS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Heading font" hint="Chapter bands, headings, captions and cover">
          <select
            className="field-control select-control"
            aria-label="Heading font"
            value={style.headingFont ?? "default"}
            onChange={(event) =>
              patch({
                headingFont: event.target.value === "default" ? undefined : event.target.value,
              })
            }
          >
            {FONT_OPTIONS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Body text size" hint="Larger text means more pages">
          <select
            className="field-control select-control"
            aria-label="Body text size"
            value={style.bodySize ?? STYLE_DEFAULTS.bodySize}
            onChange={(event) =>
              patch({
                bodySize:
                  Number(event.target.value) === STYLE_DEFAULTS.bodySize
                    ? undefined
                    : Number(event.target.value),
              })
            }
          >
            {SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} pt
              </option>
            ))}
          </select>
        </Field>
      </div>

      <h4 className="style-heading">Colors</h4>
      <div className="form-grid form-grid-two">
        {COLOR_FIELDS.map((field) => (
          <ColorField
            key={field.key}
            label={field.label}
            hint={field.hint}
            value={
              style[field.key] && isHex(style[field.key])
                ? (style[field.key] as string)
                : STYLE_DEFAULTS[field.key]
            }
            changed={style[field.key] !== undefined}
            onChange={(value) => patch({ [field.key]: value })}
            onReset={() => patch({ [field.key]: undefined })}
          />
        ))}
      </div>

      <h4 className="style-heading">Chart colors</h4>
      <div className="form-grid form-grid-three">
        {palette.slice(0, 6).map((color, index) => (
          <ColorField
            key={index}
            label={`Series ${index + 1}`}
            hint=""
            value={color}
            changed={
              style.chartColors?.[index] !== undefined &&
              color !== STYLE_DEFAULTS.chartColors[index]
            }
            onChange={(value) => setChartColor(index, value)}
            onReset={() => setChartColor(index, STYLE_DEFAULTS.chartColors[index] ?? color)}
          />
        ))}
      </div>

      <h4 className="style-heading">Sample</h4>
      <div className="rd-sample style-sample" style={vars}>
        <div className="rd-chapter-band">1. Sample chapter heading</div>
        <div className="rd-h rd-h2">
          <span className="rd-h-num">1.1.</span>
          <span className="rd-h-title">Section heading</span>
        </div>
        <p className="rd-para">
          Body text looks like this in the finished PDF. Change the fonts, size and colors above to
          see them applied here.
        </p>
        <table className="rd-table rd-table-red">
          <thead>
            <tr>
              <th>Region</th>
              <th>2025</th>
            </tr>
          </thead>
          <tbody>
            <tr className="rd-tint">
              <td>North America</td>
              <td>103.04</td>
            </tr>
            <tr>
              <td>Europe</td>
              <td>77.28</td>
            </tr>
          </tbody>
        </table>
        <div className="style-swatches">
          {palette.slice(0, 6).map((color) => (
            <span key={color} style={{ background: color }} />
          ))}
        </div>
      </div>

      <div className="style-actions">
        <Button
          variant="outline"
          disabled={changedCount === 0}
          onClick={() => onUpdate((current) => ({ ...current, style: undefined }))}
        >
          Reset to report default
        </Button>
      </div>
    </div>
  );
}
