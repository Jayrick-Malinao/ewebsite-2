"use client";

import { Children, useEffect, useRef, type ReactNode } from "react";

type ToastTone = "success" | "error" | "warning" | "info" | "delete" | "loading";

export function ToastViewport({ children }: { children: ReactNode }) {
  if (Children.count(children) === 0) return null;

  return (
    <>
      <div className="ui-toast-backdrop" aria-hidden="true" />
      <div className="ui-toast-viewport" aria-live="polite" aria-relevant="additions">{children}</div>
    </>
  );
}

export function Toast({
  tone,
  message,
  onDismiss,
  duration = 6000,
}: {
  tone: ToastTone;
  message: string;
  onDismiss: () => void;
  duration?: number;
}) {
  const dismissRef = useRef(onDismiss);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  // Loading toasts stay until the caller dismisses them.
  useEffect(() => {
    if (tone === "loading") return;
    const timer = window.setTimeout(() => dismissRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [duration, tone]);

  return (
    <div className={`ui-toast ui-toast--${tone}`} role={tone === "error" ? "alert" : "status"} aria-busy={tone === "loading" || undefined}>
      <span className="ui-toast-message">{message}</span>
      <button type="button" className="ui-toast-close" aria-label="Dismiss notification" onClick={onDismiss}>×</button>
    </div>
  );
}
