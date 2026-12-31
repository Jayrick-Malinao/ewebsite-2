import type { ReactNode } from "react";

export type AuditIconName = "total" | "page" | "latest" | "filter" | "activity";

const paths: Record<AuditIconName, ReactNode> = {
  total: (<><path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" /></>),
  page: (<><path d="M6 2h9l5 5v15H6z" /><path d="M14 2v6h6" /></>),
  latest: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  filter: (<path d="M3 5h18l-7 8v6l-4 2v-8z" />),
  activity: (<path d="M3 12h4l3-7 4 14 3-7h4" />),
};

export default function AuditIcon({ name }: { name: AuditIconName }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
