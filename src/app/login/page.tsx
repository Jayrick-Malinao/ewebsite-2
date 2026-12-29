import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import LoginForm from "@/components/auth/LoginForm";
import "@/styles/login.css";
import "@/styles/design-system.css";
import "@/styles/design-pilot.css";
import "@/styles/neumorphic-pilot.css";

export const metadata: Metadata = {
  title: "Login | Barangay Esperanza Health Center",
  description:
    "Staff login portal for the Barangay Esperanza Health Center Records Management System.",
};

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="5" y="10" width="14" height="10" rx="2"></rect>
      <path d="M8 10V7a4 4 0 0 1 8 0v3"></path>
    </svg>
  );
}

export default function LoginPage() {
  const year = new Date().getFullYear();

  return (
    <div className="cl-root">
      <main className="cl-page">
        <section className="cl-shell">
          {/* BRAND PANEL */}
          <aside
            className="cl-brand-panel"
            aria-label="Barangay Esperanza Health Center"
          >
            <div className="cl-brand-inner">
              <div className="cl-brand-row">
                <div className="cl-logo" aria-hidden="true">
                  <Image
                    src="/images/esperanza-health-center-logo.jpg"
                    alt="Barangay Esperanza Health Center logo"
                    width={42}
                    height={42}
                  />
                </div>

                <div className="cl-brand-name">
                  <strong>BARANGAY ESPERANZA</strong>
                  <span>Health Center</span>
                </div>
              </div>

              <div className="cl-hero-wrap">
                <div className="cl-hero">
                  <div className="cl-pill">
                    <span className="cl-pill-dot"></span>
                    <span>Health Records System</span>
                  </div>

                  <h1>Health Center Records Management System</h1>

                  <p className="cl-hero-text">
                    Staff access to health records and health center services
                    in Barangay Esperanza, Pilar, Sorsogon.
                  </p>
                </div>
              </div>

              <div className="cl-brand-foot">
                <span>Barangay Esperanza · Pilar, Sorsogon</span>
              </div>
            </div>
          </aside>

          {/* LOGIN AREA */}
          <section className="cl-login-area">
            <div className="cl-login-wrap">
              {/* Mobile brand */}
              <div className="cl-mobile-brand">
                <div className="cl-mobile-brand-inner">
                  <div className="cl-logo" aria-hidden="true">
                    <Image
                      src="/images/esperanza-health-center-logo.jpg"
                      alt=""
                      width={42}
                      height={42}
                    />
                  </div>

                  <div className="cl-brand-name">
                    <strong>BARANGAY ESPERANZA</strong>
                    <span>Health Center</span>
                  </div>
                </div>
              </div>

              {/* Login card */}
              <div className="cl-card">
                <div className="cl-card-head">
                  <div className="cl-portal-row">
                    <div className="cl-portal">
                      <LockIcon />
                      <span>Staff Portal</span>
                    </div>

                    <Link
                      href="/"
                      className="cl-home-link"
                      aria-label="Back to landing page"
                      title="Back to landing page"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M15.5 10h-11m0 0 4.5-4.5M4.5 10l4.5 4.5"></path>
                      </svg>
                    </Link>
                  </div>

                  <p className="cl-welcome">Welcome back</p>
                  <h2 className="cl-title">Sign in to continue</h2>
                  <p className="cl-desc">
                    Enter your assigned credentials to access your workspace.
                  </p>
                </div>

                <LoginForm />

                <div className="cl-security">
                  <div className="cl-security-icon">
                    <LockIcon />
                  </div>
                  <p>
                    <strong>Authorized personnel only.</strong> Access
                    permissions are based on the account&apos;s assigned role.
                  </p>
                </div>
              </div>

              <div className="cl-footer">
                &copy; {year} <strong>Barangay Esperanza Health Center</strong>{" "}
                · Pilar, Sorsogon
              </div>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}