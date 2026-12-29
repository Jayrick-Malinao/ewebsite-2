"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function Modal({ open, titleId, onClose, children }: { open: boolean; titleId: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      document.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((menu) => { if (!menu.contains(dialog)) menu.removeAttribute("open"); });
      dialog.showModal();
      const style = dialog.style;
      style.setProperty("position", "fixed", "important");
      style.setProperty("top", "0", "important");
      style.setProperty("right", "0", "important");
      style.setProperty("bottom", "0", "important");
      style.setProperty("left", "0", "important");
      style.setProperty("margin", "auto", "important");
      style.setProperty("width", "fit-content", "important");
      style.setProperty("height", "fit-content", "important");
      style.setProperty("max-width", "calc(100vw - 2rem)", "important");
      style.setProperty("max-height", "calc(100vh - 2rem)", "important");
      style.setProperty("transform", "none", "important");
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);
  return <dialog ref={ref} className="ui-dialog" aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose(); }} onClose={() => { if (open) onClose(); }}>{children}</dialog>;
}
