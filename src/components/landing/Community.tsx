import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import Link from "next/link";

export default function Community() {
  return (
    <section className="community-section section-space">
      <div className="page-container">
        <div className="community-grid">
          <div className="community-copy" data-reveal="left">
            <span className="section-kicker">COMMUNITY-FOCUSED MANAGEMENT</span>
            <h2>Helping Health Center Staff Stay Organized and Connected.</h2>
            <p>
              From resident information to schedules and announcements, the system provides dedicated
              tools that support the administrative work of Barangay Esperanza Health Center.
            </p>
            <p>
              Its goal is to make everyday information easier to organize, manage, and review through a
              centralized digital workspace.
            </p>
            <Link href="/login" className="primary-button mt-5">Sign In</Link>
          </div>

          <div className="community-animation-card" data-reveal="right">
            <DotLottieReact
              src="/images/doctors.json"
              className="community-lottie"
              loop
              autoplay
            />
          </div>
        </div>
      </div>
    </section>
  );
}
