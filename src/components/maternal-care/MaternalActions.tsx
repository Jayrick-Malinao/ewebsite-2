"use client";
import Link from "next/link";
import { deleteMaternalRecord } from "@/features/maternal-care/actions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

export default function MaternalActions({ id }: { id: number }) {
  const gate = useConfirmGate();
  return <>
    <details className="visit-actions"><summary aria-label={`More actions for maternal care record ${id}`}>⋮</summary><div>
      <Link href={`/maternal-care/${id}`}>View</Link><Link href={`/maternal-care/${id}/edit`}>Edit</Link>
      <form ref={gate.formRef} action={deleteMaternalRecord} onSubmit={gate.guard}><input type="hidden" name="id" value={id} /><input type="hidden" name="confirmed" defaultValue="" /><button type="submit">Delete</button></form>
    </div></details>
    <ConfirmDialog open={gate.asking} title="Delete maternal care record" message={`Delete maternal care record #${id}?`} confirmLabel="Delete" danger onCancel={gate.cancel} onConfirm={gate.proceed} />
  </>;
}
