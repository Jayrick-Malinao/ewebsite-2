import type { ReactNode } from "react";
import type { InventoryCharts as ChartData } from "@/features/medical-inventory/chart-data";
import type { StockFlow } from "@/features/medical-inventory/chart-queries";
import type { StockInRecord, StockOutRecord } from "@/features/medical-inventory/records-queries";
import type { RecordItem } from "@/components/medical-inventory/InventoryRecordList";
import PagedRecordList from "@/components/medical-inventory/PagedRecordList";

const share = (value: number, max: number) => (max ? Math.round((value / max) * 100) : 0);
const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00.000Z`));

function CardHead({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return <div className="inv-card-head">
    <span className="households-icon" aria-hidden="true">{icon}</span>
    <div><h4>{title}</h4><p>{text}</p></div>
  </div>;
}

const svg = (children: ReactNode) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">{children}</svg>;

export default function InventoryCharts({ charts, flow, stockOut, stockIn }: {
  charts: ChartData;
  flow: StockFlow;
  stockOut: StockOutRecord[];
  stockIn: StockInRecord[];
}) {
  const { timeline, medicines, donut } = charts;
  const medicineMax = Math.max(1, ...medicines.map((item) => item.units));
  const flowMax = Math.max(1, ...flow.series.flatMap((item) => [item.received, item.released]));
  const expiredShare = share(donut.expired, donut.total);
  const warningEnd = expiredShare + share(donut.warning, donut.total);
  const donutBackground = donut.total
    ? `conic-gradient(#B42323 0% ${expiredShare}%, #E87928 ${expiredShare}% ${warningEnd}%, #168B70 ${warningEnd}% 100%)`
    : "conic-gradient(#dfece5 0% 100%)";

  const outItems: RecordItem[] = stockOut.map((record) => ({
    id: record.id,
    primary: record.resident_name,
    secondary: record.medicine_name,
    pill: `${record.quantity.toLocaleString("en-PH")} units`,
    tone: "warning",
    title: record.medicine_name,
    rows: [
      ["Received by", record.resident_name],
      ["Medicine", record.medicine_name],
      ["Quantity released", `${record.quantity.toLocaleString("en-PH")} units`],
      ["Purpose", record.purpose],
      ["Method", record.method],
      ["Released", record.released_at],
      ["Released by", record.released_by ?? "—"],
      ["Expiry date", record.expiry_date],
    ],
  }));

  const inItems: RecordItem[] = stockIn.map((record) => ({
    id: record.id,
    primary: record.medicine_name,
    secondary: `Expires ${record.expiry_date}`,
    pill: `${record.quantity.toLocaleString("en-PH")} units`,
    tone: "valid",
    title: record.medicine_name,
    rows: [
      ["Medicine", record.medicine_name],
      ["Expiry date", record.expiry_date],
      ["Current quantity", `${record.quantity.toLocaleString("en-PH")} units`],
      ["Date added", record.created_at],
    ],
  }));

  return <>
    <section className="resident-directory-card inventory-charts" aria-label="Inventory insights">
      <div className="resident-directory-heading"><div className="households-section-title">
        <span className="households-icon" aria-hidden="true">{svg(<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>)}</span>
        <div><h3>Inventory Insights</h3><p>Expiry, stock levels and stock movement at a glance.</p></div>
      </div></div>
      <div className="inventory-chart-grid">
        <article className="inventory-chart-card">
          <CardHead icon={svg(<><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>)} title="Expiry timeline" text="Units expiring in each of the next 12 months." />
          <div className="inv-box">
            <div className="inv-bars">{timeline.months.map((item) => <div className="inv-col" key={item.key} title={`${item.label}: ${item.warning} expiring soon, ${item.valid} valid`}>
              <div className="inv-stack"><span className="inv-valid" style={{ height: `${share(item.valid, timeline.max)}%` }} /><span className="inv-warning" style={{ height: `${share(item.warning, timeline.max)}%` }} /></div>
              <small>{item.label}</small>
            </div>)}</div>
          </div>
        </article>
        <article className="inventory-chart-card">
          <CardHead icon={svg(<><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8M12 13v8" /></>)} title="Stock by medicine" text="Total units per medicine. Orange means low stock." />
          <div className="inv-box">
            {medicines.length ? <div className="inv-hbars">{medicines.map((item) => <div className="inv-hbar" key={item.name} title={`${item.name}: ${item.units} units`}>
              <span>{item.name}</span><div className="inv-track"><i className={item.low ? "inv-warning" : "inv-valid"} style={{ width: `${share(item.units, medicineMax)}%` }} /></div><strong>{item.units.toLocaleString("en-PH")}</strong>
            </div>)}</div> : <p className="inv-empty">No stock to show.</p>}
          </div>
        </article>
        <article className="inventory-chart-card">
          <CardHead icon={svg(<><path d="M12 3v9h9" /><path d="M21 12a9 9 0 1 1-9-9" /></>)} title="Expiry status" text="Share of current units by status." />
          <div className="inv-box">
            <div className="inv-donut-wrap">
              <div className="inv-donut" style={{ background: donutBackground }} role="img" aria-label={`Expired ${donut.expired}, expiring soon ${donut.warning}, valid ${donut.valid} units`}><span>{donut.total.toLocaleString("en-PH")}<small>units</small></span></div>
              <ul className="inv-legend">
                <li><i className="inv-expired" />Expired <strong>{donut.expired.toLocaleString("en-PH")}</strong></li>
                <li><i className="inv-warning" />Expiring soon <strong>{donut.warning.toLocaleString("en-PH")}</strong></li>
                <li><i className="inv-valid" />Valid <strong>{donut.valid.toLocaleString("en-PH")}</strong></li>
              </ul>
            </div>
          </div>
        </article>
        <article className="inventory-chart-card inv-wide">
          <CardHead icon={svg(<><path d="M7 7h12l-3-3M17 17H5l3 3" /></>)} title="Stock in vs stock out" text="Units received and given out each month, last 12 months." />
          <div className="inv-pills"><span className="inv-pill inv-valid">Stock in</span><span className="inv-pill inv-warning">Stock out</span></div>
          <div className="inv-box">
            <div className="inv-bars inv-grouped">{flow.series.map((item) => <div className="inv-col" key={item.month} title={`${monthLabel(item.month)}: ${item.received} received, ${item.released} given out`}>
              <div className="inv-pair"><span className="inv-valid" style={{ height: `${share(item.received, flowMax)}%` }} /><span className="inv-warning" style={{ height: `${share(item.released, flowMax)}%` }} /></div>
              <small>{monthLabel(item.month)}</small>
            </div>)}</div>
          </div>
        </article>
      </div>
    </section>
    <div className="inventory-records">
      <div className="inventory-chart-grid">
        <article className="inventory-chart-card inv-wide">
          <CardHead icon={svg(<><path d="M4 7h16M4 12h16M4 17h10" /></>)} title="Stock out records" text="Latest medicine released to residents. Click a record for full details." />
          <div className="inv-box">
            <PagedRecordList items={outItems} emptyText="No stock has been released yet." pageSize={3} />
          </div>
        </article>
        <article className="inventory-chart-card inv-wide">
          <CardHead icon={svg(<><path d="M12 5v14M5 12h14" /></>)} title="Stock in records" text="Latest medicine added to the inventory. Click a record for full details." />
          <div className="inv-box">
            <PagedRecordList items={inItems} emptyText="No stock has been added yet." icon="medicine" pageSize={3} />
          </div>
        </article>
      </div>
    </div>
  </>;
}
