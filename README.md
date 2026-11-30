# Warehouse Management System — UI

A React + TypeScript + Material UI frontend for managing a 5×5 grid warehouse with shuttle-based pallet loading/unloading, role-based access control, shuttle status monitoring, and an auditor occupancy dashboard.

- **Design & Architecture**: [DESIGN.md](./DESIGN.md)
- **AI Usage Summary**: [AI_USAGE.md](./AI_USAGE.md)
- **Backend API Setup**: [API README](https://github.com/balamurugan-s-dev/warehouse-api/blob/0d31e3a6bd6547176391de45c4f8715574949c27/README.md).

## Repositories and Hosted Demo

- **UI repository:** https://github.com/balamurugan-s-dev/warehouse-ui
- **API repository:** https://github.com/balamurugan-s-dev/warehouse-api
- **Hosted UI:** https://warehouse-ui-dhu5.onrender.com/
- **Hosted API:** https://warehouse-api-ocr0.onrender.com/
- **Login:** https://warehouse-ui-dhu5.onrender.com/login

## Supported Runtimes

- **Node.js**: 18+ (verified on Node.js v26.13.1 / npm 11.20.0)
- **Python (API)**: 3.11+ (verified on Python 3.14.7)

## Local Setup & Running

Use separate uncommitted `.env` files in the API and UI repository roots. The API's Django settings load its `.env`; Playwright loads the UI's `.env` through `dotenv/config`. Put the same six local `EVAL_*` values in both files so `seed_demo` creates the accounts that Playwright later uses. These are local credentials; never commit `.env` files or use hosted passwords here.

In `warehouse-api/.env`:

```dotenv
EVAL_ADMIN_USERNAME=demo_admin
EVAL_ADMIN_PASSWORD=replace-with-your-local-admin-password
EVAL_AUDITOR_USERNAME=demo_auditor
EVAL_AUDITOR_PASSWORD=replace-with-your-local-auditor-password
EVAL_TECHNICIAN_USERNAME=demo_technician
EVAL_TECHNICIAN_PASSWORD=replace-with-your-local-technician-password
```

### 1. Start the API (`warehouse-api`)

```bash
cd warehouse-api
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate --noinput
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000 --noreload
```

### 2. Start the UI (`warehouse-ui`)

Create `warehouse-ui/.env` with the same six local `EVAL_*` values shown above, plus these local URLs:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000/api
API_BASE_URL=http://127.0.0.1:8000/api
UI_BASE_URL=http://127.0.0.1:3000
```

Then run:

```bash
cd warehouse-ui
npm install
npm start
```

The UI dev server honours `HOST` (default `0.0.0.0`) and `PORT` (default `3000`).

## Environment Variables

### UI (`warehouse-ui`)

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | API base URL | `http://127.0.0.1:8000/api` |
| `REACT_APP_API_BASE_URL` | Fallback API base URL | — |
| `API_BASE_URL` | Fallback API base URL | — |
| `HOST` | Dev server bind host | `0.0.0.0` |
| `PORT` | Dev server port | `3000` |
| `UI_BASE_URL` / `BASE_URL` | Target UI URL for Playwright | `http://127.0.0.1:3000` |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Output path for Playwright JSON report | `test-results/results.json` |

### Demo Accounts

Local `seed_demo` reads `EVAL_ADMIN_USERNAME`, `EVAL_ADMIN_PASSWORD`, `EVAL_AUDITOR_USERNAME`, `EVAL_AUDITOR_PASSWORD`, `EVAL_TECHNICIAN_USERNAME`, and `EVAL_TECHNICIAN_PASSWORD` from the environment.

Hosted demo usernames (passwords supplied separately in the submission form):

- **Admin**: `demo_admin`
- **Auditor**: `demo_auditor`
- **Technician**: `demo_technician`

## Playwright E2E Tests

Install Chromium (once):

```bash
npx playwright install chromium
```

Run the non-interactive Playwright suite (with both API and UI servers running):

```bash
npm test
```

### Recorded Test Results

Executed locally against `http://127.0.0.1:3000` (UI) and `http://127.0.0.1:8000/api` (API) with Chromium:

- **Command**: `npm test` (with `PLAYWRIGHT_JSON_OUTPUT_FILE=test-results/results.json`)
- **Result**: **6 passed, 0 failed** (8.8s)
  1. `shows an error for invalid login credentials` — passed
  2. `shows the 5×5 warehouse grid and A1 transfer point` — passed
  3. `technician can load and unload a pallet` — passed
  4. `auditor can view the dashboard but cannot load pallets or manage users` — passed
  5. `shuttle page shows identifier, status, and battery level` — passed
  6. `admin can access user management and see all three demo users` — passed

## Known Limitations & Deployment Notes

- **Hosted Deployment (Render Free Tier)**: Free-tier web services sleep after inactivity and experience cold starts (typically 30–60s on first request). The hosted API uses a managed PostgreSQL database through `DATABASE_URL`, so durable data does not rely on the service filesystem.
- **Polling**: Warehouse map updates from other sessions are fetched via 5-second HTTP polling rather than WebSockets.
- **Historical Snapshots**: Live pallet load/unload operations update current occupancy immediately; daily historical rows are populated via `seed_demo` or `create_occupancy_snapshot`.
