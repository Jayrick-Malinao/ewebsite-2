import "@/styles/analytics-icons.css";

type IconKey = "users" | "clipboard" | "syringe" | "heart" | "child" | "person" | "box" | "calendar" | "chart";

function iconKey(title: string): IconKey {
  const t = title.toLowerCase();
  if (t.includes("health program")) return "clipboard";
  if (t.includes("immuniz") || t.includes("vaccin")) return "syringe";
  if (t.includes("maternal") || t.includes("pregnan")) return "heart";
  if (t.includes("child")) return "child";
  if (t.includes("senior") || t.includes("living") || t.includes("pension")) return "person";
  if (t.includes("inventory") || t.includes("stock") || t.includes("expir") || t.includes("quantity")) return "box";
  if (t.includes("schedule") || t.includes("event")) return "calendar";
  if (t.includes("pages")) return "chart";
  if (t.includes("population") || t.includes("resident") || t.includes("demographic") || t.includes("gender") || t.includes("age ") || t.includes("household")) return "users";
  return "chart";
}

export default function AnalyticsIcon({ title }: { title: string }) {
  const common = {
    width: 15,
    height: 15,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const key = iconKey(title);
  let icon;
  switch (key) {
    case "users":
      icon = <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5c1.8.7 3 2.5 3 5" /></>;
      break;
    case "clipboard":
      icon = <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM9 12h6M9 16h6" /></>;
      break;
    case "syringe":
      icon = <path d="M18 2l4 4M17 7l-9 9 4 4 9-9-4-4zM8 16l-4 4M5 19l-2 2M11 9l4 4" />;
      break;
    case "heart":
      icon = <path d="M12 21s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z" />;
      break;
    case "child":
      icon = <><circle cx="12" cy="12" r="9" /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" /></>;
      break;
    case "person":
      icon = <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>;
      break;
    case "box":
      icon = <><path d="M21 8l-9-5-9 5v8l9 5 9-5z" /><path d="M3 8l9 5 9-5M12 13v8" /></>;
      break;
    case "calendar":
      icon = <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>;
      break;
    default:
      icon = <path d="M4 19V5M10 19V9M16 19v-6M22 19H2" />;
  }
  return (
    <span className="analytics-title-icon">
      <svg {...common}>{icon}</svg>
    </span>
  );
}
