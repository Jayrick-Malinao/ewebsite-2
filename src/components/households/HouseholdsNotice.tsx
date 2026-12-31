"use client";

import "@/styles/design-system.css";
import { useEffect, useState } from "react";
import { Toast, ToastViewport } from "@/components/ui/Toast";
import { dismissHouseholdsNotice } from "@/features/households/actions";
import type { HouseholdsNotice as Notice } from "@/features/households/notice";

export default function HouseholdsNotice({ notice, persist }: { notice: Notice | null; persist: boolean }) {
  const [snapshot] = useState<Notice | null>(notice);
  const [visible, setVisible] = useState(snapshot !== null);

  useEffect(() => {
    if (persist) void dismissHouseholdsNotice();
  }, [persist]);

  if (!snapshot || !visible) return null;
  return (
    <ToastViewport>
      <Toast tone={snapshot.tone} message={snapshot.message} duration={3000} onDismiss={() => setVisible(false)} />
    </ToastViewport>
  );
}
