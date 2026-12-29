"use client";

import "@/styles/design-system.css";

import "@/styles/household-delete.css";
import { useId, useState } from "react";
import Modal from "@/components/ui/Modal";
import { deleteHousehold } from "@/features/households/actions";

type Props = { id: number; code: string; headName: string; className: string };

export default function HouseholdDeleteButton({ id, code, headName, className }: Props) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>Delete</button>
      <Modal open={open} titleId={titleId} onClose={() => setOpen(false)}>
        <div className="household-delete-confirm">
        <h2 id={titleId}>Delete this household?</h2>
        <p><strong>{code}</strong> · {headName}</p>
        <p>This permanently removes the household and everything registered under it.</p>
        <p>This cannot be undone.</p>
        <form action={deleteHousehold} className="visit-form-actions">
          <input type="hidden" name="id" value={id} />
          <button type="button" className="resident-button resident-button--secondary" onClick={() => setOpen(false)}>Cancel</button>
          <button type="submit" className="resident-button households-danger-button">Delete</button>
        </form>
        </div>
      </Modal>
    </>
  );
}
