"use client";

import { useEffect, useState } from "react";

export type Household = {
  id: number;
  household_code: string;
  household_head_name: string;
  address: string;
};

type Props = {
  takenIds: number[];
  currentOwnerId?: number;
  currentOwnerName?: string;
  onSelect: (h: Household) => void;
  onClear: () => void;
  onClose: () => void;
};

export default function HouseOwnerPanel({ takenIds, currentOwnerId, currentOwnerName, onSelect, onClear, onClose }: Props) {
  const [rows, setRows] = useState<Household[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/barangay-map/households", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("load failed"))))
      .then((data) => {
        if (!cancelled) setRows(data.households as Household[]);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load households.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const taken = new Set(takenIds);
  const q = query.trim().toLowerCase();
  const shown = (rows ?? []).filter((h) => {
    if (taken.has(h.id) && h.id !== currentOwnerId) return false;
    if (!q) return true;
    return h.household_head_name.toLowerCase().includes(q) || h.household_code.toLowerCase().includes(q);
  });

  return (
    <div className="map-owner-panel" role="dialog" aria-label="Choose house owner">
      <div className="map-owner-head">
        <strong>House owner</strong>
        <button type="button" className="map-owner-x" onClick={onClose} aria-label="Close">×</button>
      </div>
      <p className="map-owner-current">{currentOwnerName ? `Owner: ${currentOwnerName}` : "No owner yet"}</p>
      <input
        className="map-owner-search"
        placeholder="Search household head"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="map-owner-list">
        {error && <p className="map-owner-empty">{error}</p>}
        {!rows && !error && <p className="map-owner-empty">Loading households...</p>}
        {rows && shown.length === 0 && <p className="map-owner-empty">No households available.</p>}
        {shown.map((h) => (
          <button
            type="button"
            key={h.id}
            className={`map-owner-row${h.id === currentOwnerId ? " is-current" : ""}`}
            onClick={() => onSelect(h)}
          >
            <span className="map-owner-avatar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
            </span>
            <span className="map-owner-text">
              <span className="map-owner-name">{h.household_head_name}</span>
              <span className="map-owner-code">{h.household_code}</span>
            </span>
          </button>
        ))}
      </div>
      {currentOwnerId !== undefined && (
        <button type="button" className="map-owner-clear" onClick={onClear}>Remove owner</button>
      )}
    </div>
  );
}
