"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const NAV_LINKS = [
  { href: "#home", label: "Home", id: "home" },
  { href: "#about", label: "About", id: "about" },
  { href: "#services", label: "Services", id: "services" },
  { href: "#highlights", label: "Features", id: "highlights" },
  { href: "#roles", label: "Access", id: "roles" },
  { href: "#contact", label: "Contact", id: "contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  // Highlight the nav link for the section currently in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
    );
    document.querySelectorAll("main section[id]").forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Close the mobile menu on Escape or when the viewport grows past mobile
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="page-container">
        <div className="flex min-h-[74px] items-center justify-between gap-4">
          <Link href="#home" className="flex min-w-0 items-center gap-3">
            <Image
              src="/images/esperanza-health-center-logo.jpg"
              alt="Barangay Esperanza Health Center Logo"
              width={43}
              height={43}
              className="brand-logo"
            />
            <div className="min-w-0">
              <span className="block truncate font-heading text-sm font-extrabold text-[#164238]">
                Barangay Esperanza
              </span>
              <span className="block text-[11px] font-semibold tracking-wide text-[#6D817A]">
                HEALTH CENTER
              </span>
            </div>
          </Link>

          <nav className="desktop-nav hidden items-center gap-7 md:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className={`nav-link${active === link.id ? " active" : ""}`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="desktop-login hidden md:block">
            <Link href="/login" className="primary-button">Sign In</Link>
          </div>

          <button
            type="button"
            className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl border border-[#D8E8DE] bg-white text-[#0F6F5A] md:hidden"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobileMenu"
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="m18 6-12 12M6 6l12 12" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>

        <nav id="mobileMenu" className={`mobile-menu md:hidden${open ? " open" : ""}`} aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <a key={link.id} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
          <Link href="/login" className="primary-button mt-2" onClick={() => setOpen(false)}>
            Sign In
          </Link>
        </nav>
      </div>
    </header>
  );
}
