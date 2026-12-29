"use client";

import Link from "next/link";
import { deleteHealthVisit } from "@/features/health-visits/actions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

export default function VisitActions({ id }: { id: number }) {
  const gate = useConfirmGate();
  return <>
    <details className="visit-actions"><summary aria-label={`More actions for health visit ${id}`}>⋮</summary><div>
      <Link href={`/health-visits/${id}`}>View</Link>
      <Link href={`/health-visits/${id}/edit`}>Edit</Link>
      <form ref={gate.formRef} action={deleteHealthVisit} onSubmit={gate.guard}><input type="hidden" name="id" value={id} /><input type="hidden" name="confirmed" defaultValue="" /><button type="submit">Delete</button></form>
    </div></details>
    <ConfirmDialog open={gate.asking} title="Delete health visit" message={`Delete health visit #${id}?`} confirmLabel="Delete" danger onCancel={gate.cancel} onConfirm={gate.proceed} />
  </>;
}
