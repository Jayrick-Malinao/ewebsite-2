"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export default function SearchClearLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="resident-button resident-button--secondary"
      onClick={(event) => {
        const form = event.currentTarget.closest("form");
        const input = form?.querySelector<HTMLInputElement>('input[name="search"]') ?? document.querySelector<HTMLInputElement>('input[name="search"]');
        if (input) input.value = "";
      }}
    >
      {children}
    </Link>
  );
}
