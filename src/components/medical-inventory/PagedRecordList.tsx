"use client";

import { useState, type ComponentProps } from "react";
import InventoryRecordList, { type RecordItem } from "@/components/medical-inventory/InventoryRecordList";

type Icon = ComponentProps<typeof InventoryRecordList>["icon"];

export default function PagedRecordList({ items, emptyText, icon, pageSize = 3 }: {
  items: RecordItem[];
  emptyText: string;
  icon?: Icon;
  pageSize?: number;
}) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(page, pages);
  const start = (current - 1) * pageSize;
  const visible = items.slice(start, start + pageSize);

  return <div className="inv-paged">
    <InventoryRecordList items={visible} emptyText={emptyText} icon={icon} />
    {items.length > pageSize && <div className="inv-pager">
      <button type="button" className="resident-button resident-button--secondary" onClick={() => setPage(Math.max(1, current - 1))} disabled={current === 1}>Prev</button>
      <span>Page {current} of {pages}</span>
      <button type="button" className="resident-button resident-button--secondary" onClick={() => setPage(Math.min(pages, current + 1))} disabled={current === pages}>Next</button>
    </div>}
  </div>;
}
