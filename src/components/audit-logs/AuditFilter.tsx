"use client";

import { useEffect, useState, type ReactNode } from "react";
import AuditIcon from "@/components/audit-logs/AuditIcon";

export default function AuditFilter({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="audit-filter">
      <button type="button" className="reports-button reports-button--primary" aria-expanded={open} onClick={() => setOpen(true)}>
        <AuditIcon name="filter" />Filter
      </button>
      {open && (
        <div className="audit-filter-panel" role="dialog" aria-modal="true" aria-label="Filter audit logs">
          <button type="button" className="audit-filter-close" aria-label="Close filter" onClick={() => setOpen(false)}>✕</button>
          {children}
        </div>
      )}
    </div>
  );
}
