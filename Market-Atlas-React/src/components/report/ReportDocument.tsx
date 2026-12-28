// Builds the whole PDF preview and splits it into pages.
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import coverUrl from "@/assets/report-cover.jpg";
import { type OnEdit, Editable } from "@/components/report/Editable";
import { BlockView } from "@/components/report/ReportBlocks";
import { PaletteContext } from "@/components/report/ReportCharts";
import { TocRow, Page } from "@/components/report/ReportPage";
import {
  applyEdit,
  bannerTitle,
  buildBlocks,
  buildLists,
  buildToc,
  layoutItem,
  paginate,
  reportRange,
  unitLabel,
  type Fragment as PageFragment,
  type Measure,
  type TocEntry,
} from "@/lib/report-layout";
import { chartPalette, googleFontsFor, styleVars } from "@/lib/report-style";
import { type ResearchReport } from "@/lib/research-workspace";
import { type UpdateReport } from "@/types";

/** A4 at 96 dpi. */
const SHEET_WIDTH_PX = 794;

function useFitZoom(containerRef: { current: HTMLElement | null }) {
  const [zoom, setZoom] = useState(1);
  useLayoutEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const update = () =>
      setZoom(Math.min(1, Math.max(0.3, (element.clientWidth - 2) / SHEET_WIDTH_PX)));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [containerRef]);
  return zoom;
}

const FRONT_TITLES: Record<string, string> = {
  "toc-title": "TABLE OF CONTENT",
  "lot-title": "LIST OF TABLES",
  "lof-title": "LIST OF FIGURES",
};

type Layout = {
  tocPages: PageFragment[][];
  bodyPages: PageFragment[][];
  pageOf: Record<string, number>;
  total: number;
};

function measureAll(root: HTMLElement): { measures: Record<string, Measure>; pageHeight: number } {
  const probe = root.querySelector<HTMLElement>("[data-probe]");
  const pageHeight = probe ? probe.getBoundingClientRect().height : 928;
  const measures: Record<string, Measure> = {};
  root.querySelectorAll<HTMLElement>("[data-block]").forEach((element) => {
    const id = element.dataset["block"];
    if (!id) return;
    const box = element.getBoundingClientRect();
    const head = element.querySelector<HTMLElement>("thead");
    if (!head) {
      measures[id] = { height: box.height };
      return;
    }
    const headBox = head.getBoundingClientRect();
    const rows = Array.from(element.querySelectorAll<HTMLElement>("tbody tr")).map((row) =>
      row.getBoundingClientRect(),
    );
    const lastBottom = rows.length ? rows[rows.length - 1]!.bottom : headBox.bottom;
    measures[id] = {
      height: box.height,
      table: {
        lead: headBox.top - box.top,
        head: headBox.height,
        rows: rows.map((row) => row.height),
        tail: box.bottom - lastBottom,
      },
    };
  });
  return { measures, pageHeight };
}

/* ------------------------------------------------------------------ *
 * The report document
 * ------------------------------------------------------------------ */
export function ReportDocument({
  report,
  onUpdate,
  chart,
  onLayout,
}: {
  report: ResearchReport;
  onUpdate: UpdateReport;
  chart: ReactNode;
  onLayout?: (pages: number) => void;
}) {
  const blocks = useMemo(() => buildBlocks(report), [report]);
  const toc = useMemo(() => buildToc(blocks), [blocks]);
  const lists = useMemo(() => buildLists(blocks), [blocks]);
  const blockById = useMemo(() => new Map(blocks.map((block) => [block.id, block])), [blocks]);
  const tocById = useMemo(
    () =>
      new Map<string, TocEntry>([
        ...toc.map((entry) => [`toc-${entry.id}`, entry] as const),
        ...lists.tables.map((entry) => [`lot-${entry.id}`, entry] as const),
        ...lists.figures.map((entry) => [`lof-${entry.id}`, entry] as const),
      ]),
    [toc, lists],
  );
  const frontItems = useMemo<{ id: string; breakBefore?: boolean; keepWithNext?: boolean }[]>(
    () => [
      { id: "toc-title", keepWithNext: true },
      ...toc.map((entry) => ({ id: `toc-${entry.id}` })),
      ...(lists.tables.length
        ? [
            { id: "lot-title", breakBefore: true, keepWithNext: true },
            ...lists.tables.map((entry) => ({ id: `lot-${entry.id}` })),
          ]
        : []),
      ...(lists.figures.length
        ? [
            { id: "lof-title", breakBefore: true, keepWithNext: true },
            ...lists.figures.map((entry) => ({ id: `lof-${entry.id}` })),
          ]
        : []),
    ],
    [toc, lists],
  );

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const zoom = useFitZoom(viewportRef);
  const [fontTick, setFontTick] = useState(0);
  const [layout, setLayout] = useState<Layout | null>(null);

  const onEdit: OnEdit = (edit, value) => onUpdate((current) => applyEdit(current, edit, value));
  const vars = useMemo(() => styleVars(report.style) as CSSProperties, [report.style]);
  const palette = useMemo(() => chartPalette(report.style), [report.style]);
  const fontsKey = googleFontsFor(report.style).join("|");

  // Load the chosen web fonts, then measure again because they change line breaks.
  useEffect(() => {
    const families = fontsKey ? fontsKey.split("|") : [];
    if (families.length === 0) return;
    for (const family of families) {
      const id = `rd-font-${family}`;
      if (document.getElementById(id)) continue;
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${family}:wght@400;700&display=swap`;
      document.head.appendChild(link);
    }
    let cancelled = false;
    const loaded = families
      .flatMap((family) => [
        `400 12pt "${family.replace(/\+/g, " ")}"`,
        `700 12pt "${family.replace(/\+/g, " ")}"`,
      ])
      .map((font) => document.fonts?.load(font).catch(() => []) ?? Promise.resolve([]));
    void Promise.all(loaded).then(() => {
      if (!cancelled) setFontTick((tick) => tick + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [fontsKey]);
  const title = bannerTitle(report);

  // Re-measure once web fonts finish loading, since they change line breaks.
  useEffect(() => {
    let cancelled = false;
    void document.fonts?.ready.then(() => {
      if (!cancelled) setFontTick((tick) => tick + 1);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Measure every block at its real size, then flow them onto pages.
  useLayoutEffect(() => {
    const root = measureRef.current;
    if (!root) return;
    const { measures, pageHeight } = measureAll(root);
    const tocPages = paginate(frontItems, measures, pageHeight);
    const bodyPages = paginate(blocks.map(layoutItem), measures, pageHeight);
    const firstBody = 2 + tocPages.length;
    const pageOf: Record<string, number> = {};
    bodyPages.forEach((page, index) =>
      page.forEach((frag) => {
        if (!(frag.id in pageOf)) pageOf[frag.id] = firstBody + index;
      }),
    );
    setLayout({ tocPages, bodyPages, pageOf, total: 1 + tocPages.length + bodyPages.length });
  }, [blocks, frontItems, fontTick, vars]);

  useEffect(() => {
    if (layout) onLayout?.(layout.total);
  }, [layout, onLayout]);

  const firstBody = layout ? 2 + layout.tocPages.length : 2;
  const renderToc = (frag: PageFragment) =>
    FRONT_TITLES[frag.id] ? (
      <div className="rd-block rd-toc-titlewrap" key={frag.id}>
        <div className="rd-toc-title">{FRONT_TITLES[frag.id]}</div>
      </div>
    ) : (
      tocById.get(frag.id) && (
        <TocRow
          key={frag.id}
          entry={tocById.get(frag.id)!}
          page={layout?.pageOf[tocById.get(frag.id)!.id]}
        />
      )
    );

  return (
    <div className="rd-viewport" ref={viewportRef}>
      <PaletteContext.Provider value={palette}>
        <div className="rd-stack" style={{ zoom, ...vars } as CSSProperties}>
          <section className="rd-page rd-cover" id="rd-page-1" aria-label="Cover">
            <img className="rd-cover-img" src={coverUrl} alt="" />
            <div className="rd-cover-text">
              <Editable
                as="p"
                value={report.title}
                placeholder="Report title"
                label="Report title"
                onCommit={(next) => onEdit({ kind: "field", key: "title" }, next)}
              />
              <p className="rd-cover-sub">
                Research Report, {reportRange(report)}, ({unitLabel(report)})
              </p>
            </div>
          </section>

          {layout?.tocPages.map((page, index) => (
            <Page key={`toc-${index}`} n={2 + index} title={title}>
              {page.map(renderToc)}
            </Page>
          ))}

          {layout?.bodyPages.map((page, index) => (
            <Page key={`body-${index}`} n={firstBody + index} title={title}>
              {page.map((frag) => {
                const block = blockById.get(frag.id);
                return block ? (
                  <BlockView
                    key={`${frag.id}-${frag.rowStart ?? 0}`}
                    block={block}
                    frag={frag}
                    mode="page"
                    report={report}
                    chart={chart}
                    onEdit={onEdit}
                  />
                ) : null;
              })}
            </Page>
          ))}
        </div>
      </PaletteContext.Provider>

      {/* Hidden copy of every block used to measure real heights; never printed. */}
      <div className="rd-measure" ref={measureRef} aria-hidden="true" style={vars}>
        <div className="rd-body rd-probe" data-probe />
        <div className="rd-body rd-measure-body">
          {Object.entries(FRONT_TITLES).map(([id, title]) => (
            <div className="rd-block rd-toc-titlewrap" data-block={id} key={id}>
              <div className="rd-toc-title">{title}</div>
            </div>
          ))}
          {[
            ...toc.map((entry) => ({ ...entry, key: `toc-${entry.id}` })),
            ...lists.tables.map((entry) => ({ ...entry, key: `lot-${entry.id}` })),
            ...lists.figures.map((entry) => ({ ...entry, key: `lof-${entry.id}` })),
          ].map((entry) => (
            <div key={entry.key} data-block={entry.key}>
              <TocRow entry={entry} page="000" />
            </div>
          ))}
          {blocks.map((block) => (
            <div key={block.id} data-block={block.id}>
              <BlockView
                block={block}
                mode="measure"
                report={report}
                chart={null}
                onEdit={onEdit}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
