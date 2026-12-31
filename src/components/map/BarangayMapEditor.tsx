"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import MapLibrary from "./MapLibrary";
import type { CatalogItem } from "@/lib/map/catalog";

const BarangayMap = dynamic(() => import("./BarangayMap"), {
  ssr: false,
  loading: () => <div className="map-canvas-loading">Loading map...</div>,
});

export default function BarangayMapEditor() {
  const [picked, setPicked] = useState<CatalogItem | null>(null);

  return (
    <div className="map-workspace">
      <MapLibrary selected={picked?.name ?? null} onPick={(item) => setPicked((prev) => (prev?.name === item.name ? null : item))} />
      <BarangayMap picked={picked} />
    </div>
  );
}
