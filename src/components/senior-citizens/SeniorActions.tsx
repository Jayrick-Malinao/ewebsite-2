"use client";
import { deleteSenior } from "@/features/senior-citizens/actions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

export default function SeniorActions({ id }: { id: number }) {
  const gate = useConfirmGate();
  return <>
    <details className="visit-actions"><summary aria-label={`More actions for senior record ${id}`}>⋮</summary><div>
      <form ref={gate.formRef} action={deleteSenior} onSubmit={gate.guard}><input type="hidden" name="id" value={id} /><input type="hidden" name="confirmed" defaultValue="" /><button type="submit">Delete</button></form>
    </div></details>
    <ConfirmDialog open={gate.asking} title="Delete senior citizen record" message={`Delete senior citizen record #${id}? The resident record will remain.`} confirmLabel="Delete" danger onCancel={gate.cancel} onConfirm={gate.proceed} />
  </>;
}
