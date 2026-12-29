"use client";

import { useId, useState } from "react";
import Modal from "@/components/ui/Modal";

export type RecordItem = {
  id: number;
  primary: string;
  secondary: string;
  pill: string;
  tone: "warning" | "valid";
  title: string;
  rows: [string, string][];
};

const personIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </svg>
);

const medicineIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <rect x="2.5" y="9" width="19" height="6" rx="3" transform="rotate(-45 12 12)" />
    <path d="M9.5 9.5l5 5" />
  </svg>
);

export default function InventoryRecordList({ items, emptyText, icon = "person" }: {
  items: RecordItem[];
  emptyText: string;
  icon?: "person" | "medicine";
}) {
  const [selected, setSelected] = useState<RecordItem | null>(null);
  const titleId = useId();

  if (!items.length) return <p className="inv-empty">{emptyText}</p>;

  return <>
    <ul className="inv-records">
      {items.map((item) => <li key={item.id}>
        <button type="button" className="inv-record-card" onClick={() => setSelected(item)} aria-label={`View details for ${item.primary}`}>
          <span className="inv-record-icon" aria-hidden="true">{icon === "medicine" ? medicineIcon : personIcon}</span>
          <span className="inv-record-text"><strong>{item.primary}</strong><small>{item.secondary}</small></span>
          <span className={`inv-pill inv-${item.tone}`}>{item.pill}</span>
        </button>
      </li>)}
    </ul>
    <Modal open={selected !== null} titleId={titleId} onClose={() => setSelected(null)}>
      {selected && <div className="ui-confirm ui-record-dialog">
        <div className="inv-record-dialog-head">
          <h3 id={titleId}>{selected.title}</h3>
          <button type="button" className="inv-record-close" aria-label="Close details" onClick={() => setSelected(null)}>×</button>
        </div>
        <dl className="inv-record-dialog-rows">
          {selected.rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>}
    </Modal>
  </>;
}
