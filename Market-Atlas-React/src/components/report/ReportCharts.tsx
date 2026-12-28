// Charts drawn inside the PDF.
import { createContext, useContext, type ReactNode } from "react";
import { type ChartSpec } from "@/lib/report-layout";
import { chartPalette } from "@/lib/report-style";

/* ------------------------------------------------------------------ *
 * Figures — drawn as inline SVG so every chart prints as real vector art.
 * ------------------------------------------------------------------ */
export const PaletteContext = createContext<string[]>(chartPalette(undefined));

const colorAt = (palette: string[], index: number) => palette[index % palette.length] ?? "#4f81bd";

function niceMax(max: number): number {
  if (!(max > 0)) return 1;
  const exp = 10 ** Math.floor(Math.log10(max));
  const f = max / exp;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * exp;
}

function shorten(label: string, max: number): string {
  return label.length > max ? `${label.slice(0, max - 1).trimEnd()}…` : label;
}

const money = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Legend({ names, width, top }: { names: string[]; width: number; top: number }) {
  const palette = useContext(PaletteContext);
  const rows: { name: string; index: number; x: number; y: number }[] = [];
  let x = 0;
  let y = 0;
  names.forEach((name, index) => {
    const label = shorten(name, 26);
    const w = 14 + label.length * 3.7 + 10;
    if (x + w > width && x > 0) {
      x = 0;
      y += 11;
    }
    rows.push({ name: label, index, x, y });
    x += w;
  });
  return (
    <g transform={`translate(0 ${top})`}>
      {rows.map((row) => (
        <g key={row.index} transform={`translate(${row.x + 4} ${row.y})`}>
          <rect width="7" height="7" y="-6" fill={colorAt(palette, row.index)} />
          <text x="10" fontSize="7.5" fill="#404040">
            {row.name}
          </text>
        </g>
      ))}
    </g>
  );
}

function legendRows(names: string[], width: number): number {
  let rows = 1;
  let x = 0;
  for (const name of names) {
    const w = 14 + shorten(name, 26).length * 3.7 + 10;
    if (x + w > width && x > 0) {
      rows += 1;
      x = 0;
    }
    x += w;
  }
  return rows;
}

function ColumnsChart({ spec }: { spec: Extract<ChartSpec, { kind: "columns" }> }) {
  const palette = useContext(PaletteContext);
  const W = 470;
  const H = 232;
  const left = 46;
  const right = 8;
  const top = 12;
  const multi = spec.series.length > 1;
  const legendH = multi
    ? legendRows(
        spec.series.map((s) => s.name),
        W,
      ) *
        11 +
      6
    : 0;
  const bottom = 20 + legendH;
  const plotW = W - left - right;
  const plotH = H - top - bottom;
  const count = Math.max(spec.labels.length, 1);
  const totals = spec.labels.map((_, i) =>
    spec.series.reduce((sum, s) => sum + (s.values[i] ?? 0), 0),
  );
  const rawMax = spec.stacked
    ? Math.max(0, ...totals)
    : Math.max(0, ...spec.series.flatMap((s) => s.values));
  const max = niceMax(rawMax);
  const slot = plotW / count;
  const y = (value: number) => top + plotH - (value / max) * plotH;
  const ticks = Array.from({ length: 6 }, (_, i) => (max / 5) * i);
  const showValues = !multi && count <= 12;
  return (
    <svg
      className="rd-svg"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Chart"
      preserveAspectRatio="xMidYMid meet"
    >
      {ticks.map((tick) => (
        <g key={tick}>
          <line
            x1={left}
            x2={W - right}
            y1={y(tick)}
            y2={y(tick)}
            stroke="#d9d9d9"
            strokeWidth="0.5"
          />
          <text x={left - 4} y={y(tick) + 2.5} fontSize="7" textAnchor="end" fill="#595959">
            {tick === 0 ? "-" : money(tick)}
          </text>
        </g>
      ))}
      {spec.labels.map((label, i) => {
        const cx = left + slot * i + slot / 2;
        const parts: ReactNode[] = [];
        if (spec.stacked) {
          const w = Math.min(slot * 0.62, 46);
          let acc = 0;
          spec.series.forEach((s, si) => {
            const v = s.values[i] ?? 0;
            parts.push(
              <rect
                key={si}
                x={cx - w / 2}
                y={y(acc + v)}
                width={w}
                height={Math.max(0, y(acc) - y(acc + v))}
                fill={colorAt(palette, si)}
              />,
            );
            acc += v;
          });
        } else {
          const group = Math.min(slot * 0.8, 70 * spec.series.length);
          const w = group / spec.series.length;
          spec.series.forEach((s, si) => {
            const v = s.values[i] ?? 0;
            const x0 = cx - group / 2 + w * si;
            parts.push(
              <rect
                key={si}
                x={x0 + w * 0.08}
                y={y(v)}
                width={w * 0.84}
                height={Math.max(0, y(0) - y(v))}
                fill={colorAt(palette, si)}
              />,
            );
            if (showValues)
              parts.push(
                <text
                  key={`v${si}`}
                  x={x0 + w / 2}
                  y={y(v) - 2.5}
                  fontSize="6.5"
                  textAnchor="middle"
                  fill="#404040"
                >
                  {money(v)}
                </text>,
              );
          });
        }
        return (
          <g key={i}>
            {parts}
            <text x={cx} y={top + plotH + 11} fontSize="7.5" textAnchor="middle" fill="#404040">
              {shorten(label, Math.max(6, Math.floor(slot / 3.6)))}
            </text>
          </g>
        );
      })}
      <line x1={left} x2={W - right} y1={y(0)} y2={y(0)} stroke="#7f7f7f" strokeWidth="0.7" />
      {multi ? (
        <g transform={`translate(${left} ${top + plotH + 20})`}>
          <Legend names={spec.series.map((s) => s.name)} width={plotW} top={6} />
        </g>
      ) : null}
    </svg>
  );
}

function arcPath(
  cx: number,
  cy: number,
  r: number,
  inner: number,
  from: number,
  to: number,
): string {
  const point = (radius: number, angle: number) =>
    `${(cx + radius * Math.sin(angle)).toFixed(2)} ${(cy - radius * Math.cos(angle)).toFixed(2)}`;
  const large = to - from > Math.PI ? 1 : 0;
  return `M ${point(r, from)} A ${r} ${r} 0 ${large} 1 ${point(r, to)} L ${point(inner, to)} A ${inner} ${inner} 0 ${large} 0 ${point(inner, from)} Z`;
}

function DonutsChart({ spec }: { spec: Extract<ChartSpec, { kind: "donuts" }> }) {
  const palette = useContext(PaletteContext);
  const W = 470;
  const H = 232;
  const n = Math.max(spec.charts.length, 1);
  const cellW = W / n;
  return (
    <svg
      className="rd-svg"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Chart"
      preserveAspectRatio="xMidYMid meet"
    >
      {spec.charts.map((chart, ci) => {
        const total = chart.values.reduce((a, b) => a + b, 0);
        const cx = cellW * ci + cellW / 2;
        const cy = 78;
        let angle = 0;
        const slices = chart.values.map((value, i) => {
          const sweep = total > 0 ? (value / total) * Math.PI * 2 : 0;
          const from = angle;
          angle += sweep;
          if (sweep <= 0) return null;
          if (sweep >= Math.PI * 2 - 0.0001)
            return (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={(60 + 32) / 2}
                fill="none"
                stroke={colorAt(palette, i)}
                strokeWidth={28}
              />
            );
          return (
            <path
              key={i}
              d={arcPath(cx, cy, 60, 32, from, angle)}
              fill={colorAt(palette, i)}
              stroke="#fff"
              strokeWidth="0.8"
            />
          );
        });
        const perColumn = 6;
        const columns = Math.ceil(chart.labels.length / perColumn);
        const colW = Math.min(cellW / columns, 150);
        return (
          <g key={ci}>
            <text x={cx} y={9} fontSize="9" textAnchor="middle" fill="#262626" fontWeight="700">
              {chart.title}
            </text>
            {slices}
            <g transform={`translate(${cx - (colW * columns) / 2} 160)`}>
              {chart.labels.map((label, i) => {
                const col = Math.floor(i / perColumn);
                const row = i % perColumn;
                const share = total > 0 ? ((chart.values[i] ?? 0) / total) * 100 : 0;
                return (
                  <g key={i} transform={`translate(${col * colW} ${row * 11 + 6})`}>
                    <rect width="7" height="7" y="-6" fill={colorAt(palette, i)} />
                    <text
                      x="10"
                      fontSize="7"
                      fill="#404040"
                    >{`${shorten(label, Math.max(10, Math.floor(colW / 4.1) - 8))} ${share.toFixed(1)}%`}</text>
                  </g>
                );
              })}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

function Diagram({ spec }: { spec: Extract<ChartSpec, { kind: "diagram" }> }) {
  const palette = useContext(PaletteContext);
  return (
    <div className="rd-diagram" style={{ gridTemplateColumns: `repeat(${spec.columns}, 1fr)` }}>
      {spec.items.map((item, index) => (
        <div className="rd-diagram-item" key={item.label}>
          <b style={{ background: colorAt(palette, index) }}>{item.label}</b>
          <span>{item.text}</span>
        </div>
      ))}
    </div>
  );
}

export function ChartFigure({ spec }: { spec: ChartSpec }) {
  if (spec.kind === "columns") return <ColumnsChart spec={spec} />;
  if (spec.kind === "donuts") return <DonutsChart spec={spec} />;
  return <Diagram spec={spec} />;
}
