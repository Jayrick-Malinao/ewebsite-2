import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { PasswordForm, ProfileForm } from "@/components/settings/AccountForms";
import SystemSettingsForm from "@/components/settings/SystemSettingsForm";
import { getSystemSettings } from "@/features/settings/queries";
import { SETTING_DEFAULTS, SETTING_FIELDS } from "@/features/settings/system-validation";
import { splitStaffName } from "@/features/users/validation";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "@/styles/households.css";
import "@/styles/health-visits.css";
import "@/styles/settings.css";

export const metadata: Metadata = { title: "System Settings | Barangay Esperanza Health Center" };
export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "System Administrator") redirect(homeForRole(session.role));
  const settings = await getSystemSettings();
  const initial = { ...SETTING_DEFAULTS };
  for (const field of SETTING_FIELDS) if (settings[field] !== undefined && settings[field] !== null) initial[field] = settings[field];
  const cacheKey = process.env.LARAVEL_SETTINGS_CACHE_KEY;
  const configured = !!cacheKey && cacheKey.endsWith("system_settings") && cacheKey.length <= 255;
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="System Settings" /><main className="resident-page">
    <div className="resident-page-heading households-heading"><div><p className="resident-eyebrow">Administration</p><h2>System Settings</h2><p>Manage the health center information, system preferences, event notification settings, and your administrator account.</p></div></div>
    <div className="settings-grid"><SystemSettingsForm initial={initial} configured={configured} /><aside className="visit-form"><ProfileForm initial={{ ...splitStaffName(session.name), email: session.email }} /><PasswordForm /></aside></div>
  </main></div>;
}
