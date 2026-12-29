"use client";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useActionState } from "react";
import { deleteInventory } from "@/features/medical-inventory/actions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

export default function InventoryActions({ id, name }: { id: number; name: string }) {
  const [state, formAction, pending] = useActionState(deleteInventory, { message: "" });
  const gate = useConfirmGate();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return <>
    <details className="visit-actions"><summary aria-label={`More actions for ${name}`}>⋮</summary><div>
      <Link href={`/medical-inventories/${id}/edit`}>Edit</Link>
      <form ref={gate.formRef} action={formAction} onSubmit={gate.guard}><input type="hidden" name="id" value={id} /><input type="hidden" name="confirmed" defaultValue="" /><button disabled={pending} type="submit">{pending ? "Deleting..." : "Delete"}</button></form>
    </div></details>
    {mounted && createPortal(<ConfirmDialog open={gate.asking} title="Delete inventory item" message={`Delete "${name}"? Items with transaction history are retained or protected according to their expiry date.`} confirmLabel="Delete" danger onCancel={gate.cancel} onConfirm={gate.proceed} />, document.body)}
    {state.message && <p className="resident-field-error" role="alert">{state.message}</p>}
  </>;
}
