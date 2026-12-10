# HARMONY modules added as new tabs

Seven new tabs were appended after *Punch Station* in the HRMO console. No existing tab, screen, table or API was changed.
Modules the app already had (attendance/DTR, employee roster + E-201, leave, accounts/roles/audit) were not duplicated.

| Tab (`#hash`) | Proposal module | What it does |
| --- | --- | --- |
| Recruitment & Hiring (`#hm-recruit`) | 3 | Vacancies; applications; screening, interview, approval workflow; applicant tracking by code/email. Hire approval is Admin-only and blocked when slots are filled. |
| Training & Development (`#hm-train`) | 5 | Training records, certificate numbers, hours; per-year hours summary per employee (CSV). |
| Document Requests (`#hm-docs`) | 6 | Request, processing, ready, released/rejected; release record (received by, date); turnaround; printable release slip; release log (CSV). |
| Appointments (`#hm-appt`) | 7 | Appointment records; 30/60/90/180-day expiry reminders; Renew shortcut that closes the old record. |
| IPCR (`#hm-ipcr`) | 8 | 4-step flow: Targets (weights = 100%), Accomplishments, Evaluation (Q/E/T 1-5), Approval (Admin). Weighted rating with adjectival grade; printable form. |
| Records Repository (`#hm-repo`) | 9 | Searchable store with access levels (restricted = admins only), versioning (files up to 500 KB), archive, JSON backup. |
| HR Dashboard (`#hm-dash`) | 11 | KPI cards and charts across all modules plus leave and DTR status; print and CSV. |

Technical notes: one new synced table `harmonyRecords` and one route `/api/harmony`; everything is campus-scoped like the rest of the system.
Replace `ISUFST-DTR.html` and `Program.cs` (one new table name; existing data untouched). Older database backups still restore.
Viewers do not see the new tabs. Every record has a history trail and writes to the audit log.

Limitations: applications are encoded by HR (no public applicant portal); `Program.cs` was edited but not compiled here (no .NET SDK);
tested in headless Chromium, not on a printer or the LAN server.

## Layout change: left side-panel menu
All menu tabs (existing and new) now sit in a left side panel under the header. The **Hide menu / Show menu** button at the top left of the header
hides the panel for full-width content; the choice is remembered per browser. On narrow screens the menu stacks above the page.
The header no longer shows the "Republic of the Philippines" and "ISUFST DTR - Human Resource Management Office" labels
(admin console only; the kiosk and first-time-setup headers are unchanged).
