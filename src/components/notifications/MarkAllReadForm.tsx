"use client";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

export default function MarkAllReadForm({
  action,
  page,
}: {
  action: (formData: FormData) => Promise<void>;
  page: number;
}) {
  const gate = useConfirmGate();
  return <>
    <form ref={gate.formRef} action={action} onSubmit={gate.guard}>
      <input type="hidden" name="page" value={page} />
      <button className="resident-button resident-button--primary" type="submit">✓&nbsp; Mark all as read</button>
    </form>
    <ConfirmDialog open={gate.asking} title="Mark all as read" message="Mark all of your unread notifications as read?" confirmLabel="Mark all as read" onCancel={gate.cancel} onConfirm={gate.proceed} />
  </>;
}
