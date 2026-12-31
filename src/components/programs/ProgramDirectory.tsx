import { getDateFormat } from "@/features/settings/date-format";
import { formatDateValue } from "@/lib/date-format";
import SearchClearLink from "@/components/ui/SearchClearLink";
import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import ResidentSearchInput from "@/components/residents/ResidentSearchInput";
import { suggestMaternalCareNames } from "@/features/maternal-care/suggestions";
import { suggestImmunizationNames } from "@/features/immunizations/suggestions";
import { suggestChildHealthNames } from "@/features/child-health/suggestions";
import { suggestSeniorCitizenNames } from "@/features/senior-citizens/suggestions";

import ChildHealthActions from "@/components/child-health/ChildHealthActions";
import ImmunizationActions from "@/components/immunizations/ImmunizationActions";
import MaternalActions from "@/components/maternal-care/MaternalActions";
import SeniorActions from "@/components/senior-citizens/SeniorActions";
import { getProgramDirectory, type ProgramKind, type ProgramRow } from "@/features/programs/queries";
import { manilaToday } from "@/lib/dates";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";

type ProgramDisplay = {
  title: string; heading: string; eyebrow: string; description: string; add: string;
  searchTitle: string; searchHelp: string; placeholder: string; listTitle: string; listHelp: string;
  empty: string; columns: string[];
};

const PROGRAMS: Record<ProgramKind, ProgramDisplay> = {
  immunizations: {
    title: "Immunization", heading: "Immunization Records", eyebrow: "",
    description: "Record and monitor vaccines administered to Barangay Esperanza residents.", add: "Add Immunization",
    searchTitle: "Search immunization records", searchHelp: "", placeholder: "Search resident, vaccine, or type...",
    listTitle: "", listHelp: "", empty: "No immunization records found.", columns: ["Resident", "Purok", "Status"],
  },
  "maternal-care": {
    title: "Maternal Care", heading: "Maternal Care Management", eyebrow: "Maternal Health Services",
    description: "Manage pregnancy records, prenatal visits, delivery information, and maternal health follow-ups in one organized workspace.", add: "Add Maternal Record",
    searchTitle: "Find Maternal Records", searchHelp: "Search using a resident's name or available record details.", placeholder: "Search resident, status, delivery type...",
    listTitle: "Maternal Care Records", listHelp: "Pregnancy information, delivery status, and prenatal visit history.",
    empty: "No maternal care records found.", columns: ["Resident", "Pregnancy", "Status", "Expected Delivery", "Prenatal Visits"],
  },
  "child-health": {
    title: "Child Health Monitoring", heading: "Child Health Records", eyebrow: "Health Services",
    description: "Monitor growth, nutrition, preventive care, and health assessments of children in Barangay Esperanza.", add: "Add Child Health Record",
    searchTitle: "Find Child Records", searchHelp: "Search using a child's name, status, or details.", placeholder: "Search child or status...",
    listTitle: "Child Health Monitoring", listHelp: "Growth and health monitoring records.",
    empty: "No child health records found.", columns: ["Child", "Assessment", "Growth", "Nutrition", "Preventive Care"],
  },
  "senior-citizens": {
    title: "Senior Citizen Program", heading: "Senior Citizens", eyebrow: "Senior Citizen Records",
    description: "Manage and maintain senior citizen information registered with Barangay Esperanza Health Center.", add: "Add Senior Citizen",
    searchTitle: "Find Senior Citizens", searchHelp: "Search by senior citizen name, contact number, or ID.", placeholder: "Search by senior citizen name...",
    listTitle: "Senior Citizen Directory", listHelp: "Registered senior citizens aged 60 years and above.",
    empty: "No senior citizens found.", columns: ["Senior Citizen", "Senior ID", "Age", "Purok"],
  },
};

function directoryUrl(kind: ProgramKind, search: string, page = 1): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/${kind}?${query}` : `/${kind}`;
}

function dateLabel(value: string | null | undefined, format: string): string {
  if (!value) return "—";
  return formatDateValue(value, format);
}

function ageLabel(value: string | null): string {
  if (!value) return "—";
  const today = manilaToday();
  const age = Number(today.slice(0, 4)) - Number(value.slice(0, 4)) - (today.slice(5) < value.slice(5) ? 1 : 0);
  return `${age} yrs old`;
}

function fullName(row: ProgramRow): string {
  return [row.first_name, row.middle_name, `${row.last_name}${row.suffix ? `, ${row.suffix}` : ""}`].filter(Boolean).join(" ");
}

function decimal(value: string | null | undefined, unit: string): string {
  return value == null ? "—" : `${Number(value).toFixed(2)} ${unit}`;
}

function cells(kind: ProgramKind, row: ProgramRow, format: string): ReactNode[] {
  switch (kind) {
    case "immunizations":
      return ["—", <span className={`program-immunization-status ${row.status === "Active" ? "is-active" : "is-inactive"}`} key="status">{row.status}</span>];
    case "maternal-care":
      return [row.pregnancy_number ? `Pregnancy #${row.pregnancy_number}` : "Not specified", <span className="users-role" key="status">{row.pregnancy_status}</span>, row.expected_delivery_date ? dateLabel(row.expected_delivery_date, format) : "Not specified", row.prenatal_visit_count ?? 0];
    case "child-health":
      return [dateLabel(row.assessment_date, format), <span key="growth">{decimal(row.weight_kg, "kg")}<small className="health-secondary">Height: {decimal(row.height_cm, "cm")}</small></span>, <span className="users-role" key="nutrition">{row.nutritional_status || "Not recorded"}</span>, <span key="prevention">Vit A: {row.vitamin_a_status || "—"}<small className="health-secondary">Deworming: {row.deworming_status || "—"}</small></span>];
    case "senior-citizens":
      return [row.osca_id_number || "—", ageLabel(row.birth_date), row.household_address?.split(",")[0] || "—"];
  }
}

function mobileDetails(kind: ProgramKind, row: ProgramRow, format: string): [string, ReactNode][] {
  switch (kind) {
    case "immunizations": return [["Vaccine", row.vaccine_name || "—"], ["Dose", row.dose_number || "—"], ["Date administered", dateLabel(row.date_administered, format)], ["Next dose", dateLabel(row.next_dose_date, format)]];
    case "maternal-care": return [["Pregnancy", row.pregnancy_number ? `#${row.pregnancy_number}` : "Not specified"], ["Status", row.pregnancy_status], ["Prenatal visits", row.prenatal_visit_count ?? 0], ["Expected delivery", dateLabel(row.expected_delivery_date, format)], ["Delivery type", row.delivery_type || "Not specified"]];
    case "child-health": return [["Assessment", dateLabel(row.assessment_date, format)], ["Growth", `${decimal(row.weight_kg, "kg")} / ${decimal(row.height_cm, "cm")}`], ["Nutrition", row.nutritional_status || "—"]];
    case "senior-citizens": return [["Age", ageLabel(row.birth_date)], ["Senior ID", row.osca_id_number || "—"], ["Pension Status", "—"]];
  }
}

function recordActions(kind: ProgramKind, id: number): ReactNode {
  if (kind === "immunizations") return <ImmunizationActions id={id} />;
  if (kind === "child-health") return <ChildHealthActions id={id} />;
  if (kind === "maternal-care") return <MaternalActions id={id} />;
  return <SeniorActions id={id} />;
}

export default async function ProgramDirectory({ kind, searchParams }: {
  kind: ProgramKind;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) redirect(homeForRole(session.role));
  const dateFormat = await getDateFormat();
  const params = await searchParams;
  const rawSearch = typeof params.search === "string" ? params.search : "";
  const error = rawSearch.length > 255;
  const search = error ? "" : rawSearch.trim();
  const rawPage = typeof params.page === "string" ? params.page : "";
  const parsedPage = /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 && parsedPage <= Math.floor(Number.MAX_SAFE_INTEGER / 10) ? parsedPage : 1;
  const { rows, total } = await getProgramDirectory(kind, search, page);
  const pages = Math.ceil(total / 10);
  const config = PROGRAMS[kind];

  return <div className={`resident-route pilot-admin${kind === "maternal-care" ? " program-maternal" : kind === "immunizations" ? " program-immunizations" : kind === "child-health" ? " program-child-health" : kind === "senior-citizens" ? " program-senior-citizens" : ""}`}>
    <ResidentsHeader name={session.name} role={session.role} title={config.title} />
    <main className="resident-page">
      <div className="resident-page-heading households-heading">
        <div>{config.eyebrow && <p className="resident-eyebrow">{config.eyebrow}</p>}<h2>{config.heading}</h2><p>{config.description}</p></div>
        <Link className="resident-button resident-button--primary" href={`/${kind}/create`}>+&nbsp; {config.add}</Link>
      </div>
      {kind === "senior-citizens" && <p className="households-notice" role="status">Viewing details and editing senior records are unavailable: the original forms reference fields that do not match the database and editing can reset benefit information.</p>}
      {error && <p className="resident-alert resident-alert--error" role="alert">The search may not be greater than 255 characters.</p>}
      <div className={kind === "immunizations" ? "resident-directory-tools program-immunization-tools" : undefined}>
      <section className="households-search">
        <div className="households-section-title">{kind !== "immunizations" && <span className="households-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg></span>}<div><h3>{config.searchTitle}</h3>{config.searchHelp && <p>{config.searchHelp}</p>}</div></div>
        <form method="get" action={`/${kind}`} className="households-search-form">
          {(kind === "maternal-care" || kind === "immunizations" || kind === "child-health" || kind === "senior-citizens")
            ? <ResidentSearchInput defaultValue={search} suggest={kind === "maternal-care" ? suggestMaternalCareNames : kind === "child-health" ? suggestChildHealthNames : kind === "senior-citizens" ? suggestSeniorCitizenNames : suggestImmunizationNames} placeholder={config.placeholder} label={config.searchTitle} />
            : <input type="search" name="search" defaultValue={search} maxLength={255} aria-label={config.searchTitle} placeholder={config.placeholder} />}
          <button type="submit" className="resident-button resident-button--primary">Search</button>
          {search && <SearchClearLink href={`/${kind}`}>Clear</SearchClearLink>}
        </form>
      </section>
      {kind === "immunizations" && <article className="resident-summary-card program-immunization-summary"><div><small>Records</small><strong>{total.toLocaleString("en-PH")}</strong><p>Immunization records</p></div><span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m4 20 8-8M10 10l4 4M13 7l4 4M16 4l4 4M5 19l-2 2" /></svg></span></article>}
      </div>
      <section className={`resident-directory-card households-directory${kind === "immunizations" ? " program-immunization" : ""}`}>
        {kind !== "immunizations" &&
        <div className="resident-directory-heading">
          <div className="households-section-title"><span className="households-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="8" /><path d="M12 8v8M8 12h8" /></svg></span><div><h3>{config.listTitle || config.heading}</h3>{config.listHelp && <p>{config.listHelp}</p>}</div></div>
          <span className="households-count">{total.toLocaleString("en-PH")} Records</span>
        </div>}
        <div className="health-table-scroll"><table className="households-table"><thead><tr>{config.columns.map((column) => <th scope="col" key={column}>{column}</th>)}<th><span className="household-sr-only">Actions</span></th></tr></thead>
          <tbody>{rows.map((row) => <tr key={row.id}><td><div className="users-person"><span aria-hidden="true">{row.first_name.slice(0, 1).toUpperCase()}</span><div><strong>{fullName(row)}</strong><small>{kind === "senior-citizens" ? row.email || "No email" : `Resident #${row.resident_id}`}</small></div></div></td>{cells(kind, row, dateFormat).map((cell, index) => <td key={config.columns[index + 1]}>{cell}</td>)}<td>{recordActions(kind, row.id)}</td></tr>)}</tbody>
        </table></div>
        <div className="health-mobile-list">{rows.map((row) => <article className="health-mobile-card" key={row.id}>
          <div className="users-person"><span aria-hidden="true">{row.first_name.slice(0, 1).toUpperCase()}</span><div><strong>{fullName(row)}</strong><small>Resident #{row.resident_id}</small></div></div>
          <div className="health-mobile-details">{mobileDetails(kind, row, dateFormat).map(([label, value]) => <p key={label}><b>{label}:</b> {value}</p>)}{recordActions(kind, row.id)}</div>
        </article>)}</div>
        {rows.length === 0 && <div className="program-empty">{config.empty}</div>}
        {pages > 1 && <nav className="resident-pagination" aria-label={`${config.heading} pages`}><span>Page {page} of {pages}</span><div>
          {page > 1 && <Link href={directoryUrl(kind, search, page - 1)}>Previous</Link>}
          {page < pages && <Link href={directoryUrl(kind, search, page + 1)}>Next</Link>}
        </div></nav>}
      </section>
      {kind === "maternal-care" && <aside className="program-hint"><strong>Maternal Care Records</strong><p>Maternal care information should be kept accurate and updated to support proper prenatal follow-ups and health-center record management.</p></aside>}
    </main>
  </div>;
}
