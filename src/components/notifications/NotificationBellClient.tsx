"use client";

import { formatDateValue } from "@/lib/date-format";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { markAllNotificationsRead, markNotificationRead } from "@/features/notifications/actions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

type Item = { id: string; title: string; message: string; isUnread: boolean; createdAt: string | null };

function dateLabel(value: string | null, format: string): string {
  return formatDateValue(value, format, true);
}

export default function NotificationBellClient({ items, unread, dateFormat }: { items: Item[]; unread: number; dateFormat: string }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const gate = useConfirmGate();
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  useEffect(() => { setSearch(window.location.search.slice(1)); }, [pathname]);
  const returnTo = search ? `${pathname}?${search}` : pathname;
  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return <div className="notification-bell" ref={root}>
    <button type="button" className="notification-bell-trigger" aria-label="Notifications" aria-expanded={open} aria-controls="notification-bell-panel" onClick={() => setOpen(!open)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
      {unread > 0 && <span className="notification-bell-count">{unread > 99 ? "99+" : unread}</span>}
    </button>
    {open && <section id="notification-bell-panel" className="notification-bell-panel" aria-label="Recent notifications">
      <header><div><h3>Notifications</h3><p>{unread ? `${unread} unread notification${unread === 1 ? "" : "s"}` : "You're all caught up"}</p></div>
        {unread > 0 && <form ref={gate.formRef} action={markAllNotificationsRead} onSubmit={gate.guard}><input type="hidden" name="return_to" value={returnTo} /><button type="submit">Mark all read</button></form>}
      </header>
      <div className="notification-bell-list">
        {items.length ? items.map((item, index) => <article className={`notification-bell-item${item.isUnread ? " is-unread" : ""}${index === current ? " is-current" : ""}`} key={item.id}>
          <div className="notification-bell-item-heading"><strong>{item.title}</strong>{item.isUnread ? <form action={markNotificationRead}><input type="hidden" name="id" value={item.id} /><input type="hidden" name="return_to" value={returnTo} /><button type="submit" aria-label={`Mark ${item.title} as read`}>✓</button></form> : <small>Read</small>}</div>
          <p>{item.message}</p><small>{dateLabel(item.createdAt, dateFormat)} · {item.isUnread ? "Unread" : "Read"}</small>
        </article>) : <div className="notification-bell-empty"><strong>No notifications</strong><p>New alerts and updates will appear here.</p></div>}
      </div>
      {items.length > 0 && <div className="notification-bell-pagination"><button type="button" disabled={current === 0} onClick={() => setCurrent(current - 1)} aria-label="Previous notification">‹</button><span>{current + 1} of {items.length}</span><button type="button" disabled={current >= items.length - 1} onClick={() => setCurrent(current + 1)} aria-label="Next notification">›</button></div>}
      <Link className="notification-bell-view-all" href="/notifications" onClick={() => setOpen(false)}>View all notifications</Link>
    </section>}
    <ConfirmDialog open={gate.asking} title="Mark all as read" message="Mark all of your unread notifications as read?" confirmLabel="Mark all as read" onCancel={gate.cancel} onConfirm={gate.proceed} />
  </div>;
}
