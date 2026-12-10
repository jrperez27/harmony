# 201 Files, Leave / LWOP issuances, and DTR submission tracking

Two new tabs in the HRMO console: **201 Files & Leave** (`#records`) and **DTR Tracking** (`#tracking`).
Everything is campus-scoped exactly like the rest of the system (see MULTI-CAMPUS.md): HR Officers and Admins
work only on their own campuses; Super Admin sees all.

## 201 Files & Leave

**Leave & LWOP.** *File leave (CSC Form 6)* or *File LWOP* for an employee: type of leave (all 14 types on the
Revised 2020 form), details (within PH/abroad, in hospital/out-patient, study purpose, ...), inclusive dates, working
days (auto-counted Mon-Fri, editable, half days allowed), commutation, reason. Each application gets a control number
(`LV-DMG-2026-0001`, `LW-DMG-2026-0001`; numbering is per campus and year). *Decide* records recommendation and the
decision (days with pay / without pay / others, or reason for disapproval). *Print* issues the individual form and logs
it in the issuance register (re-prints increment the copy number). Pending applications can be edited; pending or approved
ones can be cancelled.

**Leave credits.** HR enters each employee's vacation and sick balance from the official leave card (E-201 file →
*Set leave credits*). Approving leave with pay deducts from the balance automatically (Vacation and Mandatory/Forced →
vacation; Sick → sick; all other types and LWOP deduct nothing); approval is blocked if credits are insufficient, and
cancelling an approved application restores them. The printed 7.A certification uses the balance as it was at the time
of the decision.

**LWOP** prints on the Form 6 layout with *Others: Leave Without Pay* checked and all days under "without pay"
(CSC has no separate LWOP form). It requires a stated reason and never uses credits.

**E-201 files.** A per-employee checklist of 12 required and 5 optional document types (PDS, appointment, oath,
assumption, service record, eligibility, education, birth certificate, NBI, medical, SALN, performance rating, ...).
Record each document's reference number, date and remarks; removed entries stay in the audit trail. *Issue E-201
record (print)* assigns a control number (`E201-DMG-2026-0001`), prints the individual record (details, checklist with
MISSING flags, leave credits, recent leave) and logs it. The E-201 index is visible to HR Officers/Admins only, not Viewers.
This stores the *index*, not scanned files.

**Signatories** for the leave form (HRMO who certifies credits, recommending, approving) are set per campus via
*Edit printed signatories* with kind "leave" (same editor as the DTR signatories).

## DTR Tracking
Pick a month: every active employee in scope shows **Pending / Received / Verified / Returned**, plus **Late** (submitted
after the due date) and **Overdue** (not received, or returned, past the due date). Due date = day 5 of the following
month by default; campus Admins can change it for their campus. Select people (or a department) and *Mark received* (with
the date submitted), *Verify*, or *Return* (reason required); each step is time-stamped with who did it and kept as history.
*Reset* (Admin only) removes a record. Includes a department summary, filters, a "days with logs" column so you can see
whether a DTR has punch data, and Excel export.

## Installing
Replace `ISUFST-DTR.html` and `Program.cs` (five new tables sync automatically; existing data is untouched).
Back up `data\` first.

## Limitations and things to check
1. **Verify the Form 6 layout against your official/current CSC template** before using printouts as official forms. I
   reproduced the form's sections and wording from the Revised 2020 layout, but could not compare against the official file;
   the Salary field is left blank on purpose (salary isn't stored).
2. **Working-day counts ignore holidays** (weekends only). Adjust days manually where needed.
3. **No leave-credit accrual.** Balances are entered/maintained by HR; the system deducts and restores but does not add
   monthly earnings. If two campuses edit the same employee's credits offline, the later save wins when syncing.
4. **Approved leave is not yet shown on the printed DTR.** The two modules are independent.
5. HR Officers can record decisions (the signatures themselves stay on paper); restrict who gets the HR Officer role accordingly.
6. DTR tracking is monthly. Viewers can read it via the API but the tab is hidden for them.
7. `Program.cs` still hasn't been compiled by me (no .NET SDK here); this round adds only two list entries.
   The JavaScript was verified by 195 automated checks, and the new screens against a simulated DOM; nothing was run in a real browser or printer.
