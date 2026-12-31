"use client";

import "@/styles/dashboard.css";
import "@/styles/neumorphic-pilot.css";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ROLE_HOME, type Role } from "@/lib/roles";
import { ICON_PATHS, navForRole, type IconName, type NavItem } from "@/lib/dashboard-nav";

type Props = {
  role: Role;
  name: string;
  centerName?: string;
  children: ReactNode;
};

function Icon({ name }: { name: IconName }) {
  return (
    <svg className="dash-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

function saveSidebarScroll(role: Role, nav: HTMLElement | null) {
  if (!nav) return;
  try {
    sessionStorage.setItem(`dashboardSidebarScroll:${role}`, String(nav.scrollTop));
  } catch (error) {
    console.warn("Unable to save the sidebar scroll position.", error);
  }
}

export default function DashboardShell({ role, name, centerName, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const open = openPath === pathname;
  const [navCollapsed, setNavCollapsed] = useState(false);
  useEffect(() => {
    const onToggle = (e: Event) => setNavCollapsed(Boolean((e as CustomEvent).detail));
    window.addEventListener("dash-nav-toggle", onToggle);
    return () => window.removeEventListener("dash-nav-toggle", onToggle);
  }, []);

  const sections = navForRole(role);
  const home = ROLE_HOME[role];
  const roleLabel = role === "Official" ? "Barangay Official" : role;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const nav = navRef.current;
    if (!nav) return;
    const key = `dashboardSidebarScroll:${role}`;
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(key);
    } catch (error) {
      console.warn("Unable to restore the sidebar scroll position.", error);
    }
    if (saved !== null && Number.isFinite(Number(saved))) {
      nav.scrollTop = Number(saved);
    } else {
      const active = nav.querySelector<HTMLElement>('[aria-current="page"]');
      if (active) {
        nav.scrollTop += active.getBoundingClientRect().top - nav.getBoundingClientRect().top - (nav.clientHeight - active.offsetHeight) / 2;
      }
    }
    const save = () => saveSidebarScroll(role, nav);
    nav.addEventListener("scroll", save, { passive: true });
    window.addEventListener("pagehide", save);
    return () => {
      nav.removeEventListener("scroll", save);
      window.removeEventListener("pagehide", save);
    };
  }, [role, mounted]);

  function focusVisibleNavItem() {
    const nav = navRef.current;
    if (!nav) return;
    const bounds = nav.getBoundingClientRect();
    const visible = Array.from(nav.querySelectorAll<HTMLElement>("a, button")).filter((item) => {
      const rect = item.getBoundingClientRect();
      return rect.top >= bounds.top && rect.bottom <= bounds.bottom;
    });
    const target = visible.find((item) => item.getAttribute("aria-current") === "page") ?? visible[0];
    target?.focus({ preventScroll: true });
  }

  // Escape closes the mobile sidebar; growing past mobile width closes it too
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpenPath(null);
        menuButtonRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpenPath(null);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, pathname]);

  // Stop the page behind the mobile sidebar from scrolling
  useEffect(() => {
    document.body.classList.toggle("dash-no-scroll", open);
    return () => document.body.classList.remove("dash-no-scroll");
  }, [open]);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const isActive = (item: NavItem) =>
    mounted && (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/"));

  return (
    <div className={`dash-root${mounted && pathname === "/admin/dashboard" ? " pilot-admin" : ""}`}>
      <button
        type="button"
        ref={menuButtonRef}
        className="dash-menu-button"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="dash-sidebar"
        onClick={() => {
          setOpenPath((current) => (current === pathname ? null : pathname));
          if (!open && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            requestAnimationFrame(() => {
              if (menuButtonRef.current?.getAttribute("aria-expanded") === "true") {
                focusVisibleNavItem();
              }
            });
          }
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className={`dash-overlay${open ? " is-open" : ""}`} onClick={() => { setOpenPath(null); menuButtonRef.current?.focus(); }} aria-hidden="true" />

      <aside id="dash-sidebar" className={`dash-sidebar${open ? " is-open" : ""}`} aria-label="Sidebar" style={navCollapsed ? { display: "none" } : undefined} onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && event.propertyName === "transform" && open) {
          focusVisibleNavItem();
        }
      }}>
        <div className="dash-brand">
          <Link href={home} className="dash-brand-link">
            <span className="dash-logo">
              <Image src="/images/esperanza-health-center-logo.jpg" alt="" width={40} height={40} />
            </span>
            <span className="dash-brand-text">
              <strong>{centerName || "Barangay Esperanza"}</strong>
              {centerName && /health center/i.test(centerName) ? null : <small>Health Center</small>}
            </span>
          </Link>
        </div>

        <div className="dash-profile">
          <span className="dash-avatar">
            <Icon name="resident" />
          </span>
          <span className="dash-profile-text">
            <strong>{name}</strong>
            <small>{roleLabel}</small>
          </span>
        </div>

        <nav ref={navRef} className="dash-nav" aria-label="Main navigation">
          {sections.map((section) => (
            <div key={section.title} className="dash-section">
              <p className="dash-section-title">{section.title}</p>
              {section.items.map((item) => {
                const active = isActive(item);
                if (!item.available) {
                  return (
                    <div key={item.href}>
                      <button
                        type="button"
                        className="dash-link dash-link--unavailable"
                        onClick={() => setUnavailable(item.label)}
                        aria-label={`${item.label}, not available yet`}
                      >
                        <Icon name={item.icon} />
                        <span>{item.label}</span>
                        <small>Not available</small>
                      </button>
                      {unavailable === item.label && (
                        <p className="dash-unavailable-notice" role="status">
                          {item.label} is not available yet.
                        </p>
                      )}
                    </div>
                  );
                }
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`dash-link${active ? " is-active" : ""}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => saveSidebarScroll(role, navRef.current)}
                  >
                    <Icon name={item.icon} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="dash-footer">
          <button type="button" className="dash-logout" onClick={signOut}>
            <Icon name="logout" />
            <span>Sign Out</span>
          </button>
          <button type="button" className="dash-help" aria-label="Help">
            ?
          </button>
        </div>
      </aside>

      <div className={navCollapsed ? "dash-content is-nav-hidden" : "dash-content"} style={navCollapsed ? { marginLeft: 0 } : undefined}>{children}</div>
    </div>
  );
}
