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
|   |   |   |-- layout.tsx
|   |   |   `-- layout.tsx.bak-center-20261226135428
|   |   |-- analytics\
|   |   |   |-- population\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   |-- layout.tsx.bak-center-20261226135428
|   |   |   |-- page.tsx
|   |   |   |-- page.tsx.bak-allicons-20261224144004
|   |   |   |-- page.tsx.bak-apply-20261224141339
|   |   |   |-- page.tsx.bak-band-20261224144737
|   |   |   |-- page.tsx.bak-curve-20261224142920
|   |   |   |-- page.tsx.bak-line-20261224141753
|   |   |   |-- page.tsx.bak-pension-icon-20261224151437
|   |   |   |-- page.tsx.bak-remove-20261224142603
|   |   |   |-- page.tsx.bak-remove-pages-20261224151245
|   |   |   |-- page.tsx.bak-split-20261224115931
|   |   |   `-- page.tsx.bak-wire-20261224142342
|   |   |-- announcements\
|   |   |   |-- [id]\
|   |   |   |   |-- page.tsx
|   |   |   |   `-- page.tsx.bak-datefmt-20261226141219
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   |-- page.tsx
|   |   |   `-- page.tsx.bak-datefmt-20261226141219
|   |   |-- api\
|   |   |   `-- auth\
|   |   |       |-- login\
|   |   |       |   `-- route.ts
|   |   |       `-- logout\
|   |   |           `-- route.ts
|   |   |-- audit-logs\
|   |   |   |-- layout.tsx
|   |   |   |-- page.tsx
|   |   |   |-- page.tsx.bak-cards-20261226131041
|   |   |   |-- page.tsx.bak-date-split-20261226130744
|   |   |   |-- page.tsx.bak-datefmt-20261226135848
|   |   |   |-- page.tsx.bak-design-20261226125203
|   |   |   |-- page.tsx.bak-filter-20261226124954
|   |   |   |-- page.tsx.bak-noip-20261226130506
|   |   |   |-- page.tsx.bak-page5-20261226131533
|   |   |   |-- page.tsx.bak-page8-20261226124555
|   |   |   |-- page.tsx.bak-panel-20261226125534
|   |   |   `-- page.tsx.bak-user-cell-20261226132214
|   |   |-- child-health\
|   |   |   |-- [id]\
|   |   |   |   |-- edit\
|   |   |   |   |   `-- page.tsx
|   |   |   |   |-- page.tsx
|   |   |   |   `-- page.tsx.bak-datefmt-20261226141500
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
|   |   |   |   |-- page.tsx
|   |   |   |   `-- page.tsx.bak-datefmt-20261226141500
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   `-- page.tsx
|   |   |-- healthworker\
|   |   |   |-- dashboard\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   `-- layout.tsx.bak-center-20261226135428
|   |   |-- households\
|   |   |   |-- [id]\
|   |   |   |   |-- edit\
|   |   |   |   |   `-- page.tsx
|   |   |   |   |-- page.tsx
|   |   |   |   |-- page.tsx.bak
|   |   |   |   `-- page.tsx.bak-datefmt-20261226141836
|   |   |   |-- create\
|   |   |   |   |-- page.tsx
|   |   |   |   `-- page.tsx.bak
|   |   |   |-- layout.tsx
|   |   |   |-- page.tsx
|   |   |   |-- page.tsx.bak
|   |   |   |-- page.tsx.bak-before-restore-84252
|   |   |   |-- page.tsx.bak-clear-1798032593832
|   |   |   |-- page.tsx.bak-clearbtn-20261223215634
|   |   |   `-- page.tsx.bak2
|   |   |-- immunizations\
|   |   |   |-- [id]\
|   |   |   |   |-- edit\
|   |   |   |   |   `-- page.tsx
|   |   |   |   |-- page.tsx
|   |   |   |   `-- page.tsx.bak-datefmt-20261226141500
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
|   |   |   |   |-- page.tsx
|   |   |   |   `-- page.tsx.bak-datefmt-20261226141500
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
|   |   |   |-- layout.tsx.bak-center-20261226135428
|   |   |   |-- page.tsx
|   |   |   |-- page.tsx.bak-apply-20261223144926
|   |   |   |-- page.tsx.bak-autofilter-20261223211725
|   |   |   |-- page.tsx.bak-badge-20261223205557
|   |   |   |-- page.tsx.bak-before-undo-103496
|   |   |   |-- page.tsx.bak-charts-20261223145416
|   |   |   |-- page.tsx.bak-clear2-20261223213319
|   |   |   |-- page.tsx.bak-clear3-20261223215125
|   |   |   |-- page.tsx.bak-clearbtn-20261223215634
|   |   |   |-- page.tsx.bak-datefmt-20261226142021
|   |   |   |-- page.tsx.bak-filter-20261223211106
|   |   |   |-- page.tsx.bak-groups-20261224074057
|   |   |   |-- page.tsx.bak-groups2-20261224074201
|   |   |   |-- page.tsx.bak-keys-20261224075553
|   |   |   |-- page.tsx.bak-mobilecard-20261223222912
|   |   |   |-- page.tsx.bak-pager-20261224075504
|   |   |   |-- page.tsx.bak-pergroup-20261224080155
|   |   |   |-- page.tsx.bak-range-20261224080249
|   |   |   |-- page.tsx.bak-records-20261223151956
|   |   |   |-- page.tsx.bak-status-20261223161549
|   |   |   |-- page.tsx.bak-status-col-20261223205716
|   |   |   |-- page.tsx.bak-suggest-20261223211943
|   |   |   |-- page.tsx.bak-suggest-20261223212142
|   |   |   `-- page.tsx.bak-ui-20261223140255
|   |   |-- notifications\
|   |   |   |-- layout.tsx
|   |   |   |-- page.tsx
|   |   |   |-- page.tsx.bak-closex-20261224110534
|   |   |   |-- page.tsx.bak-datefmt-20261226135848
|   |   |   |-- page.tsx.bak-pager-20261224081340
|   |   |   |-- page.tsx.bak-search-20261224081734
|   |   |   `-- page.tsx.bak-suggest-20261224082234
|   |   |-- official\
|   |   |   |-- dashboard\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   `-- layout.tsx.bak-center-20261226135428
|   |   |-- reports\
|   |   |   |-- [type]\
|   |   |   |   |-- csv\
|   |   |   |   |   `-- route.ts
|   |   |   |   |-- page.tsx
|   |   |   |   |-- page.tsx.bak-actions-20261224121744
|   |   |   |   |-- page.tsx.bak-actions-20261224121744.bak-arrow-20261224135839
|   |   |   |   |-- page.tsx.bak-actions-20261224121744.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |   |-- page.tsx.bak-actions-20261224121744.bak-text-20261224135947
|   |   |   |   |-- page.tsx.bak-build-20261224120811
|   |   |   |   |-- page.tsx.bak-build-20261224120811.bak-arrow-20261224135839
|   |   |   |   |-- page.tsx.bak-build-20261224120811.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |   |-- page.tsx.bak-build-20261224120811.bak-text-20261224135947
|   |   |   |   |-- page.tsx.bak-css-20261224153255
|   |   |   |   |-- page.tsx.bak-navremove-20261224121842
|   |   |   |   |-- page.tsx.bak-navremove-20261224121842.bak-arrow-20261224135839
|   |   |   |   |-- page.tsx.bak-navremove-20261224121842.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |   |-- page.tsx.bak-navremove-20261224121842.bak-text-20261224135947
|   |   |   |   |-- page.tsx.bak-navremove-20261224121943
|   |   |   |   |-- page.tsx.bak-navremove-20261224121943.bak-arrow-20261224135839
|   |   |   |   |-- page.tsx.bak-navremove-20261224121943.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |   |-- page.tsx.bak-navremove-20261224121943.bak-text-20261224135947
|   |   |   |   |-- page.tsx.bak-workbench-20261224130145
|   |   |   |   |-- page.tsx.bak-workbench-20261224130145.bak-arrow-20261224135839
|   |   |   |   |-- page.tsx.bak-workbench-20261224130145.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |   `-- page.tsx.bak-workbench-20261224130145.bak-text-20261224135947
|   |   |   |-- layout.tsx
|   |   |   |-- page.tsx
|   |   |   |-- page.tsx.bak-analytics-20261224112725
|   |   |   |-- page.tsx.bak-analytics-20261224112810
|   |   |   |-- page.tsx.bak-analytics-20261224114937
|   |   |   |-- page.tsx.bak-back-20261224134239
|   |   |   |-- page.tsx.bak-css-20261224153255
|   |   |   |-- page.tsx.bak-fix-20261224115130
|   |   |   |-- page.tsx.bak-list-20261224133758
|   |   |   |-- page.tsx.bak-list-20261224133820
|   |   |   |-- page.tsx.bak-sort-20261224140205
|   |   |   `-- page.tsx.bak-split-20261224115931
|   |   |-- residents\
|   |   |   |-- [id]\
|   |   |   |   |-- edit\
|   |   |   |   |   `-- page.tsx
|   |   |   |   |-- page.tsx
|   |   |   |   `-- page.tsx.bak-datefmt-20261226141836
|   |   |   |-- create\
|   |   |   |   `-- page.tsx
|   |   |   |-- layout.tsx
|   |   |   |-- layout.tsx.bak-center-20261226135428
|   |   |   |-- page.tsx
|   |   |   |-- page.tsx.bak-clearbtn-20261223215634
|   |   |   |-- page.tsx.bak-datefmt-20261226135848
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
|   |   |   |-- page.tsx.bak-toggle-20261223132637
|   |   |   |-- page.tsx.bak-year
|   |   |   `-- page.tsx.bak-year-20261223134403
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
|   |   |   |-- layout.tsx.bak-center-20261226135428
|   |   |   |-- page.tsx
|   |   |   |-- page.tsx.bak
|   |   |   |-- page.tsx.bak-before-restore-84252
|   |   |   |-- page.tsx.bak-clear-1798032593863
|   |   |   |-- page.tsx.bak-clearbtn-20261223215634
|   |   |   `-- page.tsx.bak-rpp-20261226135030
|   |   |-- favicon.ico
|   |   |-- globals.css
|   |   |-- layout.tsx
|   |   |-- layout.tsx.bak
|   |   |-- layout.tsx.bak-scroll
|   |   |-- layout.tsx.bak-tooltip-20261223133356
|   |   `-- page.tsx
|   |-- components\
|   |   |-- analytics\
|   |   |   |-- AnalyticsDonut.tsx
|   |   |   |-- AnalyticsIcon.tsx
|   |   |   |-- ProgramLineChart.tsx
|   |   |   |-- ProgramLineChart.tsx.bak-bars-20261224143525
|   |   |   |-- ProgramLineChart.tsx.bak-five-20261224143036
|   |   |   |-- ProgramLineChart.tsx.bak-icons-20261224143651
|   |   |   `-- ProgramLineChart.tsx.bak-rows-20261224143249
|   |   |-- announcements\
|   |   |   `-- AnnouncementPreviewForm.tsx
|   |   |-- audit-logs\
|   |   |   |-- AuditFilter.tsx
|   |   |   `-- AuditIcon.tsx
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
|   |   |   |-- DashboardShell.tsx
|   |   |   `-- DashboardShell.tsx.bak-center-20261226135428
|   |   |-- health-directory\
|   |   |   |-- HealthDirectory.tsx
|   |   |   |-- HealthDirectory.tsx.bak
|   |   |   |-- HealthDirectory.tsx.bak-before-restore-84252
|   |   |   |-- HealthDirectory.tsx.bak-clear-1798032593872
|   |   |   |-- HealthDirectory.tsx.bak-clearbtn-20261223215634
|   |   |   |-- HealthDirectory.tsx.bak-datefmt-20261226142356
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
|   |   |   |-- HouseholdDeleteButton.tsx.bak-delete-20261226142629
|   |   |   |-- HouseholdDeleteButton.tsx.bak-deletelabel-20261223224734
|   |   |   |-- HouseholdDeleteButton.tsx.bak-list-20261226143938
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
|   |   |   |-- InventoryActions.tsx.bak-fixuse-20261223223432
|   |   |   |-- InventoryActions.tsx.bak-portal-20261223223405
|   |   |   |-- InventoryCharts.tsx
|   |   |   |-- InventoryCharts.tsx.bak-box-20261223151003
|   |   |   |-- InventoryCharts.tsx.bak-broken-20261223152337
|   |   |   |-- InventoryCharts.tsx.bak-broken-20261223152416
|   |   |   |-- InventoryCharts.tsx.bak-cards-20261223153438
|   |   |   |-- InventoryCharts.tsx.bak-flow-20261223151514
|   |   |   |-- InventoryCharts.tsx.bak-icon-20261223153833
|   |   |   |-- InventoryCharts.tsx.bak-icons-20261223151124
|   |   |   |-- InventoryCharts.tsx.bak-labels-20261223154155
|   |   |   |-- InventoryCharts.tsx.bak-noheading-20261223220723
|   |   |   |-- InventoryCharts.tsx.bak-outerbox-20261223220818
|   |   |   |-- InventoryCharts.tsx.bak-paging-20261223221609
|   |   |   |-- InventoryCharts.tsx.bak-records-20261223151956
|   |   |   |-- InventoryCharts.tsx.bak-records-20261223220318
|   |   |   |-- InventoryForm.tsx
|   |   |   |-- InventoryRecordList.tsx
|   |   |   |-- InventoryRecordList.tsx.bak-icon-20261223153833
|   |   |   |-- PagedDirectory.tsx
|   |   |   |-- PagedDirectory.tsx.bak-before-undo-103496
|   |   |   |-- PagedDirectory.tsx.bak-range-20261224080249
|   |   |   |-- PagedRecordList.tsx
|   |   |   `-- StockOutForm.tsx
|   |   |-- notifications\
|   |   |   |-- CloseDetailsButton.tsx
|   |   |   |-- MarkAllReadForm.tsx
|   |   |   |-- MarkAllReadForm.tsx.bak-confirm-20261223124515
|   |   |   |-- NotificationBell.tsx
|   |   |   |-- NotificationBell.tsx.bak-datefmt-20261226142145
|   |   |   |-- NotificationBellClient.tsx
|   |   |   |-- NotificationBellClient.tsx.bak-confirm-20261223124515
|   |   |   |-- NotificationBellClient.tsx.bak-datefmt-20261226142145
|   |   |   |-- NotificationBellClient.tsx.bak-suspense-20261224115401
|   |   |   `-- NotificationBellClient.tsx.bak-suspense-20261224115546
|   |   |-- programs\
|   |   |   |-- ProgramDirectory.tsx
|   |   |   |-- ProgramDirectory.tsx.bak
|   |   |   |-- ProgramDirectory.tsx.bak-before-restore-84252
|   |   |   |-- ProgramDirectory.tsx.bak-clear-1798032593880
|   |   |   |-- ProgramDirectory.tsx.bak-clearbtn-20261223215634
|   |   |   |-- ProgramDirectory.tsx.bak-datefmt-20261226142356
|   |   |   |-- ProgramDirectory.tsx.bak2
|   |   |   |-- ProgramDirectory.tsx.bak3
|   |   |   |-- ProgramDirectory.tsx.bak4
|   |   |   |-- ProgramDirectory.tsx.bak5
|   |   |   `-- ProgramDirectory.tsx.bak6
|   |   |-- reports\
|   |   |   |-- ReportBackButton.tsx
|   |   |   |-- ReportBackButton.tsx.bak-arrow-20261224134349
|   |   |   |-- ReportBackButton.tsx.bak-arrow-20261224134452
|   |   |   |-- ReportBackButton.tsx.bak-green-20261224134600
|   |   |   |-- ReportPrintButton.tsx
|   |   |   |-- ReportWorkbench.tsx
|   |   |   |-- ReportWorkbench.tsx.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-back-20261224130649
|   |   |   |-- ReportWorkbench.tsx.bak-back-20261224130649.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-back-20261224130649.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-back-20261224130649.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-backcorner-20261224134134
|   |   |   |-- ReportWorkbench.tsx.bak-backcorner-20261224134134.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-backcorner-20261224134134.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-backcorner-20261224134134.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-bottom-20261224132026
|   |   |   |-- ReportWorkbench.tsx.bak-bottom-20261224132026.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-bottom-20261224132026.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-bottom-20261224132026.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-child-default-20261224153549
|   |   |   |-- ReportWorkbench.tsx.bak-corner-20261224131516
|   |   |   |-- ReportWorkbench.tsx.bak-corner-20261224131516.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-corner-20261224131516.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-corner-20261224131516.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-default-cols-20261224152439
|   |   |   |-- ReportWorkbench.tsx.bak-filter-label-20261224152600
|   |   |   |-- ReportWorkbench.tsx.bak-filterrow-20261224135435
|   |   |   |-- ReportWorkbench.tsx.bak-filterrow-20261224135435.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-filterrow-20261224135435.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-filterrow-20261224135435.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-fix-20261224131731
|   |   |   |-- ReportWorkbench.tsx.bak-fix-20261224131731.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-fix-20261224131731.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-fix-20261224131731.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-layout-20261224132732
|   |   |   |-- ReportWorkbench.tsx.bak-layout-20261224132732.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-layout-20261224132732.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-layout-20261224132732.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-paging-20261224140726
|   |   |   |-- ReportWorkbench.tsx.bak-rect-20261224131202
|   |   |   |-- ReportWorkbench.tsx.bak-rect-20261224131202.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-rect-20261224131202.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-rect-20261224131202.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-rect-20261224131237
|   |   |   |-- ReportWorkbench.tsx.bak-rect-20261224131237.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-rect-20261224131237.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-rect-20261224131237.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-theme-20261224132313
|   |   |   |-- ReportWorkbench.tsx.bak-theme-20261224132313.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-theme-20261224132313.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-theme-20261224132313.bak-text-20261224135947
|   |   |   |-- ReportWorkbench.tsx.bak-toolbar-20261224130924
|   |   |   |-- ReportWorkbench.tsx.bak-toolbar-20261224130924.bak-arrow-20261224135839
|   |   |   |-- ReportWorkbench.tsx.bak-toolbar-20261224130924.bak-arrow-20261224135839.bak-text-20261224135947
|   |   |   `-- ReportWorkbench.tsx.bak-toolbar-20261224130924.bak-text-20261224135947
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
|   |   |   |-- EventProgress.tsx.bak-events-20261223134941
|   |   |   |-- EventProgress.tsx.bak2
|   |   |   |-- EventProgress.tsx.bak3
|   |   |   |-- ScheduleCalendar.tsx
|   |   |   |-- ScheduleCalendar.tsx.bak
|   |   |   |-- ScheduleCalendar.tsx.bak-arrows-20261223131106
|   |   |   |-- ScheduleCalendar.tsx.bak-calendar-20261223130255
|   |   |   |-- ScheduleCalendar.tsx.bak-confirm-20261223124515
|   |   |   |-- ScheduleCalendar.tsx.bak-heading-20261223130842
|   |   |   |-- ScheduleCalendar.tsx.bak-holidays-20261223131743
|   |   |   |-- ScheduleCalendar.tsx.bak-icon-20261223132848
|   |   |   |-- ScheduleCalendar.tsx.bak-toggle-20261223132637
|   |   |   |-- ScheduleCalendar.tsx.bak-toggle-color-20261223133638
|   |   |   |-- ScheduleCalendar.tsx.bak-year-20261223134403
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
|   |   |   |-- ConfirmDialog.tsx.bak-red-20261226143434
|   |   |   |-- ConfirmDialog.tsx.bak-red-20261226143510
|   |   |   |-- Modal.tsx
|   |   |   |-- Modal.tsx.bak-center-20261223224247
|   |   |   |-- Modal.tsx.bak-show-20261223224444
|   |   |   |-- ScrollRestore.tsx
|   |   |   |-- ScrollRestore.tsx.bak-suspense-20261226130102
|   |   |   |-- SearchClearLink.tsx
|   |   |   |-- Toast.tsx
|   |   |   |-- Toast.tsx.bak-confirm-20261223124515
|   |   |   |-- TooltipLayer.tsx
|   |   |   |-- index.tsx
|   |   |   `-- useConfirmGate.ts
|   |   `-- users\
|   |       |-- MenuDismiss.tsx
|   |       |-- MenuDismiss.tsx.bak
|   |       |-- MenuDismiss.tsx.bak-filter-20261223211106
|   |       |-- MenuDismiss.tsx.bak-viewfix-20261224082901
|   |       |-- StaffActions.tsx
|   |       |-- StaffForm.tsx
|   |       |-- StaffSearchInput.tsx
|   |       |-- StaffSearchInput.tsx.bak-scroll
|   |       `-- UsersNotice.tsx
|   |-- features\
|   |   |-- analytics\
|   |   |   |-- population.ts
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
|   |   |   |-- queries.ts.bak-page5-20261226131533
|   |   |   |-- queries.ts.bak-page8-20261226124555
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
|   |   |   |-- chart-data.ts
|   |   |   |-- chart-data.ts.bak-lowfirst-20261223204444
|   |   |   |-- chart-queries.ts
|   |   |   |-- expiry.ts
|   |   |   |-- expiry.ts.bak-countdown-20261223210734
|   |   |   |-- queries.ts
|   |   |   |-- records-queries.ts
|   |   |   |-- records-queries.ts.bak-fix-20261224115130
|   |   |   |-- stock.ts
|   |   |   |-- suggestions.ts
|   |   |   |-- suggestions.ts.bak-suggest-20261223212142
|   |   |   `-- validation.ts
|   |   |-- notifications\
|   |   |   |-- actions.ts
|   |   |   |-- queries.ts
|   |   |   |-- queries.ts.bak-case-20261224082408
|   |   |   |-- queries.ts.bak-search-20261224081734
|   |   |   |-- suggestions.ts
|   |   |   `-- suggestions.ts.bak-case-20261224082408
|   |   |-- programs\
|   |   |   `-- queries.ts
|   |   |-- reports\
|   |   |   |-- queries.ts
|   |   |   |-- records.ts
|   |   |   `-- records.ts.bak-name-20261224140353
|   |   |-- residents\
|   |   |   |-- actions.ts
|   |   |   |-- queries.ts
|   |   |   |-- queries.ts.bak-rpp-20261226135030
|   |   |   |-- queries.ts.bak3
|   |   |   |-- search.ts
|   |   |   |-- suggestions.ts
|   |   |   |-- suggestions.ts.bak
|   |   |   |-- types.ts
|   |   |   `-- validation.ts
|   |   |-- schedule\
|   |   |   |-- actions.ts
|   |   |   |-- calendar.ts
|   |   |   |-- completed.ts
|   |   |   |-- completed.ts.bak-20261223132848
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
|   |   |   |-- date-format.ts
|   |   |   |-- health-center-name.ts
|   |   |   |-- queries.ts
|   |   |   |-- records-per-page.ts
|   |   |   |-- system-validation.ts
|   |   |   `-- validation.ts
|   |   `-- users\
|   |       |-- access.ts
|   |       |-- actions.ts
|   |       |-- notice.ts
|   |       |-- queries.ts
|   |       |-- queries.ts.bak-rpp-20261226135030
|   |       |-- suggestions.ts
|   |       |-- suggestions.ts.bak
|   |       `-- validation.ts
|   |-- lib\
|   |   |-- auth.ts
|   |   |-- dashboard-nav.ts
|   |   |-- date-format.ts
|   |   |-- dates.ts
|   |   |-- db.ts
|   |   |-- landing-stats.ts
|   |   |-- roles.ts
|   |   |-- session-user.ts
|   |   `-- session.ts
|   |-- styles\
|   |   |-- analytics-icons.css
|   |   |-- analytics-icons.css.bak-align-hero-20261224151641
|   |   |-- analytics-icons.css.bak-arrange-20261224145506
|   |   |-- analytics-icons.css.bak-arrange-20261224145557
|   |   |-- analytics-icons.css.bak-band-20261224144737
|   |   |-- analytics-icons.css.bak-clean-20261224145939
|   |   |-- analytics-icons.css.bak-close-gap-20261224150850
|   |   |-- analytics-icons.css.bak-close-more-20261224150937
|   |   |-- analytics-icons.css.bak-container-20261224144902
|   |   |-- analytics-icons.css.bak-desc-below-20261224150722
|   |   |-- analytics-icons.css.bak-exact-20261224145158
|   |   |-- analytics-icons.css.bak-fixall-20261224150156
|   |   |-- analytics-icons.css.bak-header-20261224150425
|   |   |-- analytics-icons.css.bak-hero-bar-20261224151758
|   |   |-- analytics-icons.css.bak-hero-inset-20261224151900
|   |   |-- analytics-icons.css.bak-one-bar-20261224151554
|   |   |-- analytics-icons.css.bak-pension-icon-20261224151437
|   |   |-- analytics-icons.css.bak-reports-topbar-20261224152949
|   |   |-- analytics-icons.css.bak-schedule-20261224145338
|   |   |-- analytics-icons.css.bak-schedule-type-20261224150627
|   |   |-- analytics-icons.css.bak-topbar-20261224152049
|   |   |-- analytics-icons.css.bak-topbar-all-20261224153156
|   |   |-- analytics-icons.css.bak-topbar-exact-20261224153113
|   |   |-- analytics-icons.css.bak-undo-20261224145709
|   |   |-- analytics.css
|   |   |-- announcements.css
|   |   |-- audit-logs.css
|   |   |-- audit-logs.css.bak-cards-20261226131041
|   |   |-- audit-logs.css.bak-cards-theme-20261226131908
|   |   |-- audit-logs.css.bak-design-20261226125203
|   |   |-- audit-logs.css.bak-fit-20261226131231
|   |   |-- audit-logs.css.bak-header-20261226131409
|   |   |-- audit-logs.css.bak-hover-20261226132352
|   |   |-- audit-logs.css.bak-icons-20261226131648
|   |   |-- audit-logs.css.bak-noip-20261226130506
|   |   |-- audit-logs.css.bak-panel-20261226125534
|   |   |-- audit-logs.css.bak-user-box-20261226132042
|   |   |-- audit-logs.css.bak-user-strip-20261226132700
|   |   |-- danger-buttons.css
|   |   |-- dashboard.css
|   |   |-- design-pilot.css
|   |   |-- design-system.css
|   |   |-- health-directory.css
|   |   |-- health-visits.css
|   |   |-- household-delete.css
|   |   |-- households.css
|   |   |-- households.css.bak
|   |   |-- landing.css
|   |   |-- login.css
|   |   |-- medical-inventory.css
|   |   |-- medical-inventory.css.bak-align-20261223221107
|   |   |-- medical-inventory.css.bak-apply-20261223144926
|   |   |-- medical-inventory.css.bak-autofilter-20261223211725
|   |   |-- medical-inventory.css.bak-box-20261223151003
|   |   |-- medical-inventory.css.bak-cards-20261223153438
|   |   |-- medical-inventory.css.bak-charts-20261223145416
|   |   |-- medical-inventory.css.bak-countdown-20261223210734
|   |   |-- medical-inventory.css.bak-divider-20261224075129
|   |   |-- medical-inventory.css.bak-divider-20261224075309
|   |   |-- medical-inventory.css.bak-dots-20261223222724
|   |   |-- medical-inventory.css.bak-fill-20261224072705
|   |   |-- medical-inventory.css.bak-filter-20261223211106
|   |   |-- medical-inventory.css.bak-flow-20261223151514
|   |   |-- medical-inventory.css.bak-groups-20261224074057
|   |   |-- medical-inventory.css.bak-header-20261224074831
|   |   |-- medical-inventory.css.bak-icons-20261223151124
|   |   |-- medical-inventory.css.bak-mobile-20261223222325
|   |   |-- medical-inventory.css.bak-mobile2-20261223222603
|   |   |-- medical-inventory.css.bak-mobilecard-20261223222912
|   |   |-- medical-inventory.css.bak-nudge-20261223223130
|   |   |-- medical-inventory.css.bak-paging-20261223221609
|   |   |-- medical-inventory.css.bak-pill-20261224074922
|   |   |-- medical-inventory.css.bak-records-20261223151956
|   |   |-- medical-inventory.css.bak-rows-20261224074713
|   |   |-- medical-inventory.css.bak-status-20261223161549
|   |   |-- medical-inventory.css.bak-status-col-20261223205717
|   |   |-- medical-inventory.css.bak-ui-20261223140255
|   |   |-- neumorphic-pilot.css
|   |   |-- neumorphic-standard.css
|   |   |-- neumorphic-typography.css
|   |   |-- neumorphic-typography.css.bak-apply-20261223144926
|   |   |-- neumorphic-typography.css.bak-arrange-20261223130548
|   |   |-- neumorphic-typography.css.bak-arrows-20261223131106
|   |   |-- neumorphic-typography.css.bak-calendar-20261223130255
|   |   |-- neumorphic-typography.css.bak-center-20261223223930
|   |   |-- neumorphic-typography.css.bak-confirm-20261223124515
|   |   |-- neumorphic-typography.css.bak-dialog-20261223125246
|   |   |-- neumorphic-typography.css.bak-event-cards-20261223134049
|   |   |-- neumorphic-typography.css.bak-events-20261223134941
|   |   |-- neumorphic-typography.css.bak-heading-20261223130842
|   |   |-- neumorphic-typography.css.bak-holiday-pill-20261223134720
|   |   |-- neumorphic-typography.css.bak-holidays-20261223131743
|   |   |-- neumorphic-typography.css.bak-icon-20261223132848
|   |   |-- neumorphic-typography.css.bak-menu-20261223223405
|   |   |-- neumorphic-typography.css.bak-show-20261223224444
|   |   |-- neumorphic-typography.css.bak-space-20261223133829
|   |   |-- neumorphic-typography.css.bak-today-align-20261223131512
|   |   |-- neumorphic-typography.css.bak-today-tag-20261223131405
|   |   |-- neumorphic-typography.css.bak-toggle-20261223132637
|   |   |-- neumorphic-typography.css.bak-toggle-color-20261223133638
|   |   |-- neumorphic-typography.css.bak-tooltip-20261223133356
|   |   |-- neumorphic-typography.css.bak-tooltip-white-20261223135233
|   |   |-- neumorphic-typography.css.bak-year-20261223134403
|   |   |-- notification-bell.css
|   |   |-- notification-bell.css.bak-closex-20261224110534
|   |   |-- notification-bell.css.bak-redesign-20261224110027
|   |   |-- notifications.css
|   |   |-- notifications.css.bak-clean-20261224091104
|   |   |-- notifications.css.bak-closex-20261224110534
|   |   |-- notifications.css.bak-pagerhover-20261224110223
|   |   |-- notifications.css.bak-pagerlinks-20261224110647
|   |   |-- notifications.css.bak-search-20261224081734
|   |   |-- notifications.css.bak-suggest-20261224082234
|   |   |-- notifications.css.bak-typered-20261224105539
|   |   |-- notifications.css.bak-viewfix-20261224082901
|   |   |-- notifications.css.bak-viewpanel-20261224082716
|   |   |-- program-chart.css
|   |   |-- programs.css
|   |   |-- reports.css
|   |   |-- reports.css.bak-actions-20261224121744
|   |   |-- reports.css.bak-apply-20261224133507
|   |   |-- reports.css.bak-apply-20261224133507.bak-text-20261224135947
|   |   |-- reports.css.bak-apply-20261224141339
|   |   |-- reports.css.bak-back-20261224130649
|   |   |-- reports.css.bak-backcorner-20261224134134
|   |   |-- reports.css.bak-backcorner-20261224134134.bak-text-20261224135947
|   |   |-- reports.css.bak-cardpad-20261224132829
|   |   |-- reports.css.bak-cardpad-20261224132829.bak-text-20261224135947
|   |   |-- reports.css.bak-center-20261224135644
|   |   |-- reports.css.bak-center-20261224135644.bak-text-20261224135947
|   |   |-- reports.css.bak-corner-20261224131516
|   |   |-- reports.css.bak-filtergreen-20261224135803
|   |   |-- reports.css.bak-filtergreen-20261224135803.bak-text-20261224135947
|   |   |-- reports.css.bak-filterleft-20261224135530
|   |   |-- reports.css.bak-filterleft-20261224135530.bak-text-20261224135947
|   |   |-- reports.css.bak-filterrow-20261224135435
|   |   |-- reports.css.bak-filterrow-20261224135435.bak-text-20261224135947
|   |   |-- reports.css.bak-fix-20261224131731
|   |   |-- reports.css.bak-greenhead-20261224135730
|   |   |-- reports.css.bak-greenhead-20261224135730.bak-text-20261224135947
|   |   |-- reports.css.bak-header-20261224133934
|   |   |-- reports.css.bak-header-20261224133934.bak-text-20261224135947
|   |   |-- reports.css.bak-layout-20261224132732
|   |   |-- reports.css.bak-layout-20261224132732.bak-text-20261224135947
|   |   |-- reports.css.bak-list-20261224133758
|   |   |-- reports.css.bak-list-20261224133758.bak-text-20261224135947
|   |   |-- reports.css.bak-list-20261224133820
|   |   |-- reports.css.bak-list-20261224133820.bak-text-20261224135947
|   |   |-- reports.css.bak-match-20261224133025
|   |   |-- reports.css.bak-match-20261224133025.bak-text-20261224135947
|   |   |-- reports.css.bak-more-20261224134721
|   |   |-- reports.css.bak-more-20261224134721.bak-text-20261224135947
|   |   |-- reports.css.bak-paging-20261224140726
|   |   |-- reports.css.bak-rect-20261224131202
|   |   |-- reports.css.bak-rect-20261224131237
|   |   |-- reports.css.bak-revertsize-20261224140845
|   |   |-- reports.css.bak-row-20261224122606
|   |   |-- reports.css.bak-text-20261224135947
|   |   |-- reports.css.bak-toolbar-20261224130924
|   |   |-- reports.css.bak-type-20261224133250
|   |   |-- reports.css.bak-type-20261224133250.bak-text-20261224135947
|   |   |-- reports.css.bak-up-20261224134643
|   |   |-- reports.css.bak-up-20261224134643.bak-text-20261224135947
|   |   |-- reports.css.bak-workbench-20261224130145
|   |   |-- residents.css
|   |   |-- residents.css.bak-pager-20261224081340
|   |   |-- schedule.css
|   |   |-- settings.css
|   |   |-- staff-form.css
|   |   `-- users.css
|   `-- proxy.ts
|-- .gitignore
|-- AGENTS.md
|-- DESIGN.md
|-- README.md
|-- all.txt
|-- build.log
|-- check-login.sh
|-- divfirst-child
|-- eslint.config.mjs
|-- ewebsite-2@0.1.0
|-- next
|-- next.config.ts
|-- notif-pager.tmp
|-- package-lock.json
|-- package.json
|-- tree_structure.md
`-- tsconfig.json
```
