"use client";

import { useEffect, useRef, useState } from "react";

// Columns shown by default. Any other column appears only when chosen in the filter.
const DEFAULT_VISIBLE: Partial<Record<string, string[]>> = {
  "maternal-care": ["resident_name", "pregnancy_status", "last_prenatal_visit", "prenatal_visit_count", "expected_delivery_date"],
  "child-health": ["resident_name", "assessment_date", "weight_kg", "height_cm", "nutritional_status", "deworming_status"],
};

type Column = { key: string; label: string };
type Row = Record<string, string | number | null>;
type PeriodOption = { value: string; label: string };

type Props = {
  slug: string;
  title: string;
  rangeLabel: string;
  columns: Column[];
  rows: Row[];
  hasDate: boolean;
  period: string;
  from: string;
  to: string;
  periods: readonly PeriodOption[];
  backHref: string;
};

const PAGE_SIZE = 8;

function cell(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

function csvEscape(value: unknown): string {
  let text = cell(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export default function ReportWorkbench(props: Props) {
  const { slug, title, rangeLabel, columns, rows, hasDate, period, from, to, periods, backHref } = props;

  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState<string[]>(() => {
    const keep = DEFAULT_VISIBLE[slug];
    return keep ? columns.filter((c) => !keep.includes(c.key)).map((c) => c.key) : [];
  });
  const [rowColumn, setRowColumn] = useState(columns[0]?.key ?? "");
  const [rowText, setRowText] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const visibleColumns = columns.filter((column) => !hidden.includes(column.key));
  const needle = rowText.trim().toLowerCase();
  const visibleRows = needle
    ? rows.filter((row) => cell(row[rowColumn]).toLowerCase().includes(needle))
    : rows;
  const activeCount = hidden.length + (needle ? 1 : 0);
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(visibleRows.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageRows = visibleRows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  function toggleColumn(key: string) {
    setHidden((current) => (current.includes(key) ? current.filter((k) => k !== key) : [...current, key]));
  }

  function resetFilters() {
    setHidden([]);
    setRowText("");
    setRowColumn(columns[0]?.key ?? "");
  }

  function exportCsv() {
    const lines = [
      visibleColumns.map((column) => csvEscape(column.label)).join(","),
      ...visibleRows.map((row) => visibleColumns.map((column) => csvEscape(row[column.key])).join(",")),
    ];
    const blob = new Blob([`\uFEFF${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slug}-report.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="reports-page-head">
        <div>
          <p className="reports-eyebrow">Documentation and record generation</p>
          <h2>{title}</h2>
          <p className="reports-subtitle">Filter, print or export this report.</p>
        </div>
        <div className="reports-head-actions reports-no-print">
          <a className="reports-button reports-button--ghost reports-back-link" href={backHref}>Back</a>
        </div>
      </div>

      <section className="resident-directory-card reports-card">
        <div className="reports-card-head">
          <span className="reports-card-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 19V5M10 19V9M16 19v-6M22 19H2" />
            </svg>
          </span>
          <div>
            <h3>{title}</h3>
            <p>{rangeLabel}</p>
          </div>
          <span className="reports-count-pill">{visibleRows.length} of {rows.length} records</span>
        </div>

        <div className="reports-card-bar reports-no-print">
          <div className="reports-filter-wrap" ref={wrapRef}>
            <button
              type="button"
              className="reports-button reports-button--ghost"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
            >
              Filter
            </button>
            {open && (
              <div className="reports-filter-panel" role="dialog" aria-label="Report filters">
                {hasDate && (
                  <form className="reports-filter-section" action={`/reports/${slug}`} method="get">
                    <h4>Date range</h4>
                    <select name="period" defaultValue={period}>
                      {periods.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                    <div className="reports-filter-dates">
                      <label>
                        From
                        <input type="date" name="from" defaultValue={from} />
                      </label>
                      <label>
                        To
                        <input type="date" name="to" defaultValue={to} />
                      </label>
                    </div>
                    <button type="submit" className="reports-button">Apply date range</button>
                  </form>
                )}

                <div className="reports-filter-section">
                  <h4>Columns</h4>
                  <div className="reports-filter-checks">
                    {columns.map((column) => (
                      <label key={column.key}>
                        <input
                          type="checkbox"
                          checked={!hidden.includes(column.key)}
                          onChange={() => toggleColumn(column.key)}
                        />
                        {column.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="reports-filter-section">
                  <h4>Rows</h4>
                  <div className="reports-filter-row">
                    <select value={rowColumn} onChange={(event) => setRowColumn(event.target.value)}>
                      {columns.map((column) => (
                        <option key={column.key} value={column.key}>{column.label}</option>
                      ))}
                    </select>
                    <input
                      type="search"
                      placeholder="Contains..."
                      value={rowText}
                      onChange={(event) => setRowText(event.target.value)}
                    />
                  </div>
                </div>

                <div className="reports-filter-footer">
                  <button type="button" className="reports-button reports-button--ghost" onClick={resetFilters}>
                    Reset
                  </button>
                  <button type="button" className="reports-button" onClick={() => setOpen(false)}>
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
          <button type="button" className="reports-button" onClick={() => window.print()}>
            Print / Save as PDF
          </button>
          <button type="button" className="reports-button reports-button--ghost" onClick={exportCsv}>
            Export CSV
          </button>
        </div>

        <div className="reports-printable">
          <div className="reports-print-only">
            <h2>{title}</h2>
            <p>{rangeLabel}</p>
          </div>
          <div className="reports-table-wrap reports-paged">
            <table className="households-table reports-table">
              <thead>
                <tr>
                  {visibleColumns.map((column) => (
                    <th key={column.key}>{column.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleColumns.length === 0 ? (
                  <tr>
                    <td className="reports-empty">Choose at least one column in Filter.</td>
                  </tr>
                ) : visibleRows.length === 0 ? (
                  <tr>
                    <td className="reports-empty" colSpan={visibleColumns.length}>No records match the current filters.</td>
                  </tr>
                ) : (
                  pageRows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {visibleColumns.map((column) => (
                        <td key={column.key}>{row[column.key] ?? "—"}</td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="reports-print-table">
            <table className="households-table reports-table">
              <thead>
                <tr>{visibleColumns.map((column) => <th key={column.key}>{column.label}</th>)}</tr>
              </thead>
              <tbody>
                {visibleRows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {visibleColumns.map((column) => <td key={column.key}>{row[column.key] ?? "—"}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {visibleRows.length > PAGE_SIZE && (
          <div className="reports-pager reports-no-print">
            <button type="button" className="reports-button reports-button--ghost" disabled={current <= 1} onClick={() => setPage(current - 1)}>Prev</button>
            <span>Page {current} of {totalPages}</span>
            <button type="button" className="reports-button reports-button--ghost" disabled={current >= totalPages} onClick={() => setPage(current + 1)}>Next</button>
          </div>
        )}
        <p className="reports-card-footer">Showing {visibleRows.length} of {rows.length} records.</p>
      </section>

    </>
  );
}
