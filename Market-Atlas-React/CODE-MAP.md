# Where is the code?

## Where data is saved
Nowhere. Data is kept in memory (`src/hooks/useWorkspace.ts`) and cleared on refresh.

## Screens

| You see | File |
|---|---|
| Whole app, which screen is open | `src/App.tsx` |
| Left menu / top bar / phone menu | `src/components/layout/` |
| Overview | `src/pages/DashboardPage.tsx` |
| Reports list | `src/pages/ReportsPage.tsx` |
| Templates | `src/pages/TemplatesPage.tsx` |
| Report builder (frame and side panel) | `src/pages/builder/BuilderPage.tsx` |

## Report builder steps (`src/pages/builder/steps/`)

| Step | File |
|---|---|
| 1 Report details | `ReportDetailsStep.tsx` |
| 2 Segments | `SegmentsStep.tsx` |
| 3 Regions & countries | `RegionsStep.tsx` |
| 4 Market data | `MarketDataStep.tsx` |
| 5 Report sections | `SectionsStep.tsx` |
| 6 Company profiles | `CompaniesStep.tsx` |
| 7 Tables | `TablesStep.tsx` |
| 8 Charts | `ChartsStep.tsx` |
| 9 Fonts & colors | `FontsColorsStep.tsx` |
| 10 Preview & export | `PreviewStep.tsx` |

## Small pieces (`src/components/`)

| Folder | Contains |
|---|---|
| `common/` | Field, IconButton, PageTitle, MetricTile, StatusBadge, EmptyState |
| `charts/` | On-screen chart |
| `dialogs/` | Workspace settings window, delete confirmation |
| `report/` | The PDF: `ReportDocument` (pages), `ReportBlocks` (text, tables), `ReportCharts`, `ReportPage`, `Editable` |
| `ui/` | Basic button, input, textarea, badge |

## Logic (no screens)

| File | Does |
|---|---|
| `src/hooks/useWorkspace.ts` | Holds the data in memory |
| `src/lib/workspace-file.ts` | JSON export and import helpers |
| `src/lib/research-workspace.ts` | **Shape of the data**: every report field. Start here to understand the data |
| `src/lib/report-layout.ts` | What goes in the PDF and on which page |
| `src/lib/report-data.ts` | Numbers for the PDF tables and figures |
| `src/lib/report-style.ts` | PDF fonts and colors |
| `src/lib/workspace-helpers.ts` | Small helpers (new report, print) |
| `src/styles.css` | All styling (`.rd-*` is the PDF) |
| `src/config.ts` | Your name in the sidebar |
