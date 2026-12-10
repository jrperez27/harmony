# ISUFST-DTR: five-campus HRMO and account management

## What changed

**Campuses.** Five campuses are seeded automatically (client and server): `TWI` Main Campus – Tiwi Site,
`POB` Main Campus – Poblacion Site, `DGL` Dingle, `DMG` Dumangas, `SEN` San Enrique. Codes are part of every
new employee ID (`TWI-26-ADM-0001`) and cannot be renamed; display names can (Super Admin, *Manage accounts*).
If your codes differ, change `CAMPUS_SEED` (HTML) and `SeedCampuses()` (Program.cs) **before** the first rollout.

**Accounts.** Every non-Super-Admin account is assigned to one or more campuses.

| Role | Scope | Can do |
| --- | --- | --- |
| Super Admin | All campuses | Everything, incl. database backup/restore, renaming campuses, any account |
| Admin (campus administrator) | Assigned campuses | Kiosks and HR work for own campuses; **create and manage HR Officer / Viewer accounts for own campus only**; cannot create/modify Admins or Super Admins, cannot give anyone another campus, cannot download the full database |
| HR Officer (HRMO) | Assigned campuses | Roster, biometrics, logs, DTR, imports, signatories for own campuses |
| Viewer | Assigned campuses | Read-only reports for own campuses |

A campus filter appears for anyone with more than one campus. A user with one campus sees only that campus.

**Data scoping.** Personnel, attendance, raw logs, DTRs, analytics, exports, imports, enrollment, archive,
"clear logs", kiosks, the admin Punch Station and emergency-override approval are all limited to the user's campuses.
Other changes: employee-ID sequences are per campus (Dumangas keeps its existing counters); printed signatories are
per campus; a person can be transferred between campuses by a user who has both; each kiosk only matches faces/palms
from its own campus unless **Other campuses → allow** is ticked (also improves match accuracy).

**Duplicate-name handling.** Personnel were previously de-duplicated *globally* by name. That would have silently
merged two different people with the same name on different campuses. Identity is now per campus.

**Accounts safety fixes.** Sign-in now works when several accounts share an email (see below); a new browser that
has a sync key but hasn't synced yet no longer offers "Create Super Admin" (the cause of duplicate Super Admins).

## Your existing data
Dry run on `data/server-snapshot.json`: 79 personnel, attendance, enrollments and kiosks preserved; all become `DMG`;
`misdumangas@isufst.edu.ph` (HR Officer) is assigned to `DMG`. **Your snapshot has three separate Super Admin accounts
all named `jrperez@isufst.edu.ph`** (created independently on different browsers before syncing). They are flagged
"DUPLICATE" in the Accounts screen and any of their passwords works; disable the extras once you know which to keep.

## Rollout
1. Stop the server; back up `data\` (snapshot, `sync.key`) and `cert\`.
2. Replace `ISUFST-DTR.html` and `Program.cs`; rebuild/start. The first start migrates the snapshot (revision +1).
3. Super Admin: open *Manage accounts* → create one **Admin** per campus (campus ticked) → they create their HR Officers.
4. **On every new campus PC, enter the sync key (Sync settings) and wait for a successful sync *before* anything else, then reload.**
5. Create/pair kiosks from each campus (choose the campus), import each campus roster choosing "Import into campus".

## Important limitations: please read
1. **Network reach.** The server is on a LAN address (`192.168.1.14`). The five campuses are in different towns, so
   they cannot reach it unless you provide a VPN/private link or host the server centrally with a certificate valid for
   its public name. That is an infrastructure decision this change does not make for you.
2. **Campus scoping is enforced in the app, not by the server.** The system's design gives every browser that has the
   sync key a full copy of the database (all campuses' biometrics, photos, password hashes). The scoping stops
   accidents and normal-use overreach and gives each campus a clean workflow, but a technically skilled person with a
   campus PC and the sync key could read other campuses' data. True isolation needs server-side per-campus keys and
   filtered sync, which is a larger redesign. Treat sync keys and kiosk PCs accordingly (Data Privacy Act obligations
   apply to biometric data).
3. **Not verified here:** `Program.cs` could not be compiled (no .NET SDK in my environment). The edits are ~35 lines
   mirroring the tested JavaScript; build it and check `/healthz` before deploying. Browser UI was exercised against a
   simulated DOM, not a real browser or camera.
4. Departments remain shared across campuses (same codes). Employee IDs of transferred staff keep their original prefix.
