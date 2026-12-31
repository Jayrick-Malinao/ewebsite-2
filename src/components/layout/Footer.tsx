import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-container">
        <div className="footer-grid">
          <div className="footer-brand-column">
            <div className="footer-brand">
              <Image
                src="/images/esperanza-health-center-logo.jpg"
                alt="Barangay Esperanza Health Center Logo"
                width={40}
                height={40}
              />
              <strong>Barangay Esperanza Health Center</strong>
            </div>
            <p className="footer-description">
              A digital records management system designed to support organized health center
              information, administrative coordination, and community healthcare activities in
              Barangay Esperanza, Pilar, Sorsogon.
            </p>
          </div>

          <div className="footer-column">
            <h3>Quick Links</h3>
            <div className="footer-links">
              <a href="#home">Home</a>
              <a href="#about">About the System</a>
              <a href="#services">System Services</a>
              <a href="#highlights">Features</a>
              <a href="#roles">User Access</a>
            </div>
          </div>

          <div className="footer-column">
            <h3>Staff Access</h3>
            <div className="footer-links">
              <Link href="/login">Sign In</Link>
              <a href="#contact">Contact Information</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Barangay Esperanza Health Center. All rights reserved.</span>
          <span>Digital Health Management System</span>
        </div>
      </div>
    </footer>
  );
}
