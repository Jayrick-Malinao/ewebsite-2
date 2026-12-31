export type RoofType = "flat" | "hip" | "gable";

export type BuildingStyle = {
  floors: number;
  wall: string;
  roof: RoofType;
  roofColor: string;
  trim: string;
  glass: string;
};

const DEFAULT: BuildingStyle = {
  floors: 1,
  wall: "#e7d9b8",
  roof: "hip",
  roofColor: "#b45309",
  trim: "#fff7ed",
  glass: "#7fb8d6",
};

const STYLES: Record<string, Partial<BuildingStyle>> = {
  "Factory": { floors: 1, roof: "flat", roofColor: "#6b7280", wall: "#d6d3d1", trim: "#374151", glass: "#94a3b8" },
  "Crusher Plant": { floors: 1, roof: "flat", roofColor: "#78716c", wall: "#a8a29e", trim: "#57534e", glass: "#94a3b8" },
  "Meeting Hall": { floors: 1, roof: "hip", roofColor: "#7c2d12", wall: "#fef3c7", trim: "#92400e", glass: "#7dd3fc" },
  "Store": { floors: 1, roof: "flat", roofColor: "#b45309", wall: "#fef3c7", trim: "#f97316", glass: "#7dd3fc" },
  "Funeral Home": { floors: 2, roof: "hip", roofColor: "#1f2937", wall: "#e5e7eb", trim: "#374151", glass: "#94a3b8" },
  "Police Station": { floors: 2, roof: "flat", roofColor: "#475569", wall: "#f8fafc", trim: "#1e3a8a", glass: "#7dd3fc" },
  "INC Church": { floors: 2, roof: "hip", roofColor: "#1e3a5f", wall: "#f8fafc", trim: "#94a3b8", glass: "#7dd3fc" },
  "Daycare Center": { floors: 1, roof: "flat", roofColor: "#facc15", wall: "#fde68a", trim: "#f97316", glass: "#7dd3fc" },
  "Small House": { floors: 1, roof: "hip", roofColor: "#b45309", wall: "#f3e7cf" },
  "Medium House": { floors: 1, roof: "gable", roofColor: "#9a3412", wall: "#f5ead7" },
  "Large House": { floors: 2, roof: "hip", roofColor: "#7c2d12", wall: "#efe2c8" },
  "Modern House": { floors: 2, roof: "flat", roofColor: "#475569", wall: "#f1f5f9" },
  "Traditional Filipino House": { floors: 1, roof: "gable", roofColor: "#a16207", wall: "#e8d5a9" },
  "Bahay Kubo": { floors: 1, roof: "gable", roofColor: "#78350f", wall: "#c9a66b" },
  "Residents House": { floors: 1, roof: "hip", roofColor: "#6e3b1c", wall: "#e9d3ae", trim: "#8b5a2b", glass: "#7dd3fc" },
  "Concrete House": { floors: 2, roof: "flat", roofColor: "#64748b", wall: "#e5e7eb" },
  "Two-Storey House": { floors: 2, roof: "gable", roofColor: "#9a3412", wall: "#f8f1e4" },
  "Apartment": { floors: 3, roof: "flat", roofColor: "#475569", wall: "#e2e8f0" },
  "Row Houses": { floors: 2, roof: "gable", roofColor: "#b45309", wall: "#fdf2e0" },
  "Stilt House": { floors: 2, roof: "hip", roofColor: "#334155", wall: "#d6b98a" },
  "Barangay Health Center": { floors: 2, roof: "flat", roofColor: "#10b981", wall: "#f8fafc", trim: "#0f6f5a" },
  "Barangay Hall": { floors: 2, roof: "hip", roofColor: "#0f6f5a", wall: "#f1f5f9", trim: "#0b3d33" },
  "Church": { floors: 3, roof: "gable", roofColor: "#64748b", wall: "#f5f0e1" },
  "Elementary School": { floors: 2, roof: "flat", roofColor: "#b45309", wall: "#fde68a" },
  "High School": { floors: 3, roof: "flat", roofColor: "#c2410c", wall: "#fdba74" },
  "Stone Wall": { floors: 0.6, roof: "flat", roofColor: "#d6d3d1", wall: "#a8a29e" },
  "Concrete Wall": { floors: 0.7, roof: "flat", roofColor: "#e2e8f0", wall: "#cbd5e1" },
  "Metal Gate": { floors: 0.9, roof: "flat", roofColor: "#475569", wall: "#64748b" },
  "Wooden Gate": { floors: 0.9, roof: "flat", roofColor: "#78350f", wall: "#92400e" },
};

export function styleFor(name: string): BuildingStyle {
  return { ...DEFAULT, ...(STYLES[name] ?? {}) };
}
