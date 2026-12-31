"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { CATALOG_GROUPS, type CatalogItem } from "@/lib/map/catalog";

// Konva needs the browser, so the thumbnails load on the client only.
const MapThumb = dynamic(() => import("./MapThumb"), {
  ssr: false,
  loading: () => <span className="map-library-thumb-loading" />,
});

type Props = {
  selected?: string | null;
  onPick?: (item: CatalogItem) => void;
};

export default function MapLibrary({ selected = null, onPick }: Props) {
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_GROUPS
      .map((g) => ({ ...g, items: g.items.filter((i) => !q || i.name.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length > 0);
  }, [query]);

  return (
    <section className="map-library">
      <input
        className="map-library-search"
        type="search"
        placeholder="Search map objects..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {groups.map((g) => (
        <div className="map-library-group" key={g.group}>
          <h3>{g.group}</h3>
          <div className="map-library-grid">
            {g.items.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`map-library-card${selected === item.name ? " is-selected" : ""}`}
                onClick={() => onPick?.(item)}
                aria-pressed={selected === item.name}
              >
                <span className="map-library-thumb">
                  <MapThumb item={item} />
                </span>
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      {groups.length === 0 && <p className="map-library-empty">No map objects found.</p>}
    </section>
  );
}
