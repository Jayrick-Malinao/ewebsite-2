import type { ButtonHTMLAttributes, ComponentPropsWithRef, HTMLAttributes, SelectHTMLAttributes, TableHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger"; busy?: boolean };
export function Button({ variant = "primary", busy = false, className = "", disabled, ...props }: ButtonProps) {
  return <button {...props} className={`ui-button ui-button--${variant} ${className}`} disabled={disabled || busy} aria-busy={busy || undefined} />;
}

export function Input({ className = "", ...props }: ComponentPropsWithRef<"input">) {
  return <input {...props} className={`ui-input ${className}`} />;
}

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`ui-select ${className}`} />;
}

export function Textarea({ className = "", ...props }: ComponentPropsWithRef<"textarea">) {
  return <textarea {...props} className={`ui-textarea ${className}`} />;
}

export function Card({ className = "", ...props }: HTMLAttributes<HTMLElement>) {
  return <article {...props} className={`ui-card ${className}`} />;
}

export function Badge({ className = "", tone = "neutral", ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: "neutral" | "warning" | "danger" }) {
  return <span {...props} className={`ui-badge ui-badge--${tone} ${className}`} />;
}

export function Alert({ className = "", tone = "info", ...props }: HTMLAttributes<HTMLDivElement> & { tone?: "info" | "success" | "warning" | "error" }) {
  return <div {...props} role={tone === "error" ? "alert" : "status"} className={`ui-alert ui-alert--${tone} ${className}`} />;
}

export function Table({ className = "", label, ...props }: TableHTMLAttributes<HTMLTableElement> & { label: string }) {
  return <div className="ui-table-wrap" role="region" aria-label={label} tabIndex={0}><table {...props} className={`ui-table ${className}`} /></div>;
}
