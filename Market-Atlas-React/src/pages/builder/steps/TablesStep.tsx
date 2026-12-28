// Builder step 7: Tables.
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Plus, Table2, Trash2, X } from "lucide-react";
import { type CSSProperties } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Field } from "@/components/common/Field";
import { IconButton } from "@/components/common/IconButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createEntityId, type ReportTable, type ResearchReport } from "@/lib/research-workspace";
import { moveItem } from "@/lib/workspace-helpers";

export function TablesStep({
  report,
  onUpdate,
}: {
  report: ResearchReport;
  onUpdate: (update: (report: ResearchReport) => ResearchReport) => void;
}) {
  function updateTable(id: string, update: (table: ReportTable) => ReportTable) {
    onUpdate((current) => ({
      ...current,
      tables: current.tables.map((table) => (table.id === id ? update(table) : table)),
    }));
  }
  function addTable() {
    onUpdate((current) => ({
      ...current,
      tables: [
        ...current.tables,
        {
          id: createEntityId("table"),
          title: "New market table",
          columns: ["Column 1", "Column 2"],
          rows: [["", ""]],
          headerColor: "#103b59",
          textColor: "#203442",
          fontSize: "13",
          alignment: "left",
          mergedHeader: false,
        } as ReportTable,
      ],
    }));
  }

  function changeColumn(table: ReportTable, index: number, direction: -1 | 1) {
    const columns = moveItem(table.columns, index, direction);
    const rows = table.rows.map((row) => moveItem(row, index, direction));
    return { ...table, columns, rows };
  }

  return (
    <div className="editor-section">
      <div className="section-intro section-intro-inline">
        <div>
          <h3>Report tables</h3>
          <p>{report.tables.length} tables · Edit structure, rows and formatting.</p>
        </div>
        <Button variant="outline" size="sm" onClick={addTable}>
          <Plus size={15} /> Add table
        </Button>
      </div>
      <div className="repeat-list table-builder-list">
        {report.tables.map((table, tableIndex) => (
          <article className="repeat-card table-builder-card" key={table.id}>
            <div className="repeat-card-head">
              <span className="repeat-index table-index">
                <Table2 size={15} />
              </span>
              <div className="repeat-card-heading">
                <strong>{table.title || `Table ${tableIndex + 1}`}</strong>
                <small>
                  {table.rows.length} rows · {table.columns.length} columns
                </small>
              </div>
              <IconButton
                label="Delete table"
                onClick={() =>
                  onUpdate((current) => ({
                    ...current,
                    tables: current.tables.filter((item) => item.id !== table.id),
                  }))
                }
              >
                <Trash2 size={15} />
              </IconButton>
            </div>
            <div className="table-config-fields">
              <Field label="Table title">
                <Input
                  className="field-control"
                  value={table.title}
                  onChange={(event) =>
                    updateTable(table.id, (item) => ({ ...item, title: event.target.value }))
                  }
                />
              </Field>
              <Field label="Header color">
                <div className="color-input-row">
                  <input
                    type="color"
                    className="color-input"
                    value={table.headerColor}
                    aria-label="Table header color"
                    onChange={(event) =>
                      updateTable(table.id, (item) => ({
                        ...item,
                        headerColor: event.target.value,
                      }))
                    }
                  />
                  <span>{table.headerColor}</span>
                </div>
              </Field>
              <Field label="Text color">
                <div className="color-input-row">
                  <input
                    type="color"
                    className="color-input"
                    value={table.textColor}
                    aria-label="Table text color"
                    onChange={(event) =>
                      updateTable(table.id, (item) => ({ ...item, textColor: event.target.value }))
                    }
                  />
                  <span>{table.textColor}</span>
                </div>
              </Field>
              <Field label="Font size">
                <select
                  className="field-control select-control"
                  value={table.fontSize}
                  onChange={(event) =>
                    updateTable(table.id, (item) => ({ ...item, fontSize: event.target.value }))
                  }
                >
                  <option value="11">11 px</option>
                  <option value="12">12 px</option>
                  <option value="13">13 px</option>
                  <option value="14">14 px</option>
                  <option value="16">16 px</option>
                </select>
              </Field>
              <Field label="Alignment">
                <select
                  className="field-control select-control"
                  value={table.alignment}
                  onChange={(event) =>
                    updateTable(table.id, (item) => ({
                      ...item,
                      alignment: event.target.value as ReportTable["alignment"],
                    }))
                  }
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </Field>
            </div>
            <div className="table-builder-toolbar">
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  updateTable(table.id, (item) => ({
                    ...item,
                    columns: [...item.columns, `Column ${item.columns.length + 1}`],
                    rows: item.rows.map((row) => [...row, ""]),
                  }))
                }
              >
                <Plus size={14} /> Column
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  updateTable(table.id, (item) => ({
                    ...item,
                    rows: [...item.rows, Array.from({ length: item.columns.length }, () => "")],
                  }))
                }
              >
                <Plus size={14} /> Row
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  updateTable(table.id, (item) => ({
                    ...item,
                    rows: [
                      ...item.rows,
                      [
                        "Total",
                        ...Array.from({ length: Math.max(item.columns.length - 1, 0) }, () => ""),
                      ],
                    ],
                  }))
                }
              >
                <Plus size={14} /> Total row
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  updateTable(table.id, (item) => ({ ...item, mergedHeader: !item.mergedHeader }))
                }
              >
                <span className="merge-symbol">▤</span>{" "}
                {table.mergedHeader ? "Unmerge header" : "Merge first two headers"}
              </Button>
            </div>
            <div className="editable-table-wrap">
              <table
                className="editable-table"
                style={
                  {
                    "--table-header": table.headerColor,
                    "--table-text": table.textColor,
                    fontSize: `${table.fontSize}px`,
                    textAlign: table.alignment,
                  } as CSSProperties
                }
              >
                <thead>
                  <tr>
                    {table.columns.map((column, columnIndex) =>
                      table.mergedHeader && columnIndex === 1 ? null : (
                        <th
                          key={`${table.id}-column-${columnIndex}`}
                          colSpan={table.mergedHeader && columnIndex === 0 ? 2 : 1}
                        >
                          <Input
                            aria-label={`Column heading ${columnIndex + 1}`}
                            className="table-cell-input table-header-input"
                            value={column}
                            onChange={(event) =>
                              updateTable(table.id, (item) => ({
                                ...item,
                                columns: item.columns.map((value, index) =>
                                  index === columnIndex ? event.target.value : value,
                                ),
                              }))
                            }
                          />
                          <span className="table-column-actions">
                            <IconButton
                              label="Move column left"
                              disabled={
                                columnIndex === 0 || (table.mergedHeader && columnIndex < 2)
                              }
                              onClick={() =>
                                updateTable(table.id, (item) => changeColumn(item, columnIndex, -1))
                              }
                            >
                              <ArrowLeft size={12} />
                            </IconButton>
                            <IconButton
                              label="Move column right"
                              disabled={
                                columnIndex === table.columns.length - 1 ||
                                (table.mergedHeader && columnIndex < 2)
                              }
                              onClick={() =>
                                updateTable(table.id, (item) => changeColumn(item, columnIndex, 1))
                              }
                            >
                              <ArrowRight size={12} />
                            </IconButton>
                            <IconButton
                              label="Delete column"
                              disabled={table.columns.length <= 1}
                              onClick={() =>
                                updateTable(table.id, (item) => ({
                                  ...item,
                                  columns: item.columns.filter(
                                    (_entry, index) => index !== columnIndex,
                                  ),
                                  rows: item.rows.map((row) =>
                                    row.filter((_cell, index) => index !== columnIndex),
                                  ),
                                }))
                              }
                            >
                              <X size={12} />
                            </IconButton>
                          </span>
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row, rowIndex) => (
                    <tr key={`${table.id}-row-${rowIndex}`}>
                      {table.columns.map((_column, columnIndex) => (
                        <td key={`${table.id}-${rowIndex}-${columnIndex}`}>
                          <Input
                            aria-label={`Row ${rowIndex + 1}, column ${columnIndex + 1}`}
                            className="table-cell-input"
                            value={row[columnIndex] ?? ""}
                            onChange={(event) =>
                              updateTable(table.id, (item) => ({
                                ...item,
                                rows: item.rows.map((currentRow, currentRowIndex) =>
                                  currentRowIndex === rowIndex
                                    ? currentRow.map((value, currentColumnIndex) =>
                                        currentColumnIndex === columnIndex
                                          ? event.target.value
                                          : value,
                                      )
                                    : currentRow,
                                ),
                              }))
                            }
                          />
                        </td>
                      ))}
                      <td className="table-row-controls">
                        <IconButton
                          label="Move row up"
                          disabled={rowIndex === 0}
                          onClick={() =>
                            updateTable(table.id, (item) => ({
                              ...item,
                              rows: moveItem(item.rows, rowIndex, -1),
                            }))
                          }
                        >
                          <ArrowUp size={13} />
                        </IconButton>
                        <IconButton
                          label="Move row down"
                          disabled={rowIndex === table.rows.length - 1}
                          onClick={() =>
                            updateTable(table.id, (item) => ({
                              ...item,
                              rows: moveItem(item.rows, rowIndex, 1),
                            }))
                          }
                        >
                          <ArrowDown size={13} />
                        </IconButton>
                        <IconButton
                          label="Delete row"
                          onClick={() =>
                            updateTable(table.id, (item) => ({
                              ...item,
                              rows: item.rows.filter((_entry, index) => index !== rowIndex),
                            }))
                          }
                        >
                          <X size={13} />
                        </IconButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-preview-label">
              <span>TABLE PREVIEW</span>
              <span>{table.columns.length} columns</span>
            </div>
            <table
              className="table-preview"
              style={
                {
                  "--table-header": table.headerColor,
                  "--table-text": table.textColor,
                  fontSize: `${table.fontSize}px`,
                  textAlign: table.alignment,
                } as CSSProperties
              }
            >
              <thead>
                <tr>
                  {table.columns.map((column, index) =>
                    table.mergedHeader && index === 1 ? null : (
                      <th key={index} colSpan={table.mergedHeader && index === 0 ? 2 : 1}>
                        {column}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {table.rows.slice(0, 3).map((row, index) => (
                  <tr key={index}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        ))}
      </div>
      {report.tables.length === 0 ? (
        <EmptyState
          title="No report tables added"
          action={
            <Button variant="outline" onClick={addTable}>
              <Plus size={15} /> Add a table
            </Button>
          }
        />
      ) : null}
    </div>
  );
}
