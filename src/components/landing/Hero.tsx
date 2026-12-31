import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import Link from "next/link";
import FloatingLabels from "./FloatingLabels";

export default function Hero() {
  return (
    <section id="home" className="hero-section">
      <div className="page-container">
        <div className="hero-layout">
          <div>
            <div className="eyebrow hero-reveal">
              <span className="eyebrow-dot" />
              DIGITAL HEALTH MANAGEMENT
            </div>

            <h1 className="hero-title hero-reveal delay">
              Community Healthcare, <span>Organized Around People.</span>
            </h1>

            <p className="hero-description font-semibold text-[#168B70] hero-reveal delay">
              Community health, organized digitally
            </p>

            <p className="hero-description hero-reveal delay">
              Supporting Barangay Esperanza Health Center through organized resident information,
              health records, medical inventory, community schedules, and coordinated health services.
            </p>

            <div className="hero-actions hero-reveal delay">
              <a href="#about" className="secondary-button">Explore the System</a>
              <Link href="/login" className="primary-button">Sign In</Link>
            </div>

            <div className="hero-note hero-reveal delay">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              An organized digital workspace for authorized health center staff.
            </div>
          </div>

          <div className="hero-visual hero-reveal delay">
            <div className="hero-animation-card">
              <div className="hero-fallback" aria-hidden="true">
                <div className="hero-fallback-content">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                    <path d="M12 8v8M8 12h8" />
                  </svg>
                  <strong>Barangay Health Center</strong>
                  <p>Organized healthcare information for the Esperanza community.</p>
                </div>
              </div>

              <DotLottieReact
                src="/images/call-center-support.json"
                className="hero-lottie"
                loop
                autoplay
                speed={0.5}
              />
            </div>

            <FloatingLabels />
          </div>
        </div>
      </div>
    </section>
  );
}
