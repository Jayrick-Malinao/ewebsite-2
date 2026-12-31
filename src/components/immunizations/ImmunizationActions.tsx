"use client";
import Link from "next/link";
import { deleteImmunization } from "@/features/immunizations/actions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

export default function ImmunizationActions({ id }: { id: number }) {
  const gate = useConfirmGate();
  return <>
    <details className="visit-actions"><summary aria-label={`More actions for immunization ${id}`}>⋮</summary><div>
      <Link href={`/immunizations/${id}`}>View</Link><Link href={`/immunizations/${id}/edit`}>Edit</Link>
      <form ref={gate.formRef} action={deleteImmunization} onSubmit={gate.guard}><input type="hidden" name="id" value={id} /><input type="hidden" name="confirmed" defaultValue="" /><button type="submit">Delete</button></form>
    </div></details>
    <ConfirmDialog open={gate.asking} title="Delete immunization record" message={`Delete immunization record #${id}?`} confirmLabel="Delete" danger onCancel={gate.cancel} onConfirm={gate.proceed} />
  </>;
}
