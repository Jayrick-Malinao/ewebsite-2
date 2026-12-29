"use client";

import { useState, type ReactNode } from "react";

export default function PagedDirectory({ pages }: { pages: ReactNode[] }) {
  const [page, setPage] = useState(1);
  const total = Math.max(1, pages.length);
  const current = Math.min(page, total);

  return <>
    {pages[current - 1]}
    {pages.length > 1 && <div className="inv-pager">
      <button type="button" className="resident-button resident-button--secondary" onClick={() => setPage(Math.max(1, current - 1))} disabled={current === 1}>Prev</button>
      <span>Page {current} of {total}</span>
      <button type="button" className="resident-button resident-button--secondary" onClick={() => setPage(Math.min(total, current + 1))} disabled={current === total}>Next</button>
    </div>}
  </>;
}
