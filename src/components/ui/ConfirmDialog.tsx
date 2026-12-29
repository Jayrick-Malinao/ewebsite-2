"use client";

import "@/styles/danger-buttons.css";
import { useId } from "react";
import Modal from "@/components/ui/Modal";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  danger = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const titleId = useId();
  return <Modal open={open} titleId={titleId} onClose={onCancel}>
    <div className="ui-confirm">
      <h3 id={titleId}>{title}</h3>
      <p className="ui-confirm-message">{message}</p>
      <div className="ui-confirm-actions">
        <button type="button" className="resident-button resident-button--secondary" onClick={onCancel}>Cancel</button>
        <button type="button" className={danger || /delete/i.test(confirmLabel) ? "resident-button ui-confirm-danger" : "resident-button resident-button--primary"} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </div>
  </Modal>;
}
