# FluxTrack — Faculty Attendance & Facility Monitoring PWA

> **Institution:** Mapúa Malayan Colleges Mindanao (MMCM)
> **Project Type:** BS IS Capstone — Design Science Research (DSR)
> **Academic Year:** 2025–2026, 2nd Term
> **SRS Version:** v4.0 Consolidated (March 2026)
> **Evaluation:** HOT-fit framework, n=40 MMCM participants

---

## Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Frontend / PWA | Next.js 14 (App Router) | React, Tailwind CSS, shadcn/ui, Inter font, PWA manifest |
| Backend API | Django REST Framework (Python 3.12) | All business logic, auth validation, scheduled jobs |
| Database | MySQL 8.0 via AWS RDS | InnoDB, UTF8MB4, private subnet — Next.js never queries DB |
| Auth | Microsoft Entra ID (SSO) | OAuth 2.0 / OIDC via msal-python, JWT on every request |
| Photo Storage | AWS S3 (private bucket) | Signed URLs (60s TTL), 30-day lifecycle auto-delete |
| Push Notifications | VAPID via pywebpush | In-app fallback if push denied |
| Scheduled Jobs | APScheduler (Django) | Every 5 min: absence, en route expiry, overstay, etc. |
| Real-time Updates | REST polling — 8 seconds | IFO dashboard polls `/api/rooms/status`. No WebSocket. |
| Frontend Hosting | AWS EC2 (Next.js via PM2) | Nginx reverse proxy, HTTPS via ACM/Let's Encrypt |
| Backend Hosting | AWS EC2 (Django via Gunicorn) | Nginx reverse proxy |
| DB Hosting | AWS RDS (MySQL 8.0) | Private VPC, no public IP |

**Brand Colors:**
- Primary Blue: `#114B9F`
- Deep Navy: `#001C43`
- Accent Red: `#E50019`

**Font:** Inter (all weights)

---

## CRITICAL SYSTEM CONSTRAINTS

1. **NO OFFLINE MODE** — No Service Worker, no IndexedDB, no local cache. All operations require active internet. On connectivity loss: inline error, retry when connected.
2. **audit_log is APPEND-ONLY** — No UPDATE or DELETE ever. INSERT only.
3. **Teams links stored as SHA-256 hash only** — Original URL is discarded immediately after hashing. Non-reversible.
4. **Photos: S3 private bucket only** — No public URLs. Signed URLs with 60s TTL, generated per-request. Auto-deleted after 30 days via S3 lifecycle policy. `photo_submitted` flag preserved after purge.
5. **JWT validated on EVERY request** — Both Next.js API routes and Django endpoints. No anonymous access.
6. **Role-based access enforced server-side** — Faculty cannot access IFO/HR data, Checkers cannot access other floors, etc.
7. **All scheduled jobs are idempotent** — Running twice produces same result as once.

---

## User Roles & Access Control

### Role Definitions

| Role | Who | Provisioned By | Primary Interface |
|---|---|---|---|
| **Faculty** | Teaching staff (full/part-time) | Auto from Entra ID SSO | Desktop + mobile, 3-column dashboard |
| **IFO Admin** | IFO department staff | System Admin manual | Desktop primary, room map dashboard |
| **Checker** | Physical validation staff | System Admin provisions; IFO assigns floors | Mobile-first checklist |
| **Guard** | Security/facilities personnel | System Admin provisions; IFO assigns floors | Mobile-first room status + notifications |
| **HR Admin** | HR department staff | System Admin manual | Desktop, attendance records table |
| **System Admin** | IT/system administrator | Pre-configured | Admin panel, user provisioning |

### Role Access Matrix (Abbreviated)

| Capability | Faculty | IFO | Checker | Guard | HR | SysAdmin |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Start/End own session | ✅ | | | | | |
| Declare En Route | ✅ | | | | | |
| Request extension | ✅ | | | | | |
| Send Quick Assist | ✅ | | | | | |
| File dispute | ✅ | | | | | |
| View own attendance | ✅ | | | | | |
| View all rooms (real-time) | | ✅ | Floor only | Floor only (read) | | |
| Force-end session | | ✅ | | | | |
| Manage manual bookings | | ✅ | | | | |
| Review/decide disputes | | ✅ | | | | |
| Import schedule CSV | | ✅ | | | | |
| Assign checkers/guards | | ✅ | | | | |
| View session photo | | ✅ | Own floor | | | |
| Validate/flag session | | | ✅ (floor) | | | |
| Acknowledge assist + log | | ✅ | ✅ (floor) | ✅ (floor) | | |
| View all attendance records | | | | | ✅ | |
| Export CSV / trigger Soft Lock | | | | | ✅ | |
| Finalize / trigger Hard Lock | | | | | ✅ | |
| Provision user accounts | | | | | | ✅ |
| Remove Soft Lock (emergency) | | | | | | ✅ |

---

## Business Rules

### BR-1: Session Lifecycle Statuses

| Status | UI Color | Trigger | System Action |
|---|---|---|---|
| **Scheduled** | Gray | Class in schedule, no session record | Room = Available, check-in button visible |
| **Pending** | Yellow | Faculty opened check-in popup, not yet submitted | Room reserved, session record created. Checker notified if Pending >5 min |
| **Active** | Green (F2F) / Striped green (Blended) / Blue (Online) | Valid verification submitted | Session starts, room = Occupied, clock starts, extension window opens (30 min) |
| **En Route** | Orange | Faculty declared En Route | Room held for ETA + 10 min grace. Countdown on IFO map |
| **Completed** | Green (archived) | Faculty ended session, duration ≥ 40 min | Room released, session locked, HR record created |
| **Early End** | Orange | Faculty ended session, duration < 40 min | Room released, flagged in HR, IFO notified |
| **Absent** | Red | (a) No session 5 min past scheduled end; (b) En Route hold expired; (c) Checker flagged empty | Room released, Absent HR record, faculty may dispute within 72h |
| **Overstay** | Red (pulsing) | Active 5 min past original end after extension denial courtesy window | IFO alerted, Guard alerted, IFO may force-end |
| **Checker Flagged** | Red badge | Checker verified room empty despite Active status | Session → Absent, IFO notified, HR record updated |
| **IFO Booking** | Purple | IFO manually booked room | Room blocked, no class check-in during booking |

### BR-2: Modality Verification Rules

**Face to Face (F2F):**
- Live camera photo required (no file upload)
- WLAN detection: if on MCM campus WLAN → auto-verified
- If NOT on campus WLAN → mandatory self-declaration checkbox ("I confirm I am physically on campus")
- Photo uploaded to S3 → session becomes Active only AFTER S3 upload confirmation from Django
- Camera permission denied → Start button disabled

**Blended:**
- BOTH required: (1) classroom photo (same as F2F) + (2) valid MS Teams link (teams.microsoft.com domain)
- WLAN self-declaration if off-campus (third mandatory element)
- Teams link SHA-256 hashed, original discarded

**Online:**
- One valid MS Teams link only (teams.microsoft.com domain)
- No photo, no WLAN check
- Starting Online session RELEASES the physical room for rebooking
- Teams link SHA-256 hashed

**Modality Override:**
- Faculty may change scheduled modality at check-in
- Amber override warning displayed
- Override flag recorded in session record + IFO Admin notified
- Flag visible in HR records and exportable

**IMPORTANT — Modality Logic (from data analysis):**
- R-prefix rooms (Academic Building) / A-prefix rooms (Admin Building) → always scheduled as `f2f`
- V-prefix rooms → always `online`, `room_id` = NULL (no physical classroom)
- `Blended` is NEVER a scheduled modality — it only emerges at runtime when faculty adds a Teams link during check-in for an R/A-room session (always a modality override)
- Floor derivable from first digit of room code (e.g., R302 = floor 3)

### BR-3: Session Extension Rules

**BR-3.01 — Request Window:**
- Extension button available for exactly 30 minutes after session becomes Active
- After 30 min → button permanently disabled (server-side enforced)
- Exception: if no incoming session in same room → button available for entire session duration, auto-approved, max 30 additional minutes

**BR-3.02 — Incoming Session Check:**
- No incoming session → auto-approved, max 30 min
- Incoming session exists → request sent to incoming faculty via push, max 20 min (preserves 10-min buffer)
- Incoming faculty has 3 minutes to respond. No response = auto-denied (timeout)

**BR-3.03 — One Request Per Session:**
- Exactly one extension request per session. After any outcome → button permanently disabled. Server-side enforced.

**BR-3.04 — Denial & Courtesy Window:**
- On denial → 5-minute courtesy window past original end time
- During courtesy: session remains Active, no flags
- After 5 min with no End Session → Overstay status, IFO alert, Guard push notification
- IFO Admin may force-end (reason required, audit logged)

**BR-3.05 — Incoming Faculty Absence Protection:**
- After denying extension, if room still occupied → incoming faculty taps "Room Not Yet Cleared"
- Grants 15-minute absence protection (won't be auto-marked Absent)
- Button appears when: scheduled start passed AND room status is Active/Pending/En Route/Overstay
- Available for 15 min past scheduled start, then normal absence detection resumes

### BR-4: Physical Validation (Checker)

- Checker can mark session Absent regardless of photo — physical observation supersedes
- Override is irreversible by Checker (IFO Admin may reverse via dispute)
- Mandatory note on Flag as Absent (min 10 chars)
- Shift Start required before checklist access
- Shift End checks for unvalidated rooms with warning

### BR-5: Data Integrity & Lock Rules

**Lock Lifecycle:** `Unlocked → Soft Lock (48h) → Hard Lock (irreversible) → Archive (auto, 90 days after Hard Lock)`

- Soft Lock: triggered by HR CSV export, allows amendments for 48h with mandatory justification
- Hard Lock: triggered by HR Admin Finalize. No amendments by any role. All disputes must be resolved first.
- Archive: read-only, queryable, retained minimum 5 years (DPA 2012)
- System Admin may remove Soft Lock within 48h (justification + audit log)

---

## Functional Requirements — Summary by Role

### Faculty (FR-1 through FR-6)

**FR-1 — Dashboard & Navigation:**
- 3-column layout: LEFT = Today's Schedule list | CENTER = Active Check-in / Session panel | RIGHT = Quick Assist + WLAN widget + Activity feed
- Left sidebar: Logo, Menu (Dashboard, My Activity, Schedule), Settings (Profile, Preferences), Sign Out
- Top bar: greeting, timestamp + department, WLAN chip (green=on campus, amber=off), notification bell
- Today's Schedule cards: time range, modality badge (F2F=navy, Hybrid=purple, Online=teal), course code+name, room, building, enrolled count
- Active/upcoming card highlighted dark navy
- Bottom-left: profile card with today count, on-time %, absent count
- Bottom-center: This Week stats with progress bars
- Right: Quick Assist (red bg, 3 buttons), WLAN Geo-fence widget, My Activity feed (last 10 events)

**FR-2 — Schedule & Modality:**
- Modality selector tabs in check-in: [Face to Face] | [Blended] | [Online]
- WLAN geo-fence checked automatically on check-in popup open
- Action button label changes per modality

**FR-3 — Session Start/Active/End:**
- Start: tap action button → modal overlay with modality-specific verification
- F2F: camera viewfinder, Capture, self-declaration if off-campus
- Blended: camera + Teams link input, both with checkmarks, self-declaration if off-campus
- Online: Teams link only, info banner about room release
- Session End: if ≥40 min → Completed confirmation; if <40 min → Early End warning with [End Anyway] + [Continue Session]
- Back-to-back helper: if next class within 15 min → blue banner with [End & Go to Next Class]

**FR-4 — En Route:**
- Modal: class selector (within 2h), ETA stepper (5–60 min, 5-min steps), reason dropdown
- Room hold = ETA + 10 min grace
- Hold expiry → auto-Absent
- Faculty may cancel (confirmation modal, optional note, room released, Absent record)

**FR-5 — Quick Assist:**
- Auto-filled room + floor (from active session), assist type chips (multi-select), optional note
- Recipients: IFO Admin (push + badge), floor Guard (push), floor Checkers (push)
- Faculty cannot edit auto-filled fields

**FR-6 — Dispute:**
- File within 72 hours of session end
- Form: read-only record, reason dropdown, explanation (min 50 chars), optional evidence (image, max 5MB)
- Submit disabled until ≥50 chars
- Faculty notified on IFO decision

### Checker (FR-7)

- Mobile-first checklist of sessions on assigned floor(s)
- Shift Start/End with unvalidated room warnings
- Actions: Verify (optional note), Flag as Absent (mandatory note min 10 chars, view photo), CNA (reason dropdown)
- Sort: Pending first, then Active by soonest ending
- Online sessions excluded from checklist
- Instant local UI update on action; 2-min server sync
- Assist feed tab with acknowledge

### IFO Admin (FR-8)

- Room map: 4-5 column grid, status color left border, 8-second polling
- Room detail panel: current session info, photo view, force-end, mark absent, session history
- En Route monitoring: active holds, ETA countdown, 10-min warning
- Assist monitoring: unacknowledged first, 5-min escalation
- Manual room booking: conflict check, edit/cancel with audit
- Checker/Guard floor assignment: per-day, multi-floor, shift times, "copy yesterday" shortcut
- Dispute review queue: SLA urgency sort, approve/deny/escalate, HR-Flagged tab
- Schedule CSV import: validate → report → confirm → load

### Guard (FR-9)

- Mobile-first, read-only room status grid (2-column)
- Notification feed: Assist requests, En Route declarations, Overstay alerts
- Assist acknowledge → optional incident log (note, resolution status dropdown)
- 5-min unacknowledged escalation to IFO

### HR Admin (FR-11)

- Full-width attendance records table with filters
- Detail View / Summary View toggle
- Record detail panel with photo view, dispute history, amendment trail, lock stage
- [Flag for IFO Review] button (unlocked/soft-locked only, min 20 chars)
- Export: date range, scope, CSV/PDF. Export triggers Soft Lock with 48h amendment window
- Soft Lock amendment: Change Status / Correct Modality / Add Note with mandatory justification
- Payroll period management: create, lock lifecycle, finalize (requires all disputes resolved)
- Export history with re-download (30 days)

---

## Notification System (FR-10)

| Event | Trigger | Recipients | Delivery |
|---|---|---|---|
| SESSION_STARTED | Session Active | IFO, Checker (floor) | Push + in-app |
| SESSION_ABSENT | Auto-marked Absent | Faculty, IFO | Push + in-app |
| SESSION_EARLY_END | Ended <40 min | IFO | In-app only |
| EN_ROUTE_DECLARED | Faculty submits | IFO, floor Guard | Push + in-app |
| EN_ROUTE_EXPIRING | Hold 10 min from expiry | IFO | Push + in-app |
| EN_ROUTE_EXPIRED | Hold expired, Absent logged | Faculty, IFO | Push + in-app |
| EXTENSION_REQUEST | Faculty requests (incoming exists) | Incoming faculty | Push + in-app (3-min window) |
| EXTENSION_APPROVED | Incoming approves | Requesting faculty | Push + in-app |
| EXTENSION_DENIED | Incoming denies or timeout | Requesting faculty, IFO | Push + in-app |
| OVERSTAY_ALERT | Active 5 min past courtesy | IFO, floor Guard | Push + dashboard banner |
| ASSIST_REQUEST | Faculty sends Quick Assist | IFO, floor Guard, floor Checkers | Push + in-app badge |
| ASSIST_ESCALATION | Unacknowledged 5 min | IFO (escalation) | Push + banner |
| CHECKER_FLAGGED | Checker flags Absent | IFO | Push + in-app |
| DISPUTE_FILED | Faculty files | IFO | In-app queue |
| DISPUTE_DECIDED | IFO approves/denies | Faculty | Push + in-app |
| SHIFT_STARTED | Checker starts shift | IFO | In-app |
| SHIFT_ENDED_WITH_UNVALIDATED | Checker ends with open rooms | IFO | Push + in-app |
| MODALITY_OVERRIDE | Faculty changes modality | IFO | In-app |
| ROOM_NOT_CLEARED | Incoming faculty taps Room Not Cleared | IFO | Push + in-app |

All push falls back to in-app if browser push denied. Preferences configurable per-role (not per-user in v1).

---

## Data Model (MySQL 8.0)

> All tables: InnoDB, UTF8MB4. UUIDs as CHAR(36). Boolean as TINYINT(1). Timestamps as DATETIME (UTC).

### Table 1: users
```
id              CHAR(36)      PK, UUID
entra_id        VARCHAR(255)  NOT NULL, UNIQUE — Microsoft Entra Object ID
email           VARCHAR(255)  NOT NULL, UNIQUE — Institutional email
full_name       VARCHAR(255)  NOT NULL
role            ENUM(faculty|ifo_admin|checker|guard|hr_admin|system_admin)
faculty_id      VARCHAR(50)   NULLABLE, UNIQUE — e.g. FAC-2024-0847 (faculty only)
department      VARCHAR(255)  NULLABLE
employment_type ENUM(full_time|part_time) NULLABLE — faculty only
is_active       TINYINT(1)    DEFAULT 1
push_subscription TEXT        NULLABLE — VAPID push JSON
created_at      DATETIME      DEFAULT CURRENT_TIMESTAMP
last_login      DATETIME      NULLABLE
```

### Table 2: rooms
```
id              CHAR(36)      PK
room_code       VARCHAR(20)   NOT NULL, UNIQUE — e.g. '302', 'A323'
building        VARCHAR(100)  NOT NULL
floor_number    INT           NOT NULL
room_type       ENUM(lecture|lab|seminar|conference|other)
capacity        INT           NULLABLE
is_active       TINYINT(1)    DEFAULT 1
```
**Room code conventions:** R-prefix = Academic Building, A-prefix = Admin Building, V-prefix = Virtual (online only, no physical room). Floor = first digit of room number.

### Table 3: schedules
```
id                  CHAR(36)      PK
faculty_id          CHAR(36)      FK → users.id
room_id             CHAR(36)      FK → rooms.id (NULL for online/V-room)
course_code         VARCHAR(20)   NOT NULL
course_name         VARCHAR(255)  NOT NULL
section             VARCHAR(20)   NULLABLE
enrolled_count      INT           DEFAULT 0
scheduled_modality  ENUM(f2f|blended|online) — IFO-assigned
day_of_week         ENUM(mon|tue|wed|thu|fri|sat)
start_time          TIME          NOT NULL
end_time            TIME          NOT NULL
academic_term       VARCHAR(50)   NOT NULL — e.g. '2025-2026-T2'
is_active           TINYINT(1)    DEFAULT 1
```
**Import format:** Option A — one record per day-room pair (not grouped by section).
**Modality note:** `blended` is NEVER a scheduled modality. Only `f2f` and `online` appear in imports.

### Table 4: sessions (CORE TABLE)
```
id                          CHAR(36)    PK
schedule_id                 CHAR(36)    FK → schedules.id
faculty_id                  CHAR(36)    FK → users.id (denormalized)
room_id                     CHAR(36)    FK → rooms.id (denormalized)
session_date                DATE        NOT NULL
status                      ENUM(scheduled|pending|active|en_route|completed|early_end|absent|overstay|checker_flagged)
actual_modality             ENUM(f2f|blended|online) NULLABLE
modality_override           TINYINT(1)  DEFAULT 0
wlan_on_campus              TINYINT(1)  NULLABLE — 1=on MCM WLAN, 0=off, NULL=not checked
self_declared_on_campus     TINYINT(1)  DEFAULT 0
photo_s3_key                VARCHAR(500) NULLABLE — NULL after 30-day purge
photo_submitted             TINYINT(1)  DEFAULT 0 — preserved after purge
photo_submitted_at          DATETIME    NULLABLE
teams_link_hash             CHAR(64)    NULLABLE — SHA-256
actual_start                DATETIME    NULLABLE
actual_end                  DATETIME    NULLABLE
duration_minutes            INT         NULLABLE — computed
extension_window_closes_at  DATETIME    NULLABLE — actual_start + 30 min
extension_status            ENUM(none|pending|approved|denied|timed_out|auto_approved) DEFAULT 'none'
courtesy_window_start       DATETIME    NULLABLE — set on denial (original end time)
overstay_flagged_at         DATETIME    NULLABLE
payroll_period_id           CHAR(36)    FK → payroll_periods.id NULLABLE
hr_flag_note                TEXT        NULLABLE
hr_flagged_by               CHAR(36)    FK → users.id NULLABLE
hr_flagged_at               DATETIME    NULLABLE
force_ended_by              CHAR(36)    FK → users.id NULLABLE
force_end_reason            TEXT        NULLABLE
created_at                  DATETIME    DEFAULT CURRENT_TIMESTAMP
updated_at                  DATETIME    ON UPDATE CURRENT_TIMESTAMP
```

### Table 5: en_route_declarations
```
id              CHAR(36)    PK
faculty_id      CHAR(36)    FK → users.id
session_id      CHAR(36)    FK → sessions.id
eta_minutes     INT         NOT NULL
reason          ENUM(current_class|traffic|commute|other)
hold_expires_at DATETIME    NOT NULL — declared_at + eta_minutes + 10 min grace
declared_at     DATETIME    NOT NULL
cancelled_at    DATETIME    NULLABLE
cancel_reason   TEXT        NULLABLE
status          ENUM(active|expired|cancelled|resolved) — resolved = faculty started in time
```

### Table 6: extension_requests
```
id                      CHAR(36)    PK
requesting_session_id   CHAR(36)    FK → sessions.id
incoming_session_id     CHAR(36)    FK → sessions.id NULLABLE — NULL = auto-approve
requested_minutes       INT         NOT NULL — max 20 if incoming, max 30 if not
status                  ENUM(pending|approved|denied|timed_out|auto_approved)
requested_at            DATETIME    NOT NULL
response_deadline       DATETIME    NULLABLE — requested_at + 3 min, NULL for auto-approve
responded_at            DATETIME    NULLABLE
responded_by            CHAR(36)    FK → users.id NULLABLE
```

### Table 7: checker_validations
```
id              CHAR(36)    PK
session_id      CHAR(36)    FK → sessions.id
checker_id      CHAR(36)    FK → users.id
action          ENUM(verified|flagged_absent|could_not_access)
note            TEXT        NULLABLE — required min 10 chars on flagged_absent
cna_reason      ENUM(room_locked|restricted_access|room_not_found|other) NULLABLE
validated_at    DATETIME    NOT NULL
shift_id        CHAR(36)    FK → checker_shifts.id
```

### Table 8: assist_requests
```
id                      CHAR(36)      PK
faculty_id              CHAR(36)      FK → users.id
room_id                 CHAR(36)      FK → rooms.id
session_id              CHAR(36)      FK → sessions.id NULLABLE
assist_types            VARCHAR(255)  NOT NULL — comma-separated: room_facility,medical,it_support,security,other
note                    TEXT          NULLABLE
sent_at                 DATETIME      NOT NULL
ifo_acknowledged_by     CHAR(36)      FK → users.id NULLABLE
ifo_acknowledged_at     DATETIME      NULLABLE
guard_acknowledged_by   CHAR(36)      FK → users.id NULLABLE
guard_acknowledged_at   DATETIME      NULLABLE
guard_incident_note     TEXT          NULLABLE
guard_resolution_status ENUM(resolved_onsite|referred_ifo|referred_external|no_issue|other) NULLABLE
guard_incident_logged_at DATETIME     NULLABLE
escalated_at            DATETIME      NULLABLE — set if unacknowledged >5 min
```

### Table 9: disputes
```
id                CHAR(36)      PK
session_id        CHAR(36)      FK → sessions.id
faculty_id        CHAR(36)      FK → users.id
reason_category   ENUM(wlan_issue|camera_issue|schedule_error|checker_error|other)
explanation       TEXT          NOT NULL (min 50 chars)
evidence_s3_key   VARCHAR(500)  NULLABLE
filed_at          DATETIME      NOT NULL
deadline_at       DATETIME      NOT NULL — session.actual_end + 72h
status            ENUM(pending|approved|denied|escalated)
reviewed_by       CHAR(36)      FK → users.id NULLABLE
reviewed_at       DATETIME      NULLABLE
decision_note     TEXT          NULLABLE — required on denial
source            ENUM(faculty|hr_flag) DEFAULT 'faculty'
```

### Table 10: manual_bookings
```
id                  CHAR(36)      PK
room_id             CHAR(36)      FK → rooms.id
booked_by           CHAR(36)      FK → users.id (IFO Admin)
occupant_name       VARCHAR(255)  NOT NULL
purpose             VARCHAR(500)  NULLABLE
start_datetime      DATETIME      NOT NULL
end_datetime        DATETIME      NOT NULL
contact_info        VARCHAR(255)  NULLABLE
status              ENUM(active|cancelled)
cancelled_at        DATETIME      NULLABLE
cancellation_reason TEXT          NULLABLE — required on cancel
created_at          DATETIME      DEFAULT CURRENT_TIMESTAMP
```

### Table 11: payroll_periods
```
id                    CHAR(36)      PK
name                  VARCHAR(200)  NOT NULL
date_from             DATE          NOT NULL
date_to               DATE          NOT NULL
lock_stage            ENUM(none|soft|hard|archived) DEFAULT 'none'
soft_locked_at        DATETIME      NULLABLE
soft_lock_expires_at  DATETIME      NULLABLE — soft_locked_at + 48h
hard_locked_at        DATETIME      NULLABLE
archived_at           DATETIME      NULLABLE — auto 90 days after hard lock
created_by            CHAR(36)      FK → users.id
finalized_by          CHAR(36)      FK → users.id NULLABLE
record_count          INT           DEFAULT 0
open_disputes_count   INT           DEFAULT 0 — must be 0 to finalize
```

### Table 12: hr_exports
```
id                CHAR(36)      PK
exported_by       CHAR(36)      FK → users.id
payroll_period_id CHAR(36)      FK → payroll_periods.id NULLABLE
date_from         DATE          NOT NULL
date_to           DATE          NOT NULL
format            ENUM(csv|pdf)
record_count      INT           NOT NULL
s3_key            VARCHAR(500)  NULLABLE — NULL after 30-day purge
exported_at       DATETIME      NOT NULL
filter_criteria   JSON          NULLABLE
```

### Table 13: checker_shifts
```
id                CHAR(36)    PK
user_id           CHAR(36)    FK → users.id
role              ENUM(checker|guard)
shift_date        DATE        NOT NULL
scheduled_start   TIME        NOT NULL
scheduled_end     TIME        NOT NULL
actual_start      DATETIME    NULLABLE
actual_end        DATETIME    NULLABLE
assigned_by       CHAR(36)    FK → users.id (IFO Admin)
rooms_validated   INT         DEFAULT 0
rooms_skipped     INT         DEFAULT 0
note              TEXT        NULLABLE
```

### Table 14: checker_shift_floors (Junction)
```
id              CHAR(36)      PK
shift_id        CHAR(36)      FK → checker_shifts.id
floor_number    INT           NOT NULL
building        VARCHAR(100)  NULLABLE
```

### Table 15: room_handover_conflicts
```
id                      CHAR(36)    PK
requesting_session_id   CHAR(36)    FK → sessions.id — overrunning
incoming_session_id     CHAR(36)    FK → sessions.id — waiting
incoming_faculty_id     CHAR(36)    FK → users.id
tapped_at               DATETIME    NOT NULL
protection_expires_at   DATETIME    NOT NULL — tapped_at + 15 min
ifo_notified_at         DATETIME    NOT NULL
resolved_at             DATETIME    NULLABLE
```

### Table 16: audit_log (APPEND-ONLY — NO UPDATE/DELETE)
```
id              CHAR(36)      PK
event_type      VARCHAR(100)  NOT NULL — e.g. SESSION_STARTED, FORCE_END, DISPUTE_FILED
actor_id        CHAR(36)      FK → users.id NULLABLE — NULL = system job
target_type     VARCHAR(50)   NULLABLE — e.g. 'session', 'dispute', 'booking'
target_id       CHAR(36)      NULLABLE
payload         JSON          NULLABLE — before/after state, reason
ip_address      VARCHAR(45)   NULLABLE
created_at      DATETIME      DEFAULT CURRENT_TIMESTAMP
```

### Table 17: notifications
```
id              CHAR(36)      PK
recipient_id    CHAR(36)      FK → users.id
event_type      VARCHAR(100)  NOT NULL — maps to FR-10 event catalog
title           VARCHAR(255)  NOT NULL
body            TEXT          NOT NULL
reference_id    CHAR(36)      NULLABLE — related record ID
reference_type  VARCHAR(50)   NULLABLE
delivered_via   ENUM(push|in_app|both)
read_at         DATETIME      NULLABLE
created_at      DATETIME      DEFAULT CURRENT_TIMESTAMP
```

---

## Scheduled Jobs (APScheduler — Django)

All run every 5 minutes unless noted. All are idempotent.

| Job | Logic |
|---|---|
| **Absence Detection** | Sessions WHERE status='scheduled' AND session_date=today AND scheduled_end < NOW()-5min AND no active en_route. → status=absent, fire SESSION_ABSENT |
| **En Route Hold Expiry** | en_route_declarations WHERE status='active' AND hold_expires_at < NOW(). → declaration=expired, session=absent, fire EN_ROUTE_EXPIRED |
| **En Route 10-min Warning** | Active declarations WHERE hold_expires_at BETWEEN NOW() AND NOW()+10min AND warning_sent=0. → fire EN_ROUTE_EXPIRING, set warning_sent=1 |
| **Extension Timeout** | extension_requests WHERE status='pending' AND response_deadline < NOW(). → status=timed_out, fire EXTENSION_DENIED, start courtesy window |
| **Overstay Detection** | Sessions WHERE status='active' AND courtesy_window_start IS NOT NULL AND courtesy_window_start + 5min < NOW() AND overstay_flagged_at IS NULL. → status=overstay, fire OVERSTAY_ALERT |
| **Assist Escalation** | assist_requests WHERE ifo_acknowledged_at IS NULL AND sent_at < NOW()-5min AND escalated_at IS NULL. → escalated_at=NOW(), fire ASSIST_ESCALATION |
| **Soft Lock Expiry** | payroll_periods WHERE lock_stage='soft' AND soft_lock_expires_at < NOW(). → log in audit_log. Does NOT auto-escalate to Hard Lock. |
| **Archive Trigger** (daily 01:00) | payroll_periods WHERE lock_stage='hard' AND hard_locked_at < NOW()-90days. → lock_stage=archived |
| **Photo S3 Purge** (daily, + S3 lifecycle) | Sessions WHERE photo_submitted_at < NOW()-30days. → photo_s3_key=NULL. Preserves photo_submitted=1 flag. |

---

## AWS Infrastructure

- **VPC:** Single VPC. EC2 in public subnets (behind Nginx). RDS in private subnet.
- **Security Groups:** EC2 allows 80/443 from internet. RDS allows 3306 only from EC2 SG.
- **IAM:** EC2 instance role grants s3:GetObject + s3:PutObject on photos bucket only.
- **S3 Lifecycle:** Auto-delete objects after 30 days. No versioning.
- **Backups:** RDS daily snapshots, 7-day retention.
- **HTTPS:** SSL via ACM or Let's Encrypt. All HTTP → HTTPS at Nginx.

---

## Security Architecture

- Entra ID JWT validated on every request (both Next.js and Django)
- Role-based access enforced at Django endpoint level
- MySQL: no direct external access, all via Django ORM with parameterized queries
- Photos: private S3, signed URLs (60s TTL), IFO Admin + Checker (own floor) only
- Teams links: SHA-256 hash stored, original discarded
- audit_log: append-only, no DELETE/UPDATE
- HTTPS + HSTS headers enforced at Nginx

---

## Non-Functional Requirements (Key)

| ID | Requirement | Target |
|---|---|---|
| NFR-01 | API response time | 95th percentile < 500ms |
| NFR-02 | IFO map polling | Room data returned < 500ms, visual update within 8s |
| NFR-03 | Photo upload | Capture to S3 < 10s on 4G/WiFi |
| NFR-04 | Check-in flow | Start to Active < 60 seconds |
| NFR-05 | Uptime | 99% during class hours (Mon–Sat 7AM–9PM) |
| NFR-11 | Mobile responsive | 375px minimum, tap targets ≥ 44px |
| NFR-12 | PWA installable | Chrome/Edge Android + desktop, iOS via Add to Home Screen |
| NFR-15 | Concurrent users | 200+ without degradation |

---

## Deferred Items & Open Decisions

| ID | Status | Description |
|---|---|---|
| D-01 | Deferred v2 | Offline mode — no Service Worker in v1 |
| D-02 | **Pre-deployment** | Dataset normalization: fix casing, map V-rooms, fill null emails, define Rotation |
| D-03 | **Open Decision** | Rotation modality (12 courses) — awaiting MMCM Academic Affairs |
| D-04 | Deferred v2 | Student-facing room status board |
| D-05 | **Pre-deployment** | Guard account provisioning — need roster from MMCM Security |
| D-06 | Deferred v2 | MS Teams link active verification via MS Graph API |
| D-07 | **Open Decision** | Blended remote faculty checker flow — skip or flag as Cannot Verify? |
| D-08 | Deferred v2 | Floor plan visual map view (needs DXF/SVG from Facilities) |
| D-09 | Deferred v2 | Emergency multi-escalation |
| D-10 | **Open Decision** | Back-to-back session buffer policy |

---

## Project Structure (Recommended)

```
fluxtrack/
├── frontend/                    # Next.js 14 (App Router)
│   ├── app/
│   │   ├── (auth)/             # Auth routes (login, callback)
│   │   ├── (dashboard)/        # Protected routes
│   │   │   ├── faculty/        # Faculty dashboard
│   │   │   ├── ifo/            # IFO Admin dashboard
│   │   │   ├── checker/        # Checker interface
│   │   │   ├── guard/          # Guard interface
│   │   │   ├── hr/             # HR Admin interface
│   │   │   └── admin/          # System Admin
│   │   ├── api/                # Next.js API routes (proxy to Django)
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── faculty/            # Faculty-specific components
│   │   ├── ifo/                # IFO-specific components
│   │   ├── checker/            # Checker-specific components
│   │   ├── guard/              # Guard-specific components
│   │   ├── hr/                 # HR-specific components
│   │   └── shared/             # Shared components (sidebar, topbar, etc.)
│   ├── lib/
│   │   ├── api.ts              # API client
│   │   ├── auth.ts             # Entra ID auth helpers
│   │   └── utils.ts
│   ├── hooks/                  # Custom React hooks
│   ├── types/                  # TypeScript types
│   ├── public/
│   │   └── manifest.json       # PWA manifest
│   ├── next.config.js
│   ├── tailwind.config.ts
│   └── package.json
│
├── backend/                     # Django REST Framework
│   ├── config/                 # Django project settings
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── apps/
│   │   ├── users/              # User model, Entra ID auth
│   │   ├── rooms/              # Room model, room status API
│   │   ├── schedules/          # Schedule model, CSV import
│   │   ├── sessions/           # Session lifecycle, check-in, extension
│   │   ├── enroute/            # En Route declarations
│   │   ├── checker/            # Checker validations, shifts
│   │   ├── assist/             # Quick Assist requests
│   │   ├── disputes/           # Dispute system
│   │   ├── bookings/           # Manual room bookings
│   │   ├── hr/                 # Payroll periods, exports, locks
│   │   ├── notifications/      # Push + in-app notification engine
│   │   └── audit/              # Audit log (append-only)
│   ├── jobs/                   # APScheduler job definitions
│   ├── utils/
│   │   ├── s3.py               # S3 signed URL generation
│   │   ├── push.py             # VAPID push helpers
│   │   └── entra.py            # JWT validation
│   ├── manage.py
│   └── requirements.txt
│
├── docs/
│   └── SRS_v4.0.docx
├── data/                        # Seed data files
│   ├── rooms.xlsx
│   ├── offering_schedules.xlsx
│   ├── course_offerings.xlsx
│   └── room_statistics.xlsx
└── README.md                    # This file
```

---

## API Design Patterns

### Authentication Flow
1. Frontend redirects to Microsoft Entra ID login
2. Entra returns authorization code to callback URL
3. Django exchanges code for tokens via msal-python
4. Django validates JWT on every subsequent request
5. Role extracted from `users.role` column, not from Entra claims

### Polling Pattern (IFO Dashboard)
```
GET /api/rooms/status
Interval: 8 seconds
Response: Array of room objects with current status, faculty, session info
Frontend: useEffect with setInterval, status chip shows "Last updated N sec ago"
```

### Session Lifecycle API Flow
```
POST   /api/sessions/start          — Create session (photo upload, Teams hash)
PATCH  /api/sessions/{id}/end       — End session
POST   /api/sessions/{id}/extend    — Request extension
POST   /api/en-route/declare        — Declare En Route
DELETE  /api/en-route/{id}/cancel   — Cancel En Route
POST   /api/assist/send             — Send Quick Assist
POST   /api/disputes/file           — File dispute
```

### Photo Upload Flow
1. Frontend captures photo via camera API
2. Frontend sends photo to Django endpoint
3. Django uploads to S3, gets key
4. Django creates session record with s3_key
5. Django returns success → frontend shows Active status
6. Photo accessible via signed URL (60s TTL) for IFO/Checker only

---

## Key Implementation Notes

1. **Absence detection triggers at 5 minutes past scheduled END time** (not start time) — if no session was ever started.
2. **Extension window (30 min) is from when session becomes Active**, not from scheduled start time.
3. **Courtesy window (5 min) uses the original scheduled end time** as its start, not the denial time.
4. **Room Not Cleared button** only appears when incoming faculty's scheduled start has passed AND room is still Active/Pending/En Route/Overstay.
5. **Checker checklist excludes Online sessions** — only Active F2F, Active Blended, and Pending sessions shown.
6. **IFO Booking blocks the room** — no class check-in possible during booking period.
7. **Multi-select mode for IFO** — bulk actions use shared `bulk_action_id` but log individually.
8. **Soft Lock does NOT auto-escalate to Hard Lock** — HR Admin must manually finalize.
9. **CNA (Could Not Access)** — if same room skipped twice in one shift, IFO Admin notified.
10. **Faculty cannot edit room/floor in Quick Assist** — auto-filled from active session.
