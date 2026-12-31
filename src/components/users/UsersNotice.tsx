"use client";

import { useEffect, useState } from "react";
import { Toast, ToastViewport } from "@/components/ui/Toast";
import { dismissUsersNotice } from "@/features/users/actions";
import type { UsersNotice as Notice } from "@/features/users/notice";

export default function UsersNotice({ notice, persist }: { notice: Notice | null; persist: boolean }) {
  const [snapshot] = useState<Notice | null>(notice);
  const [visible, setVisible] = useState(snapshot !== null);

  useEffect(() => {
    if (persist) void dismissUsersNotice();
  }, [persist]);

  if (!snapshot || !visible) return null;
  return (
    <ToastViewport>
      <Toast
        tone={snapshot.tone}
        message={snapshot.message}
        duration={3000}
        onDismiss={() => setVisible(false)}
      />
    </ToastViewport>
  );
}