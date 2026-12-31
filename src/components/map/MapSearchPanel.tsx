"use client";

import { useEffect, useRef, useState } from "react";

export type SearchOption = { label: string; value: string };

type Props = {
  options: SearchOption[];
  info: string | null;
  onSearch: (fromId: string, toId: string) => void;
  onClear: () => void;
  onClose: () => void;
};

export default function MapSearchPanel({ options, info, onSearch, onClear, onClose }: Props) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const resolve = (text: string) => options.find((o) => o.label === text.trim())?.value ?? null;
  const fromId = resolve(from);
  const toId = resolve(to);

  useEffect(() => {
    if (fromId && toId && fromId !== toId) onSearch(fromId, toId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromId, toId]);

  // Clicking anywhere outside the search box closes it. The search icon toggles it itself.
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest?.(".map-search-toggle")) return;
      onClose();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [onClose]);

  return (
    <div ref={panelRef} className="map-search-panel" role="dialog" aria-label="Search">
      <label className="map-search-field">
        <span className="map-search-dot is-from" aria-hidden="true" />
        <input list="map-place-from" placeholder="From: place or household head" value={from} onChange={(e) => setFrom(e.target.value)} />
      </label>
      <label className="map-search-field">
        <span className="map-search-dot is-to" aria-hidden="true" />
        <input list="map-place-to" placeholder="To: place or household head" value={to} onChange={(e) => setTo(e.target.value)} />
      </label>
      <datalist id="map-place-from">{options.map((o) => <option key={o.value} value={o.label} />)}</datalist>
      <datalist id="map-place-to">{options.map((o) => <option key={o.value} value={o.label} />)}</datalist>
      {info && <p className={`map-search-info${info.startsWith("No") ? " is-warn" : " is-ok"}`}>{info}</p>}
      <button type="button" className="map-search-clear" onClick={() => { setFrom(""); setTo(""); onClear(); }}>Clear</button>
    </div>
  );
}
