// One PDF page (banner, footer) and a contents row.
import { type ReactNode } from "react";
import bannerUrl from "@/assets/report-banner.jpg";
import { type TocEntry } from "@/lib/report-layout";

export function TocRow({ entry, page }: { entry: TocEntry; page: number | string | undefined }) {
  return (
    <div className={`rd-block rd-toc-row rd-toc-l${entry.level}`}>
      <span className="rd-toc-num">{entry.number}</span>
      <span className="rd-toc-label">{entry.title}</span>
      <span className="rd-toc-leader" />
      <span className="rd-toc-page">{page ?? ""}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Page chrome
 * ------------------------------------------------------------------ */
export function Page({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="rd-page" id={`rd-page-${n}`} aria-label={`Page ${n}`}>
      <img className="rd-banner" src={bannerUrl} alt="" />
      <div className="rd-banner-title">{title}</div>
      <div className="rd-body">{children}</div>
      <div className="rd-footer-rule" />
      <div className="rd-pageno">
        {n} | <span>Page</span>
      </div>
    </section>
  );
}
