"use client";

import { useEffect, useState } from "react";

type Member = {
  id: number;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  suffix: string | null;
  relationship_to_head: string | null;
  is_household_head: number | boolean;
  gender: string | null;
};

type Detail = {
  household: { id: number; household_code: string; household_head_name: string; address: string; contact_number: string | null };
  members: Member[];
};

const personIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </svg>
);

export default function HouseMembersPanel({ householdId, onClose }: { householdId: number; onClose: () => void }) {
  const [data, setData] = useState<Detail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/barangay-map/households/${householdId}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("load failed"))))
      .then((d: Detail) => {
        if (!cancelled) setData(d);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load family members.");
      });
    return () => {
      cancelled = true;
    };
  }, [householdId]);

  const fullName = (m: Member) => [m.first_name, m.middle_name, m.last_name, m.suffix].filter(Boolean).join(" ");

  return (
    <div className="map-owner-panel map-members-panel" role="dialog" aria-label="Household members">
      <div className="map-owner-head">
        <strong>Household</strong>
        <button type="button" className="map-owner-x" onClick={onClose} aria-label="Close">×</button>
      </div>
      {error && <p className="map-owner-empty">{error}</p>}
      {!data && !error && <p className="map-owner-empty">Loading...</p>}
      {data && (
        <>
          <div className="map-members-head">
            <span className="map-owner-name">{data.household.household_head_name}</span>
            <span className="map-owner-code">{data.household.household_code}</span>
            <span className="map-owner-code">{data.household.address}</span>
          </div>
          <p className="map-owner-current">Family members ({data.members.length})</p>
          <div className="map-owner-list">
            {data.members.length === 0 && <p className="map-owner-empty">No family members recorded.</p>}
            {data.members.map((m) => (
              <div key={m.id} className="map-member-card">
                <span className="map-member-avatar" aria-hidden="true">{personIcon}</span>
                <span className="map-member-text">
                  <strong>{fullName(m)}</strong>
                  {m.gender && <small>{m.gender}</small>}
                </span>
                <span className="map-member-pill">
                  {Boolean(m.is_household_head) ? "Head" : m.relationship_to_head ?? "Member"}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
