import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import SearchClearLink from "@/components/ui/SearchClearLink";
import ResidentSearchInput from "@/components/residents/ResidentSearchInput";
import { suggestMedicineNames } from "@/features/medical-inventory/suggestions";
import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import InventoryActions from "@/components/medical-inventory/InventoryActions";
import PagedDirectory from "@/components/medical-inventory/PagedDirectory";
import { inventoryExpiry } from "@/features/medical-inventory/expiry";
import { LOW_STOCK_THRESHOLD } from "@/features/medical-inventory/stock";
import { buildInventoryCharts } from "@/features/medical-inventory/chart-data";
import { getInventoryStockFlow } from "@/features/medical-inventory/chart-queries";
import { getStockInRecords, getStockOutRecords } from "@/features/medical-inventory/records-queries";
import InventoryCharts from "@/components/medical-inventory/InventoryCharts";
import { getMedicalInventory } from "@/features/medical-inventory/queries";
import { manilaToday } from "@/lib/dates";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "@/styles/health-visits.css";

export const metadata: Metadata = { title: "Medical Inventory | Barangay Esperanza Health Center" };

const STATUS_FILTERS = ["all", "expired", "warning", "valid"];

function dateLabel(value: string | null, format: string): string {
  return formatDateValue(value, format);
}

function daysLabel(days: number): string {
  const count = Math.abs(days);
  if (days === 0) return "Expired today";
  return days < 0 ? `Expired ${count} ${count === 1 ? "day" : "days"} ago` : `${count} ${count === 1 ? "day" : "days"} remaining`;
}

export default async function MedicalInventoryPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  const dateFormat = await getDateFormat();
  if (!session) redirect("/login");
  if (session.role !== "System Administrator" && session.role !== "Health Worker") redirect(homeForRole(session.role));
  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search.trim().slice(0, 255) : "";
  const rawStatus = typeof params.status === "string" ? params.status : "all";
  const status = STATUS_FILTERS.includes(rawStatus) ? rawStatus : "all";
  const today = manilaToday();
  const inventories = (await getMedicalInventory()).map((row) => ({ ...row, expiry: inventoryExpiry(row.expiry_date, today) }));
  const expired = inventories.filter((row) => row.expiry.days <= 0);
  const unexpired = inventories.filter((row) => row.expiry.days > 0);
  const expiredQuantity = expired.reduce((sum, row) => sum + Number(row.quantity), 0);
  const unexpiredQuantity = unexpired.reduce((sum, row) => sum + Number(row.quantity), 0);
  const total = expiredQuantity + unexpiredQuantity;
  const expiredPercent = total ? Math.round(expiredQuantity / total * 100) : 0;
  const unexpiredPercent = total ? Math.round(unexpiredQuantity / total * 100) : 0;

  const term = search.toLowerCase();
  const visible = inventories.filter((row) =>
    (!term || row.medicine_name.toLowerCase().includes(term)) && (status === "all" || row.expiry.tone === status));
  const filtered = search !== "" || status !== "all";
  const charts = buildInventoryCharts(inventories, today);
  const flow = await getInventoryStockFlow(today);
  const stockOut = await getStockOutRecords();
  const stockIn = await getStockInRecords();

  return <div className="resident-route pilot-admin">
    <ResidentsHeader name={session.name} role={session.role} title="Medical Inventory" />
    <main className="resident-page">
      <div className="resident-page-heading households-heading">
        <div><p className="resident-eyebrow">Medical Inventory</p><h2>Inventory Records</h2><p>Monitor available stock and expiry dates of medicines, vaccines, and medical supplies.</p></div>
        <div className="inventory-heading-actions"><Link href="/medical-inventories/create" className="resident-button resident-button--primary">+&nbsp; Stock In</Link><Link href="/medical-inventories/stock-out" className="resident-button resident-button--secondary">Stock Out</Link></div>
      </div>
      <section className="households-search inventory-summary">
        <div className="inventory-summary-title"><div><h3>Quantity by expiry status</h3><p>Totals are calculated from current inventory quantities.</p></div><strong>Total: {total.toLocaleString("en-PH")} units</strong></div>
                <div className="inventory-progress-grid">
          {[{ label: "Stock", quantity: unexpiredQuantity, percent: unexpiredPercent, tone: "unexpired" }, { label: "Expired", quantity: expiredQuantity, percent: expiredPercent, tone: "expired" }].map((item) => <div className={`inv-status-card is-${item.tone}`} key={item.label}>
            <span className="inv-status-icon" aria-hidden="true">{item.tone === "expired"
              ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
              : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8M12 13v8" /></svg>}</span>
            <div className="inv-status-body">
              <div className="inventory-progress-label"><strong>{item.label}</strong><strong className={item.tone === "expired" ? "inventory-expired-text" : undefined}>{item.quantity.toLocaleString("en-PH")} units</strong></div>
              <progress className={`inventory-progress is-${item.tone}`} max={100} value={item.percent} aria-label={`${item.label}: ${item.percent}%`} />
              <small>{item.percent}% of total quantity</small>
            </div>
          </div>)}
        </div>
      </section>
      <InventoryCharts charts={charts} flow={flow} stockOut={stockOut} stockIn={stockIn} />
      <section className="resident-directory-card households-directory">
        <div className="resident-directory-heading"><div className="households-section-title"><span className="households-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8M12 13v8" /></svg></span><div><h3>Medical Stock Directory</h3><p>Registered medical inventory items and current status.</p></div></div><span className="households-count">{visible.length} {visible.length === 1 ? "Item" : "Items"}</span></div>
        <form method="get" action="/medical-inventories" className="inventory-filter">
          <ResidentSearchInput defaultValue={search} suggest={suggestMedicineNames} placeholder="Search medicine name..." label="Search medicine" />
          <button type="submit" name="status" value={status} className="resident-button resident-button--primary">Search</button>
          <details className="inventory-filter-menu">
            <summary className="resident-button resident-button--primary">Filter</summary>
            <div className="inventory-filter-panel" role="menu" aria-label="Filter by expiry status">
              {[["all", "All statuses"], ["expired", "Expired"], ["warning", "Expiring soon"], ["valid", "Valid"]].map(([value, label]) => <button type="submit" name="status" value={value} key={value} role="menuitem" className={`inventory-filter-option${status === value ? " is-active" : ""}`}>{label}</button>)}
            </div>
          </details>
          {(search || filtered) && <SearchClearLink href="/medical-inventories">Clear</SearchClearLink>}
        </form>
        {[{ key: "expired", title: "Expired medicine", rows: visible.filter((row) => row.expiry.days <= 0) }, { key: "unexpired", title: "Unexpired medicine", rows: visible.filter((row) => row.expiry.days > 0) }].filter((group) => group.rows.length > 0).map((group) => <div className={`inventory-group-card is-${group.key}`} key={group.key}>
          <h4 className="inventory-group-title">{group.title}<span>{group.rows.length} {group.rows.length === 1 ? "item" : "items"}</span></h4>
          <PagedDirectory pages={Array.from({ length: Math.max(1, Math.ceil(group.rows.length / 3)) }, (_, pageIndex) => group.rows.slice(pageIndex * 3, pageIndex * 3 + 3)).map((slice, sliceIndex) => <Fragment key={sliceIndex}>
            <div className="health-table-scroll"><table className="households-table inventory-table"><thead><tr><th>Medicine Name</th><th>Expiry Date</th><th>Quantity</th><th>Status</th><th><span className="household-sr-only">Actions</span></th></tr></thead><tbody>
              {slice.map((row) => <tr key={row.id}><td><strong>{row.medicine_name}</strong><small className="health-secondary">Added {dateLabel(row.created_date, dateFormat)}</small></td><td><strong>{dateLabel(row.expiry_date, dateFormat)}</strong><small className={`health-secondary${row.expiry.days <= 0 ? " inventory-expired-text" : ""}`}>{daysLabel(row.expiry.days)}</small></td><td>{Number(row.quantity).toLocaleString("en-PH")} units</td><td><span className={`inventory-badge is-${row.expiry.tone}`}>{row.expiry.label}</span>{Number(row.quantity) <= LOW_STOCK_THRESHOLD && <span className="inventory-badge is-low">Low stock</span>}</td><td><InventoryActions id={row.id} name={row.medicine_name} /></td></tr>)}
            </tbody></table></div>
            <div className="health-mobile-list">{slice.map((row) => <article className="health-mobile-card inventory-mobile-card" key={row.id}><strong>{row.medicine_name}</strong><p><span className={`inventory-badge is-${row.expiry.tone}`}>{row.expiry.label}</span>{Number(row.quantity) <= LOW_STOCK_THRESHOLD && <span className="inventory-badge is-low">Low stock</span>}</p><div className="health-mobile-details"><p><b>Expiry date:</b> {dateLabel(row.expiry_date, dateFormat)}</p><p><b>Quantity:</b> {Number(row.quantity).toLocaleString("en-PH")} units</p><p>{daysLabel(row.expiry.days)}</p><InventoryActions id={row.id} name={row.medicine_name} /></div></article>)}</div>
          </Fragment>)} />
        </div>)}
        {visible.length === 0 && <div className="program-empty">{inventories.length === 0 ? "No inventory items found." : "No inventory items match your search or filter."}</div>}
        {visible.length > 0 && <div className="inventory-footer">{filtered ? `Showing ${visible.length} of ${inventories.length} inventory items.` : `Showing ${inventories.length} ${inventories.length === 1 ? "inventory item" : "inventory items"}.`}</div>}
      </section>
    </main>
  </div>;
}
