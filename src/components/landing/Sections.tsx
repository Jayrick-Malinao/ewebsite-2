import Image from "next/image";
import Link from "next/link";

const SERVICES = [
  { title: "Resident Records Management", text: "Maintain resident profiles and household information in one organized workspace.", icon: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0" },
  { title: "Patient Records Management", text: "Organize patient information for the staff responsible for their care.", icon: "M8 3h8l4 4v14H4V3z M8 3v5h8V3 M8 13h8 M8 17h6" },
  { title: "Health Records Management", text: "Keep health, child health, and immunization information organized.", icon: "M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16 M12 7v10 M7 12h10" },
  { title: "Medical Inventory", text: "Maintain medicine and supply records and track inventory activity.", icon: "M4 7h16 M4 12h16 M4 17h16 M8 3v18" },
  { title: "Medical Services", text: "Record and review health visits and services provided to residents.", icon: "M12 3v18 M3 12h18 M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0" },
  { title: "Inventory Expiration Monitoring", text: "Monitor expiry dates and notifications for medical supplies.", icon: "M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M12 13v3l2 1" },
  { title: "Schedules and Events", text: "Coordinate health center activities and community events.", icon: "M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M8 14h3 M8 17h6" },
  { title: "Announcements and SMS Notifications", text: "Publish updates and prepare SMS messages for eligible recipients.", icon: "M3 10v4h4l7 4V6l-7 4H3z M17 9a4 4 0 0 1 0 6 M19 6a8 8 0 0 1 0 12" },
  { title: "Data Analytics", text: "Review dashboard summaries to understand health center information.", icon: "M4 20V4 M4 20h17 M8 16v-4 M12 16V8 M16 16v-6 M20 16V5" },
  { title: "Automated Reporting", text: "Generate organized reports from information maintained in the system.", icon: "M6 3h8l4 4v14H6z M14 3v5h5 M9 12h6 M9 16h6" },
  { title: "User Management", text: "Manage staff accounts and their assigned access.", icon: "M9 8m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M3 20v-1a6 6 0 0 1 12 0v1 M17 8v6 M14 11h6" },
  { title: "Audit Logs", text: "Review recorded system activity to support accountability.", icon: "M8 4h11v17H5V7h3z M8 3h7v4H8z M9 12h6 M9 16h6" },
];

const ROLES = [
  { title: "System Administrator", text: "Oversees system administration, user access, and authorized management functions.", icon: "M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0-20 M12 6l1.7 3.8 4.1.4-3.1 2.8.9 4.1-3.6-2.1-3.6 2.1.9-4.1-3.1-2.8 4.1-.4z" },
  { title: "Official", text: "Accesses assigned administrative information and relevant community coordination features.", icon: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M16 11l2 2 4-4" },
  { title: "Health Worker", text: "Works with assigned resident, health record, and health center management functions.", icon: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z M12 8v8M8 12h8" },
];

function Icon({ d, size = 23 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d.split(" M").map((seg, i) => (
        <path key={i} d={i === 0 ? seg : "M" + seg} />
      ))}
    </svg>
  );
}

export function Capabilities() {
  const items = ["Residents & Households", "Health Records", "Child Health & Immunization", "Medical Inventory", "Analytics & Reports"];
  return (
    <section className="capability-strip" aria-label="System capabilities">
      <div className="page-container">
        <div className="capability-grid">
          {items.map((label) => (
            <div key={label} className="capability-item">
              <span className="capability-icon">✓</span>
              {label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="about-section section-space">
      <div className="page-container">
        <div className="about-grid">
          <div className="about-visual" data-reveal="left">
            <div className="about-visual-inner">
              <div className="about-emblem">
                <Image src="/images/esperanza-health-center-logo.jpg" alt="Official Barangay Esperanza Health Center Logo" width={155} height={155} />
              </div>
              <h3>Barangay Esperanza</h3>
              <p>Health Center Records Management System</p>
            </div>
          </div>

          <div className="about-copy" data-reveal="right">
            <span className="section-kicker">ABOUT THE SYSTEM</span>
            <h2>Making Community Health Information More Organized</h2>
            <p>
              The Barangay Esperanza Health Center Records Management System is designed to support
              the organization of health center information and everyday administrative activities.
              It brings important records and system functions into one digital workspace for
              authorized personnel.
            </p>
            <div className="about-points">
              {[
                ["Organized Health Center Records", "Manage resident, household, and health-related information in a structured system."],
                ["Administrative Coordination", "Keep schedules, announcements, and relevant community information organized."],
                ["Reports and Data Insights", "Provide organized information through reports and system analytics."],
              ].map(([title, text]) => (
                <div key={title} className="about-point">
                  <div className="check-icon">✓</div>
                  <div>
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Services() {
  return (
    <section id="services" className="services-section section-space">
      <div className="page-container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker">SYSTEM FEATURES</span>
          <h2 className="section-title">Tools for Everyday Health Center Work</h2>
          <p className="section-description">
            Relevant records and administrative functions are organized into dedicated modules to support the health center&apos;s workflow.
          </p>
        </div>
        <div className="services-grid">
          {SERVICES.map((s, i) => (
            <article key={s.title} className="service-card" data-reveal data-delay={(i % 4) + 1}>
              <div className="service-icon"><Icon d={s.icon} /></div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MissionCallout() {
  return (
    <section className="mission-section">
      <div className="page-container">
        <div className="mission-content" data-reveal>
          <div>
            <span className="mb-3 inline-block text-[11px] font-extrabold tracking-[.15em] text-[#B5E5D0]">
              ORGANIZED INFORMATION. BETTER COORDINATION.
            </span>
            <h2>Supporting a More Connected Barangay Health Center.</h2>
            <p>
              Bring records, inventory information, schedules, announcements, and reporting tools
              together in one organized digital environment.
            </p>
          </div>
          <a href="#highlights" className="mission-button">Discover Features</a>
        </div>
      </div>
    </section>
  );
}

export function Workflow() {
  const steps = [
    ["Organize records", "Maintain resident, household, and patient information."],
    ["Document care", "Record health information and services as work progresses."],
    ["Coordinate resources", "Manage supplies, schedules, and community updates."],
    ["Review and report", "Use summaries and reports to support informed planning."],
  ];
  return (
    <section className="info-section info-section--mint">
      <div className="page-container">
        <div className="info-heading">
          <span className="section-kicker">HOW THE SYSTEM WORKS</span>
          <h2 className="section-title">From information to coordinated care</h2>
          <p className="section-description">A shared workflow helps authorized staff keep everyday work organized.</p>
        </div>
        <ol className="workflow-grid">
          {steps.map(([title, text], i) => (
            <li key={title} className="workflow-step">
              <span className="workflow-number">{String(i + 1).padStart(2, "0")}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Highlights() {
  const items = [
    ["Analytics & Reports", "Present relevant system information through dashboards, organized summaries, and report-generation features."],
    ["Schedules & Events", "Organize community schedules and health center events in a centralized calendar and event management area."],
    ["Announcements & Notifications", "Support information sharing and system notifications for relevant activities and updates."],
  ];
  return (
    <section id="highlights" className="highlights-section section-space">
      <div className="page-container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker">SYSTEM HIGHLIGHTS</span>
          <h2 className="section-title">More Than Just Digital Record Keeping</h2>
          <p className="section-description">
            Additional tools help authorized staff organize information, coordinate activities, and review health center data.
          </p>
        </div>
        <div className="highlights-grid">
          {items.map(([title, text], i) => (
            <article key={title} className="highlight-card" data-reveal data-delay={i + 1}>
              <span className="highlight-number">{String(i + 1).padStart(2, "0")}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Roles() {
  return (
    <section id="roles" className="roles-section section-space">
      <div className="page-container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker">AUTHORIZED SYSTEM ACCESS</span>
          <h2 className="section-title">Designed Around Staff Responsibilities</h2>
          <p className="section-description">
            System access is organized according to assigned user roles and their permitted responsibilities.
          </p>
        </div>
        <div className="roles-grid">
          {ROLES.map((r, i) => (
            <article key={r.title} className="role-card" data-reveal data-delay={i + 1}>
              <div className="role-icon"><Icon d={r.icon} /></div>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SmsProcess() {
  const steps = [
    ["01 / COMPOSE", "Create an update", "Staff write an announcement and select its audience."],
    ["02 / REVIEW", "Check recipients", "Review the intended audience and eligible SMS contacts."],
    ["03 / PUBLISH", "Prepare messages", "Publishing saves the announcement and prepares SMS deliveries."],
    ["04 / SEND", "Confirm and monitor", "Staff separately send prepared messages and review their status."],
  ];
  return (
    <section className="info-section info-section--mint">
      <div className="page-container">
        <div className="info-heading">
          <span className="section-kicker">ANNOUNCEMENTS &amp; SMS</span>
          <h2 className="section-title">A clear path from update to notification</h2>
          <p className="section-description">Keep the community informed while giving staff control over SMS sending.</p>
        </div>
        <div className="sms-panel">
          <ol className="sms-grid">
            {steps.map(([label, title, text]) => (
              <li key={label} className="sms-step">
                <span>{label}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <p className="sms-note">
            Publishing does not send SMS automatically. Sending requires confirmation and an enabled, configured SMS service.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Benefits() {
  const items = [
    ["Organized information", "Keep important records and resources together in a structured workspace."],
    ["Better coordination", "Support day-to-day planning, communication, and shared responsibilities."],
    ["Informed decisions", "Make information easier to review through summaries and reports."],
  ];
  return (
    <section className="info-section info-section--mint">
      <div className="page-container">
        <div className="info-heading">
          <span className="section-kicker">SYSTEM BENEFITS</span>
          <h2 className="section-title">A more connected way to work</h2>
        </div>
        <div className="benefits-grid">
          {items.map(([title, text]) => (
            <article key={title} className="benefit-item">
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Security() {
  const items = [
    ["Authenticated access", "Staff sign in with their assigned accounts."],
    ["Role-based permissions", "Access is aligned with each user's assigned responsibilities."],
    ["Accountable record management", "Audit logs help authorized personnel review system activity."],
  ];
  return (
    <section className="info-section info-section--light">
      <div className="page-container security-layout">
        <div className="security-copy">
          <span className="section-kicker">SECURITY &amp; ACCESS CONTROL</span>
          <h2 className="section-title">Responsible access to health information</h2>
          <p>
            Health records require care. The system supports accountable use through authenticated
            access, assigned roles, and activity records.
          </p>
        </div>
        <div className="security-panel">
          {items.map(([title, text]) => (
            <article key={title} className="security-item">
              <div className="security-icon"><Icon d="M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3" size={21} /></div>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section id="contact" className="cta-section">
      <div className="page-container">
        <div className="cta-card" data-reveal>
          <span className="section-kicker">BARANGAY ESPERANZA HEALTH CENTER</span>
          <h2>A More Organized Digital Workspace for Community Healthcare.</h2>
          <p>
            Authorized health center personnel can access the system to manage assigned records,
            information, and administrative activities.
          </p>
          <Link href="/login" className="primary-button">Sign In</Link>
        </div>
      </div>
    </section>
  );
}
