import Link from "next/link";
import StockOutForm from "@/components/medical-inventory/StockOutForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireInventoryAccess } from "@/features/medical-inventory/access";
import { getStockOutOptions } from "@/features/medical-inventory/queries";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function StockOutPage() {
  const session = await requireInventoryAccess();
  const { available, expired, residents } = await getStockOutOptions(manilaToday());
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Stock Out" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Release Medicine Stock</h2><p>Record medicine handed directly to a resident.</p></div><Link href="/medical-inventories" className="resident-button resident-button--secondary">Back to Inventory</Link></div>
    <StockOutForm available={available} expired={expired} residents={residents} releasedBy={session.name} />
  </main></div>;
}
