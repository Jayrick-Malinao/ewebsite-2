import Link from "next/link";
import { notFound } from "next/navigation";
import InventoryForm from "@/components/medical-inventory/InventoryForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireInventoryAccess } from "@/features/medical-inventory/access";
import { getInventoryItem } from "@/features/medical-inventory/queries";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function EditInventoryPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireInventoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const item = await getInventoryItem(id);
  if (!item) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Edit Inventory" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Edit Medical Inventory</h2><p>Update medicine stock details.</p></div><Link href="/medical-inventories" className="resident-button resident-button--secondary">Back to Inventory</Link></div>
    <InventoryForm mode="edit" id={id} today={manilaToday()} initial={{ medicine_name: item.medicine_name, expiry_date: item.expiry_date, quantity: String(item.quantity) }} />
  </main></div>;
}
