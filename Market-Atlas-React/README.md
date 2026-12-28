# Market Atlas

Market research workspace — React + TypeScript + Vite + Tailwind, with no backend server: your work is kept in memory only.

## Run

```sh
npm install
npm run dev     # app at http://localhost:5173
```

`npm run build` makes a static site in `dist/` that any static host can serve. `npm start` builds and previews it.

## Your data

There is no backend, database or browser storage. A refresh or closing the tab clears everything. Use **Workspace settings → Export JSON** to keep your work, and **Import JSON** to restore it.

## PDF report (matches the "Global Portable Slit Lamp Market" reference format)

Builder → **Preview & export** shows the exact pages that are printed, in the reference design:

- **Cover** with the artwork and the title / "Research Report, 2020-2031, (USD …)" bottom-left
- **Banner header** with the report title on every page and an **"N | Page"** footer
- **TABLE OF CONTENT** with numbered levels (1. / 1.1. / 1.1.1 / 1.1.1.1), dotted leaders and real page numbers
- **Numbered chapters** (blue band headings, each starting on a new page), sub-headings, justified body text
- **FIGURE / TABLE captions**, red and orange bordered tables with banded rows (long tables continue on the next page with the header repeated), charts and "Source:" lines

Content flows by measuring real heights, so pages and contents page numbers always match the printed PDF.
Click any text to edit it — changes are written back to the report. **Download PDF** opens the print dialog; choose *Save as PDF* (the file name defaults to the report title). The PDF has real text, so it can be edited in a PDF editor.

**Fonts:** the reference uses Franklin Gothic Book / Medium Cond / Demi Cond. They ship with Microsoft Office / Windows and are used automatically when installed; otherwise a close narrow sans is used.

Source files: `src/lib/report-layout.ts` (structure + pagination), `src/components/report/` (pages), `src/styles.css` (`.rd-*`), `src/assets/` (cover and banner images taken from the reference PDF).

## Only your own words

The PDF contains **only what you enter**. There is no built-in wording (no standard paragraphs, SWOT/PESTEL, COVID, methodology, disclaimer or "Source:" lines), no sample reports and no imported reference PDF. The workspace starts empty; a chapter appears only when you have filled in something for it. Page count grows with the segments, regions, countries, companies and sections you add.

## Fonts & colors

The **Fonts & colors** step (before Preview) changes the PDF's body and heading fonts, body text size, chapter/heading/table colors and the six chart colors, with ready-made presets and a live sample. Only the look changes; the layout and chapters stay the same. Settings are saved with the report (`style` in the JSON).
