"use client";
import Link from "next/link";
import { deleteChildRecord } from "@/features/child-health/actions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

export default function ChildHealthActions({ id }: { id: number }) {
  const gate = useConfirmGate();
  return <>
    <details className="visit-actions"><summary aria-label={`More actions for child health record ${id}`}>⋮</summary><div>
      <Link href={`/child-health/${id}`}>View</Link><Link href={`/child-health/${id}/edit`}>Edit</Link>
      <form ref={gate.formRef} action={deleteChildRecord} onSubmit={gate.guard}><input type="hidden" name="id" value={id} /><input type="hidden" name="confirmed" defaultValue="" /><button type="submit">Delete</button></form>
    </div></details>
    <ConfirmDialog open={gate.asking} title="Delete child health record" message={`Delete child health record #${id}?`} confirmLabel="Delete" danger onCancel={gate.cancel} onConfirm={gate.proceed} />
  </>;
}
