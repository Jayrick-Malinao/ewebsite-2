"use client";
import Link from "next/link";
import { useId, useState } from "react";
import Modal from "@/components/ui/Modal";
import { changeStaffStatus } from "@/features/users/actions";

export default function StaffActions({ id, name, status }: { id: number; name: string; status: string }) {
  const verb = status === "active" ? "Deactivate" : "Activate";
  const [confirming, setConfirming] = useState(false);
  const titleId = useId();
  return <>
    <details className="visit-actions"><summary aria-label={`More actions for ${name}`}>⋮</summary><div>
      <Link href={`/users/${id}/edit`}>Edit</Link>
      <button type="button" onClick={() => setConfirming(true)}>{verb}</button>
      <Link href={`/users/${id}/delete`}>Delete</Link>
    </div></details>
    <Modal open={confirming} titleId={titleId} onClose={() => setConfirming(false)}>
      <h2 id={titleId}>{verb} {name}&apos;s account?</h2>
      <p>
        {status === "active"
          ? "The account will lose access to the system until it is activated again."
          : "The account will regain access to the system."}
      </p>
      <form action={changeStaffStatus} className="visit-form-actions" onSubmit={() => setConfirming(false)}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="confirmed" value="yes" />
        <button type="button" className="ui-button ui-button--secondary" onClick={() => setConfirming(false)}>Cancel</button>
        <button type="submit" className={status === "active" ? "ui-button ui-button--danger" : "ui-button"}>{verb}</button>
      </form>
    </Modal>
  </>;
}