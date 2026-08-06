# LeadShot — QA Console

A dashboard for QA-testing lead-generation pages across multiple sign-company
sites: automated screenshots, form-fill verification, Airtable field mapping,
AI-call handoff checks, cross-base duplicate detection, and a full-funnel
lead pipeline status view — plus an Analytics overview with history that
survives page reloads (previously all results lived only in React state).

## What changed from the original

**Backend (`backend/`)**
- `db.py` — new SQLite layer. Every test run (screenshot pass, prospect
  mapping, AI call check, duplicate check) is logged with a timestamp and
  status, so the dashboard has real history instead of losing everything on
  refresh.
- `airtable_utils.py` — added `get_lead_pipeline_status()`, which checks a
  single lead across three funnel stages (submitted → AI-qualified →
  duplicate-checked) and cross-references every other connected project base.
- `api.py` — fixed a bug where `PROJECTS` didn't carry `airtable_base_id`/
  `airtable_table`, which meant duplicate-checking (and the old prospect/
  AI-call handlers) would crash. Added `/api/analytics/overview`,
  `/api/analytics/runs`, and `/api/leads/pipeline/<project_id>`. Every
  existing route (`/run`, `/api/test/prospect`, `/api/test/aicall`,
  `/api/check-duplicate-across-bases`) now writes to the run-history log.

**Frontend (`frontend/`)**
- Rebuilt as a proper multi-file React app (Vite) instead of one 500-line
  component with inline style objects — `src/components/*` + a real
  stylesheet with CSS variables (`src/styles/index.css`).
- New **Analytics Overview** page: pass-rate stat cards, a pass/fail chart
  per project (recharts), a project status list, and a recent-activity table
  — all backed by the new SQLite history.
- New **Lead Pipeline** tab per project: a stepper that shows exactly where
  a given lead is — submitted to Airtable, AI-qualified, duplicate-checked —
  the "is this lead moving through the funnel" view an e-commerce ops team
  would expect.
- Same screenshot / form-filling / prospect-mapping / AI-call / duplicate-
  check functionality as before, restyled and split into focused components.

## Setup

### Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # fill in Cloudinary, Airtable, and per-project base IDs
python api.py
```
Requires `chromedriver.exe` (or `chromedriver` on Mac/Linux) either on your
PATH or pointed to via `CHROMEDRIVER_PATH` in `.env`, matching your installed
Chrome version.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173` and talks to the backend at
`http://localhost:5000` by default — override with `VITE_API_URL` in a
`frontend/.env` file if needed.

## Notes / things worth deciding next
- `TEST_DATA["image"]` in `api.py` is a hardcoded Windows path — fine if the
  backend always runs on the same machine, otherwise move the test image
  into the repo and reference it with a relative path.
- The 15-minute auto-screenshot scheduler and the on-demand `/run` test both
  use the same headless Chrome session logic; if you scale to running tests
  concurrently across projects, that will need a queue rather than sequential
  `for` loops.
- Duplicate-checking and pipeline status both depend on every project having
  a real `airtable_base_id` filled in `.env` — projects left blank are
  skipped (marked "not configured") rather than erroring.
