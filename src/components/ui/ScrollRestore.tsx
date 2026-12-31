"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const STORAGE_KEY = "ewebsite-scroll-restore";
const MAX_AGE_MS = 10000;

type Saved = { path: string; windowY: number; panelY: number; at: number };

function dashPanel(): HTMLElement | null {
  return document.querySelector<HTMLElement>(".dash-content");
}

/* Remember where the user was before a submit or a click that stays on the same page */
function savePosition(): void {
  try {
    const data: Saved = {
      path: window.location.pathname,
      windowY: window.scrollY,
      panelY: dashPanel()?.scrollTop ?? 0,
      at: Date.now(),
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable: keep the default browser behaviour */
  }
}

/* Put the user back where they were, only when the page did not change */
function restorePosition(pathname: string): void {
  let saved: Saved | null = null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    saved = raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return;
  }
  if (!saved || saved.path !== pathname || Date.now() - saved.at > MAX_AGE_MS) return;

  let attempts = 0;
  const apply = () => {
    const panel = dashPanel();
    window.scrollTo(0, saved.windowY);
    if (panel) panel.scrollTop = saved.panelY;
    attempts += 1;
    const ready = document.documentElement.scrollHeight >= saved.windowY + window.innerHeight;
    if (!ready && attempts < 30) requestAnimationFrame(apply);
  };
  requestAnimationFrame(apply);
}

function ScrollRestoreInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const onSubmit = () => savePosition();
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      const element = event.target as Element | null;
      const link = element?.closest?.("a[href]") as HTMLAnchorElement | null | undefined;
      if (!link || link.target === "_blank") return;
      const url = new URL(link.href, window.location.href);
      if (url.origin === window.location.origin && url.pathname === window.location.pathname) savePosition();
    };
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  useEffect(() => {
    restorePosition(pathname);
  }, [pathname, searchParams]);

  return null;
}

export default function ScrollRestore() {
  return (
    <Suspense fallback={null}>
      <ScrollRestoreInner />
    </Suspense>
  );
}
