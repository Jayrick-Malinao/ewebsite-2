"use client";
import Link from "next/link";
import { deleteHealthRecord } from "@/features/health-records/actions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

export default function RecordActions({ id }: { id: number }) {
  const gate = useConfirmGate();
  return <>
    <details className="visit-actions"><summary aria-label={`More actions for health record ${id}`}>⋮</summary><div>
      <Link href={`/health-records/${id}`}>View</Link><Link href={`/health-records/${id}/edit`}>Edit</Link>
      <form ref={gate.formRef} action={deleteHealthRecord} onSubmit={gate.guard}><input type="hidden" name="id" value={id} /><input type="hidden" name="confirmed" defaultValue="" /><button type="submit">Delete</button></form>
    </div></details>
    <ConfirmDialog open={gate.asking} title="Delete health record" message={`Delete health record #${id}?`} confirmLabel="Delete" danger onCancel={gate.cancel} onConfirm={gate.proceed} />
  </>;
}
