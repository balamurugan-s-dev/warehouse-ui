# AI Usage Summary

## Tools Used

- **Antigravity AI coding assistant** (with Claude Opus 4.6 Thinking and Gemini 4 Hydrogen Medium) was used to scaffold, implement, and verify both the `warehouse-api` (Django REST Framework) and `warehouse-ui` (React + TypeScript + Material UI) repositories, as well as to draft documentation and Playwright E2E tests. **OpenAI Codex** helped explain the code in plain English, fix a Playwright locator problem in `tests/warehouse.spec.ts`, and run the updated suite; all six tests passed.

## Tasks Supported

- Designing and implementing Django models (`User`, `StorageLocation`, `Pallet`, `Shuttle`, `OccupancySnapshot`, `ActivityLog`), serializers, role-based permission classes, and management commands (`seed_demo`, `create_occupancy_snapshot`).
- Building the React + TypeScript frontend (`AuthContext`, `WarehouseGrid`, `LoadDialog`, `UnloadConfirm`, `PalletDetails`, `ShuttlePage`, `DashboardPage`, `UsersPage`, `Layout`).
- Authoring the Playwright E2E test suite (`tests/warehouse.spec.ts`) and configuring `evaluation.json`.
- Drafting `README.md`, `DESIGN.md`, and `AI_USAGE.md`.

## Verification & Concrete Corrections

All AI-generated code was inspected and verified locally rather than accepted blindly:

1. **API–UI Contract Alignment**: Cross-checking `warehouse/urls.py` and `warehouse/views.py` against the React components revealed endpoint path mismatches (`/warehouse/locations/` vs `/warehouse/map/`, `/warehouse/load/` vs `/warehouse/pallets/load/`, `/warehouse/unload/` vs `/warehouse/pallets/unload/`, `/users/<id>/reset-password/` vs `/users/<id>/set-password/`) and a dashboard payload mismatch (`total_storage_locations` / `occupied_count` vs `total` / `occupied`). Both were corrected and verified.
2. **Idempotent Seeding Safety**: `seed_demo.py` originally used `update_or_create` for sample pallets on every run, which could conflict with user-created pallets occupying those locations. It was updated to preserve existing pallets if `Pallet.objects.exists()` is true, and re-run twice to confirm idempotency.
3. **Admin Self-Protection**: Added backend checks in `UserDetailView` so an admin cannot delete their own account or change their own role via direct API calls.
4. **Cross-Platform Start Script & Env Mapping**: Replaced bash-specific `${HOST:-0.0.0.0}` syntax in `package.json` with `HOST`/`PORT` handling in `vite.config.ts`, and mapped `VITE_API_BASE_URL`, `REACT_APP_API_BASE_URL`, and `API_BASE_URL` consistently.
5. **Local Execution**: Verified Django migrations, `seed_demo`, TypeScript type-checking (`tsc --noEmit`), production build (`vite build`), and Playwright Chromium E2E tests against the running local API and UI. The latest recorded Playwright run passed all 6 tests in 7.5 seconds.

## Remaining Uncertainty

- Free-tier hosted deployment behavior (e.g., Render cold-start latency) depends on the target hosting provider's runtime environment at evaluation time.
