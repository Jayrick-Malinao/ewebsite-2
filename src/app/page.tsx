import type { Metadata } from "next";
import { Manrope, DM_Sans } from "next/font/google";
import "@/styles/landing.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/landing/Hero";
import {
  Capabilities,
  About,
  Services,
  MissionCallout,
  Workflow,
  Highlights,
  Roles,
  SmsProcess,
  Security,
  Benefits,
  CtaSection,
} from "@/components/landing/Sections";
import Community from "@/components/landing/Community";
import AnalyticsShowcase from "@/components/landing/AnalyticsShowcase";
import RevealOnScroll from "@/components/landing/RevealOnScroll";
import { getLandingStats } from "@/lib/landing-stats";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-dm-sans",
});
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "Barangay Esperanza Health Center | Digital Health Management",
  description:
    "Barangay Esperanza Health Center Records Management System — organized resident records, health services, inventory, reports, schedules, and community coordination.",
};

// Live counts on every visit, like the Laravel page
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const stats = await getLandingStats();

  return (
    <div className={`landing-root ${dmSans.variable} ${manrope.variable}`}>
      <RevealOnScroll />
      <Navbar />
      <main>
        <Hero />
        <Capabilities />
        <About />
        <Services />
        <MissionCallout />
        <Workflow />
        <Highlights />
        <Roles />
        <SmsProcess />
        <AnalyticsShowcase stats={stats} />
        <Benefits />
        <Security />
        <Community />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}