# Monitor Bot & Dashboard — Complete A–Z Guide

Your personal **Job Hunt + Freelance Hunt** automation system built into `mdarshad.pages.dev/monitor`. It automatically discovers remote jobs and freelance client projects, filters out irrelevant/onsite roles, scores matches with Google Gemini AI, updates your private dashboard in Supabase, and sends instant Telegram alerts with ready-to-send pitches.

> **Security Rule:** Never store real API keys, passwords, bot tokens, `.env.local`, or `.dev.vars` inside Git or this document. Keep all secrets only in local `.dev.vars`, Cloudflare Pages Settings, and GitHub Repository Secrets.

---

## 1. How the Workflow Works (Plain English)

1. **Trigger (Automatic or Manual):**
   - **Automatic:** An external cron scheduler (like free **cron-job.org**, or GitHub Actions) calls `GET /api/cron/discover` every **30 minutes** during your scheduled 6-hour window.
   - **Manual:** You click **Run Scan** on `/monitor` (calls `POST /api/monitor/discover` for whichever tab you are on: `Job Hunt` or `Freelance Hunt`).
2. **Fetch Listings:** Cloudflare Pages Functions fetches open roles and freelance projects from free public APIs and company ATS boards.
3. **Rule Filtering:** [profile.ts](../functions/_lib/profile.ts) immediately throws away unrelated stacks (Java/Python/Mobile/DevOps), senior leadership titles, and location-locked jobs (`US Only`, `Paris`, `Berlin`, `(m/w/d)`, etc.) unless they explicitly offer visa sponsorship or relocation.
4. **Save Queue in Supabase:** Valid listings are deduplicated by `url` and saved into Supabase PostgreSQL (`jobs` table) with `score = null`.
5. **AI Screening (Gemini):** [score.ts](../functions/_lib/score.ts) picks up to `8` unscored items per single-tab/cron scan (default cron = `freelance` only; `?kind=all` scores `6` balanced `job` + `freelance` items) and asks Gemini to grade fit (`0–100`), explain why, extract a contact email if present, and write a tailored pitch/proposal.
6. **Telegram Notification:** Any **new** item scored `>= 60` (`SCORE_THRESHOLD`) in that scan is sent to your Telegram bot (up to `6` alerts per scan) with **Open Job / Open Project**, **✅ Mark Applied**, and **⏭️ Skip** buttons.
7. **Sync Actions:** Tapping **Mark Applied** or **Skip** in Telegram hits [webhook.ts](../functions/api/telegram/webhook.ts) and updates Supabase immediately—matching the checkbox in your `/monitor` dashboard.

---

## 2. Tech Stack & Free-Tier Architecture (\$0/month)

| Layer | Service / Tool | Purpose |
|---|---|---|
| **Frontend Hosting** | Cloudflare Pages (Static export `out/`) | Portfolio + `/monitor` dashboard & login UI |
| **Backend APIs** | Cloudflare Pages Functions (`functions/`) | Auth, scan runner, Supabase queries, Telegram webhook |
| **Database** | Supabase PostgreSQL (RLS enabled) | Stores `jobs`, `runs`, `applications`, `emails_sent` |
| **AI Scoring** | Google Gemini API (`gemini-3.5-flash-lite` → `3.5-flash`) | Scores fit `0–100` & writes proposals/pitches |
| **Notifications** | Telegram Bot API + Webhook | Instant match alerts & one-tap status updates |
| **Scheduler** | `cron-job.org` (free) or GitHub Actions | Triggers auto-scans without keeping your laptop on |

### Cloudflare Free Tier Budget (50 Subrequests Limit)
Cloudflare Pages Functions allow **50 outbound `fetch()` calls per HTTP request**:
- **`freelance` scan:** ~8 source fetches + ~3 Supabase queries + up to 8 Gemini calls + up to 8 DB updates + up to 6 Telegram alerts ≈ **33 subrequests**.
- **`job` scan:** ~20 source fetches (including 6 boards in `companies.ts`) + ~3 Supabase queries + up to 8 Gemini + up to 8 DB updates + up to 6 Telegram ≈ **45 subrequests**.
- **`all` scan (cron):** ~23 source fetches + ~4 Supabase queries + up to 6 Gemini + up to 6 DB updates + up to 6 Telegram ≈ **45 subrequests**.

---

## 3. Complete File Map

### Dashboard UI (`app/` & `lib/`)
- [app/monitor/page.tsx](../app/monitor/page.tsx) — Main `/monitor` dashboard (Job Hunt / Freelance Hunt tabs, Run Scan, Logout, Applied toggle, analytics cards)
- [app/monitor/login/page.tsx](../app/monitor/login/page.tsx) — Private login screen (`/monitor/login`)
- [lib/components/monitor/MonitorHeader.tsx](../lib/components/monitor/MonitorHeader.tsx) — Header with status pill, Run Scan, Log Out, and Hunt Mode switcher
- [lib/components/monitor/PipelineCard.tsx](../lib/components/monitor/PipelineCard.tsx) — Summary KPI cards (Matched, Skipped, Waiting, Applied)
- [lib/components/monitor/StatsGraphs.tsx](../lib/components/monitor/StatsGraphs.tsx) — 7-day discovery activity chart, match rate donut, top sources
- [lib/components/monitor/JobsTable.tsx](../lib/components/monitor/JobsTable.tsx) — Searchable, filterable table (`Matched`, `Skipped`, `Applied`, `All`) with status toggle
- [lib/components/monitor/ErrorBanners.tsx](../lib/components/monitor/ErrorBanners.tsx) — Displays API/DB/Telegram error banners
- [lib/monitor/types.ts](../lib/monitor/types.ts) — Frontend TypeScript types (`HuntKind`, `Job`, `JobsData`, etc.)

### Backend (`functions/`)
- [functions/monitor/[[path]].ts](../functions/monitor/[[path]].ts) — Auth gate middleware redirecting unauthenticated `/monitor` requests to `/monitor/login`
- [functions/api/monitor/login.ts](../functions/api/monitor/login.ts) & [logout.ts](../functions/api/monitor/logout.ts) — Session login/logout setting `HttpOnly` JWT cookie (`monitor_session`)
- [functions/api/monitor/jobs.ts](../functions/api/monitor/jobs.ts) — Returns filtered jobs, summaries, runs, and 7-day analytics (`?kind=job|freelance`)
- [functions/api/monitor/discover.ts](../functions/api/monitor/discover.ts) — Protected `POST` handler triggered by the **Run Scan** button (`{ kind }`)
- [functions/api/monitor/applied.ts](../functions/api/monitor/applied.ts) — Toggles a job's `status` (`applied` / `new`) from the dashboard checkbox
- [functions/api/cron/discover.ts](../functions/api/cron/discover.ts) — `GET` cron endpoint protected by `Authorization: Bearer <CRON_SECRET>`
- [functions/api/telegram/webhook.ts](../functions/api/telegram/webhook.ts) — Handles Telegram **Mark Applied** & **Skip** inline button taps
- [functions/_lib/auth.ts](../functions/_lib/auth.ts) — Password verification (`MONITOR_PASSWORD` or `pbkdf2` hash) & HS256 JWT cookies (7-day expiry)
- [functions/_lib/db.ts](../functions/_lib/db.ts) & [cf-types.ts](../functions/_lib/cf-types.ts) — Supabase `service_role` client & Cloudflare `Env` interface
- [functions/_lib/profile.ts](../functions/_lib/profile.ts) — Candidate skills, stack allowlist/blocklist, location/visa regexes, `inferKind`, `isCandidate`
- [functions/_lib/discover.ts](../functions/_lib/discover.ts) — Multi-source orchestrator (`JOB_SOURCES`, `FREELANCE_SOURCES`, `ALL_SOURCES`), deduplication, DB upsert
- [functions/_lib/score.ts](../functions/_lib/score.ts) — Batch cleanup of ineligible queue rows, `DAILY_SCORE_CAP`, concurrent Gemini scoring
- [functions/_lib/telegram.ts](../functions/_lib/telegram.ts) — Sends HTML-formatted Telegram alerts with inline action buttons
- [functions/_lib/queries.ts](../functions/_lib/queries.ts) — Dashboard analytics aggregation and job table queries
- [functions/_lib/companies.ts](../functions/_lib/companies.ts) — Configured ATS boards (`GREENHOUSE`, `LEVER`, `ASHBY`)
- [functions/_lib/sources/](../functions/_lib/sources) — Individual API adapters (`freelancer.ts`, `remotive.ts`, `remoteok.ts`, `hn.ts`, `workingnomads.ts`, `weworkremotely.ts`, `himalayas.ts`, `jobicy.ts`, `arbeitnow.ts`, `boards.ts`, `keyed.ts`)

### Automation & Database Backup
- [_monitor_backup/discover.yml](../_monitor_backup/discover.yml) — Sample GitHub Actions cron workflow (optional if you don't use `cron-job.org`)
- [_monitor_backup/supabase-schema.sql](../_monitor_backup/supabase-schema.sql) — Full PostgreSQL schema, indexes, and RLS grants

---

## 4. Job & Freelance Sources

### Freelance Hunt (`FREELANCE_SOURCES`)
| Source | Type | How You Apply |
|---|---|---|
| **Freelancer.com** (`react`, `wordpress`, `php`) | Freelance marketplace | **Bid** (submit price + delivery time + AI proposal) |
| **Remotive** | Contract/freelance-tagged remote roles | Direct Apply / Email |
| **RemoteOK** | Contract/freelance-tagged remote roles | Direct Apply / Email |
| **Hacker News** | Startup founder posts (contract/freelance) | Direct Email |
| **Working Nomads** | Contract/freelance dev roles | Direct Apply |

### Job Hunt (`JOB_SOURCES`)
Includes **Remotive**, **RemoteOK**, **We Work Remotely**, **Hacker News**, **Himalayas**, **Jobicy**, **Working Nomads**, **Arbeitnow** (`remote === true` only), **Company ATS Boards** (Greenhouse: `gitlab`, `vercel`, `stripe`, `figma`; Ashby: `supabase`, `linear`), plus optional key-based feeds (**Adzuna**, **Findwork**, **Jooble** if API keys are set).

> **Why no LinkedIn / Indeed / Naukri / Apna?**
> None of these platforms offer free public APIs; they use login walls and anti-bot checks. To add them cheaply later: forward their free email job alerts into your pipeline (\$0), add free Adzuna/Jooble keys in [keyed.ts](../functions/_lib/sources/keyed.ts) (switching Adzuna to `/in/`), or pay for a third-party aggregator like Apify/SerpAPI (\$10–\$50/month).

---

## 5. Filtering & AI Scoring Rules

- **Allowed Stack (`INCLUDE` / `INCLUDE_TAGS`):** `frontend`, `front-end`, `full stack`, `software developer/engineer`, `web developer`, `ui engineer`, `react`, `next.js`, `typescript`, `javascript`, `php`, `symfony`, `postgresql`, `wordpress`, `vue`, `svelte`.
- **Blocked Titles (`EXCLUDE_TITLE`):** `backend`-only, `devops`, `intern`/`internship`, `senior`/`sr.`/`sr `, `principal`, `staff engineer`, `director`, `vp`/`head`, `data engineer/scientist`, `ml`, `qa`, `designer`, `manager`, `sales`, `python`, `ruby`, `java`, `.net`, `golang`, `c++`, `shopify`, `mobile/ios/android`, plus non-English European onsite terms (`stage `, `alternance`, `cdi `, `cdd `, `(m/w/d)`, `(f/m/d)`, `(h/f)`, `développeur`).
- **Freelancer Quality Filter (`freelancer.ts` & `score.ts`):** Skips oversaturated Freelancer.com listings (`> 120` bids) and micro fixed-price budgets (`< $50` or `< ₹4,000`).
- **Location / Visa Check (`isLocationEligible`):**
  - Accepts **India**, **Worldwide / Anywhere**, **APAC**, **EMEA**, remote roles without country lock, OR jobs explicitly offering **visa sponsorship / relocation**.
  - Rejects `On-site`/`Hybrid` (without `remote`) and region-locked roles (`US Only`, `Canada Only`, `EU`, `UK`, `Paris`, `Berlin`, `London`, `New York`, `NYC`, `Miami`, `Malaysia`, etc.) unless visa/relocation is offered.
- **Scoring Caps (`functions/_lib/score.ts`):**
  - `SCORE_THRESHOLD = 60` (`>= 60` = Matched + Telegram alert; `< 60` = Skipped).
  - `DAILY_SCORE_CAP = 75` (resets at `00:00 UTC`).
  - `perRunLimit`: `8` items when scanning a single tab (`job` or `freelance`), `6` balanced items when scanning `"all"` via cron.
  - `CONCURRENCY = 6` parallel Gemini calls per scan.

---

## 6. Database Setup (Supabase)

Run [_monitor_backup/supabase-schema.sql](../_monitor_backup/supabase-schema.sql) in **Supabase → SQL Editor** once when creating a fresh project:
- Tables: `public.jobs`, `public.runs`, `public.applications`, `public.emails_sent`
- Indexes: `jobs_status_score_idx`, `jobs_kind_status_idx`, `jobs_discovered_idx`
- Security: Row Level Security (RLS) is enabled on all 4 tables with no public policies so browser clients cannot access them. Only `service_role` (used server-side inside Cloudflare Pages Functions) can read/write data.

---

## 7. Environment Variables & Secrets Checklist

Set these in **Cloudflare Pages → Settings → Environment Variables** (Production & Preview) and locally inside `.dev.vars` (never committed to Git):

| Variable | Required | Where Used |
|---|---|---|
| `SUPABASE_URL` | Yes | Supabase REST endpoint |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Secret key (`sb_secret_...`) for backend DB writes |
| `MONITOR_PASSWORD` or `MONITOR_PASSWORD_HASH` | Yes | Login password for `/monitor/login` |
| `MONITOR_SESSION_SECRET` | Yes | Random 16+ char secret signing JWT session cookies |
| `GEMINI_API_KEY` | Yes | Google AI Studio key for scoring & pitches |
| `TELEGRAM_BOT_TOKEN` | Yes | Bot token from `@BotFather` |
| `TELEGRAM_CHAT_ID` | Yes | Your numeric Telegram user/chat ID |
| `CRON_SECRET` | Yes | Bearer token protecting `/api/cron/discover` |
| `TELEGRAM_WEBHOOK_SECRET` | Optional | Extra header check on Telegram webhook calls |
| `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` / `FINDWORK_API_KEY` / `JOOBLE_API_KEY` | Optional | Enables extra job sources in `keyed.ts` |

**GitHub Repository Secrets** (**Settings → Secrets and variables → Actions**):
- `CRON_SECRET` — **Must exactly match** Cloudflare's `CRON_SECRET`.

### Register / Re-check Telegram Webhook
If you ever change domains, open this URL once in a browser (with your real token):
```text
https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook?url=https://mdarshad.pages.dev/api/telegram/webhook
```

---

## 8. Auto-Scan Schedule (Every 30 Mins for 6 Hours — `cron-job.org`)

Use free **cron-job.org** (recommended: exact timing, 0 GitHub permissions needed, easy On/Off toggle):
- **URL:** `https://mdarshad.pages.dev/api/cron/discover` *(defaults to `freelance` only; add `?kind=job` or `?kind=all` later if you want full-time jobs included automatically)*
- **Schedule:** Custom cron `*/30 9-14 * * *` with Timezone **`Asia/Kolkata`** (runs every 30 minutes from **9:00 AM – 2:30 PM IST**, 12 runs/day = 6 hours)
- **Request Method:** `GET`
- **Custom Header:** Key = `Authorization` | Value = `Bearer <your-CRON_SECRET>`
- **Notifications:** Enable email alerts on failures only so it stays quiet unless something breaks (like a `401` secret mismatch).

*(Alternative: if you prefer GitHub Actions instead of `cron-job.org`, create `.github/workflows/discover.yml` directly in GitHub's web UI using [_monitor_backup/discover.yml](../_monitor_backup/discover.yml) as a template — GitHub tokens without `workflow` scope cannot push `.github/workflows/` files from CLI.)*

---

## 9. Local Commands & Troubleshooting

```bash
# Typecheck + lint before committing
npx next typegen && npx tsc --noEmit && npm run lint

# Build static export and preview with Cloudflare Pages Functions locally (.dev.vars)
npm run build && npm run preview:cf
```
Then open `http://localhost:8788/monitor`.

### Quick Troubleshooting
- **Dashboard updated (`Last checked`), but no Telegram alert sent:**
  Telegram only fires when that specific scan scores **new** items at `>= 60`. If all scored items scored `< 60` (`Skipped`) or `DAILY_SCORE_CAP` (`75/day`) was reached, no Telegram alert is sent.
- **GitHub Action failed with `401 Unauthorized`:**
  `CRON_SECRET` in GitHub Repository Secrets does not match `CRON_SECRET` in Cloudflare Pages Environment Variables.
- **Local login says "Incorrect password":**
  Local `preview:cf` reads `MONITOR_PASSWORD` from `.dev.vars`, while live `mdarshad.pages.dev` reads `MONITOR_PASSWORD` from Cloudflare Pages Settings.
- **Freelancer.com link says "Bid on this project" instead of "Apply":**
  On Freelancer.com, bidding (price + timeline + proposal) *is* applying. Copy the AI **Client Proposal** from the Telegram message and only bid on strong matches (`75+`) to save monthly free bids.
