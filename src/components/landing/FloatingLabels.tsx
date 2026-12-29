"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";

// Each label fades in at a random spot, stays briefly, fades out, then reappears elsewhere.
// Labels never share a module or a spot at the same time.
const MODULES = [
  { title: "Resident Records", description: "Resident information", icon: "resident" },
  { title: "Household Management", description: "Household information", icon: "household" },
  { title: "Health Records", description: "Health information", icon: "health" },
  { title: "Child Health", description: "Child health records", icon: "child" },
  { title: "Immunization Records", description: "Vaccination information", icon: "child" },
  { title: "Medical Inventory", description: "Medicine and supplies", icon: "health" },
  { title: "Analytics & Reports", description: "Data insights and reports", icon: "household" },
  { title: "Schedules & Events", description: "Community activities", icon: "child" },
  { title: "Announcements", description: "Updates and notifications", icon: "resident" },
] as const;

type Spot = { top?: string; bottom?: string; left?: string; right?: string; side: "left" | "right" | "center"; band: number };

const SPOTS: Spot[] = [
  { top: "4%", left: "-26px", side: "left", band: 8 },
  { top: "36%", left: "-30px", side: "left", band: 40 },
  { bottom: "8%", left: "-26px", side: "left", band: 88 },
  { top: "2%", right: "-26px", side: "right", band: 8 },
  { top: "38%", right: "-30px", side: "right", band: 40 },
  { bottom: "10%", right: "-26px", side: "right", band: 88 },
  { top: "-14px", left: "32%", side: "center", band: 0 },
  { bottom: "-14px", right: "30%", side: "center", band: 100 },
];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getReducedMotionPreference() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerReducedMotionPreference() {
  return false;
}

const ICONS: Record<string, ReactNode> = {
  resident: (<><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 8v6M23 11h-6" /></>),
  household: (<><path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" /><path d="M9 9v.01M9 13v.01M9 17v.01M15 13v.01M15 17v.01" /></>),
  health: (<path d="M8 3h8l4 4v14H4V3zM8 3v5h8V3M8 13h8M8 17h6" />),
  child: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v10M7 12h10" /></>),
};

type Slot = { spot: number; module: number; on: boolean };

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function freeIndex(pool: number[], taken: number[]) {
  const free = pool.filter((i) => !taken.includes(i));
  return free.length ? free[Math.floor(Math.random() * free.length)] : pool[0];
}

export default function FloatingLabels() {
  const reduceMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getReducedMotionPreference,
    getServerReducedMotionPreference
  );
  const [slots, setSlots] = useState<Slot[]>(() =>
    [0, 1, 2, 3].map((i) => ({ spot: i, module: i, on: false }))
  );

  useEffect(() => {
    const timers: number[] = [];

    if (reduceMotion) {
      return () => timers.forEach((t) => window.clearTimeout(t));
    }

    const showLabel = (index: number) => {
      setSlots((prev) => {
        const takenSpots = prev.filter((_, i) => i !== index && prev[i].on).map((s) => s.spot);
        const takenModules = prev.filter((_, i) => i !== index && prev[i].on).map((s) => s.module);
        const spotPool = SPOTS.map((_, i) => i).filter((i) => !takenSpots.includes(i));
        const next = prev.slice();
        next[index] = {
          spot: freeIndex(spotPool.length ? spotPool : SPOTS.map((_, i) => i), []),
          module: freeIndex(MODULES.map((_, i) => i), takenModules),
          on: true,
        };
        return next;
      });
      timers.push(window.setTimeout(() => hideLabel(index), rand(3200, 5600)));
    };

    const hideLabel = (index: number) => {
      setSlots((prev) => prev.map((s, i) => (i === index ? { ...s, on: false } : s)));
      timers.push(window.setTimeout(() => showLabel(index), rand(1800, 3800) + 900));
    };

    [0, 1, 2, 3].forEach((i) => timers.push(window.setTimeout(() => showLabel(i), rand(400, 3200))));

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reduceMotion]);

  return (
    <>
      {slots.map((slot, i) => {
        const spot = SPOTS[reduceMotion ? (i * 2) % SPOTS.length : slot.spot];
        const mod = MODULES[slot.module];
        const style: CSSProperties = {
          top: spot.top,
          bottom: spot.bottom,
          left: spot.left,
          right: spot.right,
        };
        return (
          <div
            key={i}
            className={`floating-label${reduceMotion || slot.on ? " is-on" : ""}`}
            style={style}
            aria-hidden="true"
          >
            <div className="floating-label-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {ICONS[mod.icon]}
              </svg>
            </div>
            <div>
              <strong>{mod.title}</strong>
              <small>{mod.description}</small>
            </div>
          </div>
        );
      })}
    </>
  );
}
