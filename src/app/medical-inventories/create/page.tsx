import Link from "next/link";
import InventoryForm from "@/components/medical-inventory/InventoryForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireInventoryAccess } from "@/features/medical-inventory/access";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function CreateInventoryPage() {
  const session = await requireInventoryAccess();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Stock In" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Add Medical Inventory</h2><p>Register a new medicine stock.</p></div><Link href="/medical-inventories" className="resident-button resident-button--secondary">Back to Inventory</Link></div>
    <InventoryForm mode="create" today={manilaToday()} initial={{ medicine_name: "", expiry_date: "", quantity: "" }} />
  </main></div>;
}
