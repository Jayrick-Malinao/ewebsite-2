import { KENNEY_2D_DIR, KENNEY_2D_MAP } from "./kenney-2d";

export type CatalogItem = {
  id: string;
  name: string;
  group: string;
  w: number;
  h: number;
  color: string;
  kind: "ground" | "building" | "tree";
};

const RAW: [group: string, name: string, w: number, h: number, color: string, kind: CatalogItem["kind"]][] = [
  ["Roads and Water", "Concrete Road", 2, 2, "#9ca3af", "ground"],
  ["Roads and Water", "Main Road", 2, 2, "#4b5563", "ground"],
  ["Roads and Water", "Secondary Road", 2, 2, "#6b7280", "ground"],
  ["Roads and Water", "Pedestrian Crossing", 2, 2, "#d6d3c4", "ground"],
  ["Roads and Water", "Bridge", 2, 2, "#8a6d4b", "ground"],
  ["Environment", "River", 2, 2, "#7dd3fc", "ground"],
  ["Walls and Gates", "Stone Wall", 1, 1, "#a8a29e", "building"],
  ["Walls and Gates", "Concrete Wall", 1, 1, "#cbd5e1", "building"],
  ["Walls and Gates", "Metal Gate", 1, 1, "#64748b", "building"],
  ["Walls and Gates", "Concrete Fence", 1, 1, "#9ca3af", "building"],
  ["Walls and Gates", "High Wall", 1, 1, "#6b7280", "building"],
  ["Recreation", "Basketball Court", 6, 4, "#d97706", "ground"],
  ["Recreation", "Covered Court", 5, 4, "#cbd5e1", "ground"],
  ["Environment", "Narra Tree", 1, 1, "#166534", "tree"],
  ["Environment", "Calamansi Tree", 1, 1, "#4d7c0f", "tree"],
  ["Government and Community", "Barangay Health Center", 5, 4, "#10b981", "building"],
  ["Government and Community", "Barangay Hall", 5, 4, "#0f6f5a", "building"],
  ["Government and Community", "Church", 3, 5, "#e2e8f0", "building"],
  ["Government and Community", "INC Church", 5, 4, "#f8fafc", "building"],
  ["Government and Community", "Elementary School", 6, 4, "#f59e0b", "building"],
  ["Government and Community", "High School", 7, 4, "#f97316", "building"],
  ["Government and Community", "Daycare Center", 3, 2, "#f59e0b", "building"],
  ["Government and Community", "Police Station", 5, 4, "#f8fafc", "building"],
["Government and Community", "Funeral Home", 4, 3, "#e5e7eb", "building"],
  ["Government and Community", "Meeting Hall", 5, 4, "#fef3c7", "building"],
["Commercial", "Store", 2, 2, "#fef3c7", "building"],
  ["Industry", "Factory", 6, 4, "#d6d3d1", "building"],
  ["Industry", "Crusher Plant", 4, 3, "#a8a29e", "building"],
  ["Residential Houses", "Residents House", 2, 2, "#e7d9b8", "building"],
];

export const CATALOG: (CatalogItem & { group: string })[] = RAW.map(([group, name, w, h, color, kind]) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  name,
  group,
  w,
  h,
  color,
  kind,
}));

export const CATALOG_GROUPS = [...new Set(CATALOG.map((i) => i.group))].map((group) => ({
  group,
  items: CATALOG.filter((i) => i.group === group),
}));

export function tileFor(name: string): string | null {
  const file = KENNEY_2D_MAP[name];
  return file ? KENNEY_2D_DIR + file : null;
}
