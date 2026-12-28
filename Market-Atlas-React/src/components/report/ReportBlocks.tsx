// PDF content pieces: heading, paragraph, table, figure.
import { type ReactNode } from "react";
import { type Mode, type OnEdit, Txt } from "@/components/report/Editable";
import { ChartFigure } from "@/components/report/ReportCharts";
import { type Block, type Fragment as PageFragment } from "@/lib/report-layout";
import { type ResearchReport } from "@/lib/research-workspace";

/* ------------------------------------------------------------------ *
 * Blocks
 * ------------------------------------------------------------------ */
function overviewExcerpt(report: ResearchReport): string {
  const text = report.description.trim().replace(/\s+/g, " ");
  return text.length > 460 ? `${text.slice(0, 457).trimEnd()}…` : text;
}

function OverviewFigure({
  block,
  report,
}: {
  block: Extract<Block, { type: "overview" }>;
  report: ResearchReport;
}) {
  const base = Number.parseFloat(report.marketSize);
  const forecast = Number.parseFloat(report.forecastMarketSize);
  const ratio =
    Number.isFinite(base) && Number.isFinite(forecast) && forecast > 0
      ? Math.min(0.92, Math.max(0.25, base / forecast))
      : 0.6;
  const excerpt = overviewExcerpt(report);
  return (
    <div className="rd-block rd-figure-block">
      <div className="rd-caption">
        <span className="rd-caption-label">FIGURE {block.n}.</span>
        <span className="rd-caption-text">{block.caption.toUpperCase()}</span>
      </div>
      <div className="rd-ov">
        <div className="rd-ov-left">
          <div className="rd-ov-cagr">
            {report.cagr.trim() ? `CAGR: ${report.cagr.trim()}%` : "Forecast"}
            <i />
          </div>
          <div className="rd-ov-bars">
            <div className="rd-ov-bar rd-ov-a" style={{ height: `${ratio * 100}%` }}>
              <b>{report.baseYear}</b>
            </div>
            <div className="rd-ov-bar rd-ov-b">
              <b>{report.forecastEndYear}</b>
            </div>
          </div>
        </div>
        <div className="rd-ov-box">
          <h4>Market Overview</h4>
          {excerpt ? <p>{excerpt}</p> : null}
        </div>
      </div>
      {block.source ? <div className="rd-source">{block.source}</div> : null}
    </div>
  );
}

function TableBlock({
  block,
  frag,
  mode,
  onEdit,
}: {
  block: Extract<Block, { type: "table" }>;
  frag?: PageFragment | undefined;
  mode: Mode;
  onEdit: OnEdit;
}) {
  const rowStart = frag?.rowStart ?? 0;
  const rowEnd = frag?.rowEnd ?? block.rows.length;
  const showCaption = frag ? frag.firstFragment : true;
  const showTail = frag ? frag.lastFragment : true;
  const columnCount = Math.max(block.columns.length, 1);
  const widths =
    block.widths && block.widths.length === block.columns.length
      ? block.widths
      : block.columns.map((_, index) => (index === 0 && columnCount > 2 ? 1.5 : 1));
  const total = widths.reduce((sum, w) => sum + w, 0) || 1;
  return (
    <div className="rd-block rd-table-block">
      {showCaption ? (
        <div className="rd-caption" data-part="caption">
          <span className="rd-caption-label">TABLE {block.n}.</span>
          <Txt
            as="span"
            className="rd-caption-text"
            value={block.caption.toUpperCase()}
            edit={block.captionEdit && { ...block.captionEdit }}
            mode={mode}
            onEdit={(edit, value) => onEdit(edit, value)}
            label="Table title"
          />
        </div>
      ) : null}
      <table className={`rd-table rd-table-${block.theme}`}>
        <colgroup>
          {widths.map((w, index) => (
            <col key={index} style={{ width: `${(w / total) * 100}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {block.columns.map((column, col) => (
              <th key={col}>
                <Txt
                  value={column}
                  edit={block.columnEdits[col]}
                  mode={mode}
                  onEdit={onEdit}
                  placeholder="Column"
                  label={`Column ${col + 1}`}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.slice(rowStart, rowEnd).map((row, offset) => {
            const rowIndex = rowStart + offset;
            return (
              <tr
                key={rowIndex}
                data-row={rowIndex}
                className={rowIndex % 2 === 0 ? "rd-tint" : undefined}
              >
                {row.map((cell, col) => (
                  <td key={col}>
                    <Txt
                      value={cell}
                      edit={block.cellEdits[rowIndex]?.[col]}
                      mode={mode}
                      onEdit={onEdit}
                      placeholder="—"
                      label={`Row ${rowIndex + 1}, column ${col + 1}`}
                    />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {showTail && block.source ? (
        <div className="rd-source" data-part="tail">
          {block.source}
        </div>
      ) : null}
    </div>
  );
}

export function BlockView({
  block,
  frag,
  mode,
  report,
  chart,
  onEdit,
}: {
  block: Block;
  frag?: PageFragment;
  mode: Mode;
  report: ResearchReport;
  chart: ReactNode;
  onEdit: OnEdit;
}) {
  switch (block.type) {
    case "chapter":
      return (
        <div className="rd-block rd-chapter">
          <h1 className="rd-chapter-band">
            <span>{block.number}. </span>
            <Txt
              value={block.title}
              edit={block.edit}
              mode={mode}
              onEdit={onEdit}
              placeholder="Section title"
              label="Section title"
            />
          </h1>
        </div>
      );
    case "heading":
      return (
        <div className={`rd-block rd-h rd-h${block.level}`}>
          <span className="rd-h-num">{block.number}</span>
          <Txt
            className="rd-h-title"
            value={block.title}
            edit={block.edit}
            mode={mode}
            onEdit={onEdit}
            placeholder="Heading"
            label="Heading"
          />
        </div>
      );
    case "para":
      return (
        <div className={`rd-block rd-para-block${block.tight ? " rd-tight" : ""}`}>
          <Txt
            as="p"
            className={`rd-para${block.bold ? " rd-bold" : ""}`}
            value={block.text}
            edit={block.edit}
            mode={mode}
            onEdit={onEdit}
            multiline
            placeholder={block.placeholder}
            label="Text"
          />
        </div>
      );
    case "facts":
      return (
        <div className="rd-block rd-facts">
          {block.rows.map((row) => (
            <p className="rd-fact" key={row.label}>
              <b>{row.label}: </b>
              <Txt
                value={row.value}
                edit={row.edit}
                mode={mode}
                onEdit={onEdit}
                label={row.label}
              />
            </p>
          ))}
        </div>
      );
    case "table":
      return <TableBlock block={block} frag={frag} mode={mode} onEdit={onEdit} />;
    case "chart":
      return (
        <div className="rd-block rd-figure-block">
          <div className="rd-caption">
            <span className="rd-caption-label">FIGURE {block.n}.</span>
            <span className="rd-caption-text">{block.caption.toUpperCase()}</span>
          </div>
          <div className="rd-chart-box">
            {mode === "page" ? block.spec ? <ChartFigure spec={block.spec} /> : chart : null}
          </div>
          {block.source ? <div className="rd-source">{block.source}</div> : null}
        </div>
      );
    case "overview":
      return <OverviewFigure block={block} report={report} />;
  }
}
