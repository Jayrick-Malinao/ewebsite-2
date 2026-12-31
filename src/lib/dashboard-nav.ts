import type { Role } from "@/lib/roles";

// Icon paths (same SVG shapes as the Laravel sidebars)
export const ICON_PATHS = {
  map: ["M9 3L3 5v16l6-2 6 2 6-2V3l-6 2-6-2z", "M9 3v16M15 5v16"],
  dashboard: ["M3 10.5L12 3l9 7.5v9a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 19.5v-9z", "M9 21v-6h6v6"],
  users: ["M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2", "M9 3a4 4 0 100 8 4 4 0 000-8z", "M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"],
  household: ["M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"],
  resident: ["M9 3a4 4 0 100 8 4 4 0 000-8z", "M5 21a7 7 0 0114 0"],
  record: ["M6 3h9l3 3v15H6V3z", "M9 11h6M9 15h6"],
  visit: ["M3 11.5L12 4l9 7.5", "M5.5 10v9h13v-9", "M9 19v-5h6v5"],
  activity: ["M3 12h4l2-6 4 12 2-6h6"],
  vaccine: ["M8 3v18M16 3v18M5 7h6M13 17h6M5 17h6M13 7h6"],
  care: ["M12 3a4 4 0 100 8 4 4 0 000-8z", "M7 21a5 5 0 0110 0"],
  schedule: ["M3 4h18v17H3z", "M16 2v4M8 2v4M3 10h18"],
  inventory: ["M6 5h12v16H6z", "M9 3h6v4H9z", "M9 11h6M9 15h4"],
  announce: ["M4 11h4l9-5v12l-9-5H4v-2z"],
  bell: ["M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9", "M10 21h4"],
  report: ["M4 19V5M4 19h17", "M8 16v-5M12 16V8M16 16v-7M20 16v-4"],
  chart: ["M4 19h16M7 16V9M12 16V5M17 16v-8"],
  audit: ["M6 4h12v16H6z", "M9 8h6M9 12h6M9 16h4"],
  backup: ["M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 002 2h10a2 2 0 002-2v-5"],
  settings: ["M12 9a3 3 0 100 6 3 3 0 000-6z", "M12 2v3M12 19v3M2 12h3M19 12h3"],
    logout: ["M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4", "M10 17l5-5-5-5M15 12H3"],
} as const;

export type IconName = keyof typeof ICON_PATHS;

export type NavItem = { label: string; href: string; icon: IconName; exact?: boolean; available?: boolean };
export type NavSection = { title: string; items: NavItem[] };

const RECORDS: NavSection = {
  title: "Records",
  items: [
    { label: "Households", href: "/households", icon: "household", available: true },
    { label: "Residents", href: "/residents", icon: "resident", available: true },
    { label: "Health Records", href: "/health-records", icon: "record", available: true },
    { label: "Health Visits", href: "/health-visits", icon: "visit", available: true },
  ],
};

const PROGRAMS: NavSection = {
  title: "Programs",
  items: [
    { label: "Immunization", href: "/immunizations", icon: "vaccine", available: true },
    { label: "Maternal Care", href: "/maternal-care", icon: "care", available: true },
    { label: "Child Health", href: "/child-health", icon: "care", available: true },
    { label: "Senior Citizens", href: "/senior-citizens", icon: "care", available: true },
  ],
};

const OPERATIONS: NavSection = {
  title: "Operations",
  items: [
    { label: "Schedule", href: "/schedule", icon: "schedule", available: true },
    { label: "Medical Inventory", href: "/medical-inventories", icon: "inventory", available: true },
    { label: "Announcements", href: "/announcements", icon: "announce", available: true },
    { label: "Notifications", href: "/notifications", icon: "bell", available: true },
  ],
};

const REPORTS: NavItem[] = [
  { label: "Reports", href: "/reports", icon: "report", available: true },
  { label: "Analytics", href: "/analytics", icon: "chart", available: true },
];

export function navForRole(role: Role): NavSection[] {
  switch (role) {
    case "System Administrator":
      return [
        { title: "Main", items: [
          { label: "Dashboard", href: "/admin/dashboard", icon: "dashboard", exact: true, available: true },
          { label: "Barangay Map", href: "/barangay-map", icon: "map", available: true },
          { label: "Users", href: "/users", icon: "users", available: true },
        ] },
        RECORDS,
        PROGRAMS,
        OPERATIONS,
        { title: "Management", items: [
          ...REPORTS,
          { label: "Audit Logs", href: "/audit-logs", icon: "audit", available: true },
          { label: "Backups", href: "/backups", icon: "backup" },
          { label: "System Settings", href: "/settings", icon: "settings", available: true },
        ] },
      ];
    case "Health Worker":
      return [
        { title: "Main", items: [
          { label: "Dashboard", href: "/healthworker/dashboard", icon: "dashboard", exact: true, available: true },
          { label: "Barangay Map", href: "/barangay-map", icon: "map", available: true },
        ] },
        RECORDS,
        PROGRAMS,
        OPERATIONS,
        { title: "Management", items: REPORTS },
      ];
    case "Official":
      return [
        { title: "Main", items: [
          { label: "Dashboard", href: "/official/dashboard", icon: "dashboard", exact: true, available: true },
          { label: "Barangay Map", href: "/barangay-map", icon: "map", available: true },
        ] },
        { title: "Monitoring", items: [
          { label: "Residents", href: "/residents", icon: "resident", available: true },
          { label: "Households", href: "/households", icon: "household", available: true },
        ] },
        { title: "Community", items: [
          { label: "Schedule", href: "/schedule", icon: "schedule", available: true },
          { label: "Announcements", href: "/announcements", icon: "announce", available: true },
          { label: "Notifications", href: "/notifications", icon: "bell", available: true },
        ] },
        { title: "Reports", items: REPORTS },
      ];
  }
}
