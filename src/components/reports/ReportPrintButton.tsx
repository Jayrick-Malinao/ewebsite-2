"use client";

export default function ReportPrintButton() {
  return (
    <button type="button" className="reports-button" onClick={() => window.print()}>
      Print / Save as PDF
    </button>
  );
}
