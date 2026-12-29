# Project tree

Project files and directories in `ewebsite-2`. Generated output, dependencies, environment files, and local caches are excluded.

After adding, removing, moving, or renaming project files, update this document with:

```powershell
node scripts\generate-tree.mjs
```

To check whether it is current, run `node scripts\generate-tree.mjs --check`.

```text
ewebsite-2\
|-- docs\
|   `-- module-checklist.md
|-- public\
|   |-- css\
|   |-- images\
|   |   |-- call-center-support.json
|   |   |-- doctors.json
|   |   |-- esperanza-health-center-logo.jpg
|   |   |-- live-chatbot.json
|   |   `-- robot-hello.json
|   |-- js\
|   |-- file.svg
|   |-- globe.svg
|   |-- next.svg
|   |-- vercel.svg
|   `-- window.svg
|-- scripts\
|   |-- announcement-audience.test.mjs
|   |-- announcement-display.test.mjs
|   |-- announcement-week.test.mjs
|   |-- audit-logs.test.mjs
|   |-- child-health.test.mjs
|   |-- dashboard-nav.test.mjs
|   |-- dashboard-sidebar-scroll.test.mjs
|   |-- extract-login-css.mjs
|   |-- generate-tree.mjs
|   |-- health-records.test.mjs
|   |-- health-visits.test.mjs
|   |-- household-create.test.mjs
|   |-- household-details.test.mjs
|   |-- immunizations.test.mjs
|   |-- inventory-expiry.test.mjs
|   |-- maternal-care.test.mjs
|   |-- medical-inventory-actions.test.mjs
|   |-- notification-actions.test.mjs
|   |-- schedule-actions.test.mjs
|   |-- schedule-calendar.test.mjs
|   |-- senior-citizens.test.mjs
|   |-- session-user.test.mjs
|   |-- settings-account.test.mjs
|   |-- staff-actions.test.mjs
|   `-- toast.test.mjs
|-- src\
|   |-- app\
|   |   |-- admin\
|   |   |   |-- dashboard\
|   |   |   |   |-- error.tsx
|   |   |   |   |-- loading.tsx
|   |   |   |   `-- page.tsx
|   |   |   `-- layout.tsx
|   |   |-- analytics\
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- announcements\
|   |   |   |-- [id]\
|   |   |   |   `-- page.tsx
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- api\
|   |   |   `-- auth\
|   |   |       |-- login\
|   |   |       |   `-- route.ts
|   |   |       `-- logout\
|   |   |           `-- route.ts
|   |   |-- audit-logs\
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- child-health\
|   |   |   |-- [id]\
|   |   |   |   |-- edit\
|   |   |   |   |   `-- page.tsx
|   |   |   |   `-- page.tsx
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- dashboard\
|   |   |   `-- page.tsx
|   |   |-- health-records\
|   |   |   |-- [id]\
|   |   |   |   |-- edit\
|   |   |   |   |   `-- page.tsx
|   |   |   |   `-- page.tsx
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- health-visits\
|   |   |   |-- [id]\
|   |   |   |   |-- edit\
|   |   |   |   |   `-- page.tsx
|   |   |   |   `-- page.tsx
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- healthworker\
|   |   |   |-- dashboard\
|   |   |   |   `-- page.tsx
|   |   |   `-- layout.tsx
|   |   |-- households\
|   |   |   |-- [id]\
|   |   |   |   |-- edit\
|   |   |   |   |   `-- page.tsx
|   |   |   |   |-- page.tsx
|   |   |   |   `-- page.tsx.bak
|   |   |   |-- create\
|   |   |   |   |-- page.tsx
|   |   |   |   `-- page.tsx.bak
|   |   |   |-- layout.tsx
|   |   |   |-- page.tsx
|   |   |   |-- page.tsx.bak
|   |   |   `-- page.tsx.bak2
|   |   |-- immunizations\
|   |   |   |-- [id]\
|   |   |   |   |-- edit\
|   |   |   |   |   `-- page.tsx
|   |   |   |   `-- page.tsx
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- login\
|   |   |   `-- page.tsx
|   |   |-- maternal-care\
|   |   |   |-- [id]\
|   |   |   |   |-- edit\
|   |   |   |   |   `-- page.tsx
|   |   |   |   `-- page.tsx
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- medical-inventories\
|   |   |   |-- [id]\
|   |   |   |   `-- edit\
|   |   |   |       `-- page.tsx
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- stock-out\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- notifications\
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- official\
|   |   |   |-- dashboard\
|   |   |   |   `-- page.tsx
|   |   |   `-- layout.tsx
|   |   |-- reports\
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- residents\
|   |   |   |-- [id]\
|   |   |   |   |-- edit\
|   |   |   |   |   `-- page.tsx
|   |   |   |   `-- page.tsx
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   |-- page.tsx
|   |   |   |-- page.tsx.bak2
|   |   |   |-- page.tsx.bak3
|   |   |   |-- page.tsx.bak4
|   |   |   `-- page.tsx.bak5
|   |   |-- schedule\
|   |   |   |-- [id]\
|   |   |   |   `-- edit\
|   |   |   |       `-- page.tsx
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   |-- page.tsx
|   |   |   |-- page.tsx.bak
|   |   |   |-- page.tsx.bak-progress
|   |   |   `-- page.tsx.bak-year
|   |   |-- senior-citizens\
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- settings\
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- users\
|   |   |   |-- [id]\
|   |   |   |   |-- delete\
|   |   |   |   |   `-- page.tsx
|   |   |   |   `-- edit\
|   |   |   |       `-- page.tsx
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   |-- page.tsx
|   |   |   `-- page.tsx.bak
|   |   |-- favicon.ico
|   |   |-- globals.css
|   |   |-- layout.tsx
|   |   |-- layout.tsx.bak
|   |   |-- layout.tsx.bak-scroll
|   |   `-- page.tsx
|   |-- components\
|   |   |-- analytics\
|   |   |   `-- AnalyticsDonut.tsx
|   |   |-- announcements\
|   |   |   `-- AnnouncementPreviewForm.tsx
|   |   |-- auth\
|   |   |   `-- LoginForm.tsx
|   |   |-- child-health\
|   |   |   |-- ChildHealthActions.tsx
|   |   |   |-- ChildHealthActions.tsx.bak-confirm-20261223124515
|   |   |   `-- ChildHealthForm.tsx
|   |   |-- dashboard\
|   |   |   |-- AdminDashboardCharts.tsx
|   |   |   |-- DashboardPageHeader.tsx
|   |   |   |-- DashboardQuickActions.tsx
|   |   |   `-- DashboardShell.tsx
|   |   |-- health-directory\
|   |   |   |-- HealthDirectory.tsx
|   |   |   |-- HealthDirectory.tsx.bak
|   |   |   `-- HealthDirectory.tsx.bak2
|   |   |-- health-records\
|   |   |   |-- HealthRecordForm.tsx
|   |   |   |-- RecordActions.tsx
|   |   |   `-- RecordActions.tsx.bak-confirm-20261223124515
|   |   |-- health-visits\
|   |   |   |-- HealthVisitForm.tsx
|   |   |   |-- VisitActions.tsx
|   |   |   `-- VisitActions.tsx.bak-confirm-20261223124515
|   |   |-- households\
|   |   |   |-- HouseholdDeleteButton.tsx
|   |   |   |-- HouseholdForm.tsx
|   |   |   |-- HouseholdForm.tsx.bak
|   |   |   |-- HouseholdSearchInput.tsx
|   |   |   |-- HouseholdSearchInput.tsx.bak-scroll
|   |   |   `-- HouseholdsNotice.tsx
|   |   |-- immunizations\
|   |   |   |-- ImmunizationActions.tsx
|   |   |   |-- ImmunizationActions.tsx.bak-confirm-20261223124515
|   |   |   `-- ImmunizationForm.tsx
|   |   |-- landing\
|   |   |   |-- AnalyticsShowcase.tsx
|   |   |   |-- Community.tsx
|   |   |   |-- FloatingLabels.tsx
|   |   |   |-- Hero.tsx
|   |   |   |-- RevealOnScroll.tsx
|   |   |   `-- Sections.tsx
|   |   |-- layout\
|   |   |   |-- Footer.tsx
|   |   |   `-- Navbar.tsx
|   |   |-- maternal-care\
|   |   |   |-- MaternalActions.tsx
|   |   |   |-- MaternalActions.tsx.bak-confirm-20261223124515
|   |   |   `-- MaternalForm.tsx
|   |   |-- medical-inventory\
|   |   |   |-- InventoryActions.tsx
|   |   |   |-- InventoryActions.tsx.bak-confirm-20261223124515
|   |   |   |-- InventoryForm.tsx
|   |   |   `-- StockOutForm.tsx
|   |   |-- notifications\
|   |   |   |-- MarkAllReadForm.tsx
|   |   |   |-- MarkAllReadForm.tsx.bak-confirm-20261223124515
|   |   |   |-- NotificationBell.tsx
|   |   |   |-- NotificationBellClient.tsx
|   |   |   `-- NotificationBellClient.tsx.bak-confirm-20261223124515
|   |   |-- programs\
|   |   |   |-- ProgramDirectory.tsx
|   |   |   |-- ProgramDirectory.tsx.bak
|   |   |   |-- ProgramDirectory.tsx.bak2
|   |   |   |-- ProgramDirectory.tsx.bak3
|   |   |   |-- ProgramDirectory.tsx.bak4
|   |   |   |-- ProgramDirectory.tsx.bak5
|   |   |   `-- ProgramDirectory.tsx.bak6
|   |   |-- residents\
|   |   |   |-- ResidentDeleteForm.tsx
|   |   |   |-- ResidentDeleteForm.tsx.bak-confirm-20261223124515
|   |   |   |-- ResidentForm.tsx
|   |   |   |-- ResidentSearchInput.tsx
|   |   |   |-- ResidentSearchInput.tsx.bak
|   |   |   |-- ResidentSearchInput.tsx.bak-scroll
|   |   |   |-- ResidentSearchInput.tsx.bak2
|   |   |   |-- ResidentSearchInput.tsx.bak3
|   |   |   |-- ResidentSearchInput.tsx.bak4
|   |   |   `-- ResidentsHeader.tsx
|   |   |-- schedule\
|   |   |   |-- EventForm.tsx
|   |   |   |-- EventForm.tsx.bak-confirm-20261223124515
|   |   |   |-- EventProgress.tsx
|   |   |   |-- EventProgress.tsx.bak
|   |   |   |-- EventProgress.tsx.bak2
|   |   |   |-- EventProgress.tsx.bak3
|   |   |   |-- ScheduleCalendar.tsx
|   |   |   |-- ScheduleCalendar.tsx.bak
|   |   |   |-- ScheduleCalendar.tsx.bak-confirm-20261223124515
|   |   |   `-- ScheduleCalendar.tsx.bak2
|   |   |-- senior-citizens\
|   |   |   |-- SeniorActions.tsx
|   |   |   |-- SeniorActions.tsx.bak-confirm-20261223124515
|   |   |   `-- SeniorForm.tsx
|   |   |-- settings\
|   |   |   |-- AccountForms.tsx
|   |   |   |-- SystemSettingsForm.tsx
|   |   |   `-- SystemSettingsForm.tsx.bak-confirm-20261223124515
|   |   |-- ui\
|   |   |   |-- ConfirmDialog.tsx
|   |   |   |-- Modal.tsx
|   |   |   |-- ScrollRestore.tsx
|   |   |   |-- Toast.tsx
|   |   |   |-- Toast.tsx.bak-confirm-20261223124515
|   |   |   |-- index.tsx
|   |   |   `-- useConfirmGate.ts
|   |   `-- users\
|   |       |-- MenuDismiss.tsx
|   |       |-- MenuDismiss.tsx.bak
|   |       |-- StaffActions.tsx
|   |       |-- StaffForm.tsx
|   |       |-- StaffSearchInput.tsx
|   |       |-- StaffSearchInput.tsx.bak-scroll
|   |       `-- UsersNotice.tsx
|   |-- features\
|   |   |-- analytics\
|   |   |   `-- queries.ts
|   |   |-- announcements\
|   |   |   |-- audience-actions.ts
|   |   |   |-- audience-queries.ts
|   |   |   |-- audience.ts
|   |   |   |-- display.ts
|   |   |   |-- queries.ts
|   |   |   `-- week.ts
|   |   |-- audit-logs\
|   |   |   |-- queries.ts
|   |   |   `-- validation.ts
|   |   |-- child-health\
|   |   |   |-- actions.ts
|   |   |   |-- queries.ts
|   |   |   |-- suggestions.ts
|   |   |   `-- validation.ts
|   |   |-- dashboards\
|   |   |   `-- queries.ts
|   |   |-- health-directory\
|   |   |   |-- access.ts
|   |   |   |-- queries.ts
|   |   |   `-- suggestions.ts
|   |   |-- health-records\
|   |   |   |-- actions.ts
|   |   |   |-- queries.ts
|   |   |   `-- validation.ts
|   |   |-- health-visits\
|   |   |   |-- actions.ts
|   |   |   |-- queries.ts
|   |   |   `-- validation.ts
|   |   |-- households\
|   |   |   |-- actions.ts
|   |   |   |-- actions.ts.bak
|   |   |   |-- notice.ts
|   |   |   |-- notice.ts.bak
|   |   |   |-- queries.ts
|   |   |   |-- queries.ts.bak
|   |   |   |-- suggestions.ts
|   |   |   |-- suggestions.ts.bak
|   |   |   |-- validation.ts
|   |   |   `-- validation.ts.bak
|   |   |-- immunizations\
|   |   |   |-- actions.ts
|   |   |   |-- queries.ts
|   |   |   |-- suggestions.ts
|   |   |   `-- validation.ts
|   |   |-- maternal-care\
|   |   |   |-- actions.ts
|   |   |   |-- queries.ts
|   |   |   |-- suggestions.ts
|   |   |   `-- validation.ts
|   |   |-- medical-inventory\
|   |   |   |-- access.ts
|   |   |   |-- actions.ts
|   |   |   |-- expiry.ts
|   |   |   |-- queries.ts
|   |   |   `-- validation.ts
|   |   |-- notifications\
|   |   |   |-- actions.ts
|   |   |   `-- queries.ts
|   |   |-- programs\
|   |   |   `-- queries.ts
|   |   |-- reports\
|   |   |   `-- queries.ts
|   |   |-- residents\
|   |   |   |-- actions.ts
|   |   |   |-- queries.ts
|   |   |   |-- queries.ts.bak3
|   |   |   |-- search.ts
|   |   |   |-- suggestions.ts
|   |   |   |-- suggestions.ts.bak
|   |   |   |-- types.ts
|   |   |   `-- validation.ts
|   |   |-- schedule\
|   |   |   |-- actions.ts
|   |   |   |-- calendar.ts
|   |   |   |-- progress.ts
|   |   |   |-- queries.ts
|   |   |   |-- types.ts
|   |   |   `-- validation.ts
|   |   |-- senior-citizens\
|   |   |   |-- actions.ts
|   |   |   |-- queries.ts
|   |   |   |-- suggestions.ts
|   |   |   `-- validation.ts
|   |   |-- settings\
|   |   |   |-- actions.ts
|   |   |   |-- queries.ts
|   |   |   |-- system-validation.ts
|   |   |   `-- validation.ts
|   |   `-- users\
|   |       |-- access.ts
|   |       |-- actions.ts
|   |       |-- notice.ts
|   |       |-- queries.ts
|   |       |-- suggestions.ts
|   |       |-- suggestions.ts.bak
|   |       `-- validation.ts
|   |-- lib\
|   |   |-- auth.ts
|   |   |-- dashboard-nav.ts
|   |   |-- dates.ts
|   |   |-- db.ts
|   |   |-- landing-stats.ts
|   |   |-- roles.ts
|   |   |-- session-user.ts
|   |   `-- session.ts
|   |-- styles\
|   |   |-- analytics.css
|   |   |-- announcements.css
|   |   |-- dashboard.css
|   |   |-- design-pilot.css
|   |   |-- design-system.css
|   |   |-- health-directory.css
|   |   |-- health-visits.css
|   |   |-- households.css
|   |   |-- households.css.bak
|   |   |-- landing.css
|   |   |-- login.css
|   |   |-- medical-inventory.css
|   |   |-- neumorphic-pilot.css
|   |   |-- neumorphic-standard.css
|   |   |-- neumorphic-typography.css
|   |   |-- neumorphic-typography.css.bak-confirm-20261223124515
|   |   |-- notification-bell.css
|   |   |-- notifications.css
|   |   |-- programs.css
|   |   |-- residents.css
|   |   |-- schedule.css
|   |   |-- settings.css
|   |   |-- staff-form.css
|   |   `-- users.css
|   `-- proxy.ts
|-- .gitignore
|-- AGENTS.md
|-- DESIGN.md
|-- README.md
|-- build.log
|-- check-login.sh
|-- eslint.config.mjs
|-- next.config.ts
|-- package-lock.json
|-- package.json
|-- tree_structure.md
`-- tsconfig.json
```
