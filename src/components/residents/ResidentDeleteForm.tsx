"use client";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";
import { deleteResident } from "@/features/residents/actions";

export default function ResidentDeleteForm({ id, name }: { id: number; name: string }) {
  const gate = useConfirmGate();
  return (
    <>
      <form ref={gate.formRef} action={deleteResident.bind(null, id)} onSubmit={gate.guard}>
        <button type="submit" className="resident-action resident-action--delete">
          Delete
        </button>
      </form>
      <ConfirmDialog open={gate.asking} title="Delete resident record" message={`Delete the resident record for ${name}?`} confirmLabel="Delete" danger onCancel={gate.cancel} onConfirm={gate.proceed} />
    </>
  );
}
