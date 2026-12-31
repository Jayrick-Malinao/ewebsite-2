"use client";

export default function CloseDetailsButton() {
  return <button
    type="button"
    className="notification-close"
    aria-label="Close details"
    onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
  >×</button>;
}
