# Design Document — Warehouse Management System

## 1. Interpretation of the Brief

The brief describes a 5×5 automated warehouse floor (`A1`–`E5`) served by a single shuttle:

- **A1** is the transient transfer point where pallets enter and leave the warehouse. It cannot be used for long-term storage.
- The remaining **24 locations** (`A2`–`A5`, `B1`–`E5`) are single-pallet storage slots.
- **Load** represents palletization at `A1` followed by immediate shuttle transfer to a free storage location.
- **Unload** represents shuttle retrieval from a storage location back to `A1`, immediately removing the pallet from warehouse stock without a separate tray-clear step.
- **Three roles** govern access: `admin` (full access + user management), `auditor` (read-only + occupancy dashboard), and `technician` (load/unload stock operations). All authenticated roles can view the warehouse map, pallet details, and shuttle status.

## 2. Architecture & Data Relationships

The system is split into two independent repositories:

1. **API (`warehouse-api`)** — Django 4.2 + Django REST Framework with Token Authentication (`rest_framework.authtoken`). Uses SQLite locally (honouring `SQLITE_PATH`) and supports PostgreSQL or persistent relational databases in hosted deployments.
2. **UI (`warehouse-ui`)** — React 18 + TypeScript + Material UI v5 + Recharts, built with Vite. Communicates with the API via Axios with `Authorization: Token <key>` headers.

### Core Data Models (`warehouse-api`)

```
accounts.User (AbstractUser)
  ├── role: 'admin' | 'auditor' | 'technician'
  └── (1:N) ──▶ warehouse.Pallet.loaded_by
  └── (1:N) ──▶ warehouse.ActivityLog.user

warehouse.StorageLocation
  ├── column: 'A'..'E', row: 1..5 (unique together)
  ├── is_transfer_point: bool (True only for A1)
  └── (1:1) ──▶ warehouse.Pallet (reverse relation `pallet`)

warehouse.Pallet
  ├── pallet_number (unique), barcode (unique)
  ├── item_name, quantity (positive int)
  ├── location (OneToOneField -> StorageLocation)
  └── loaded_at, loaded_by

warehouse.Shuttle
  └── identifier, status ('idle'|'moving'|'charging'|'error'), battery_percentage

warehouse.OccupancySnapshot
  └── date (unique), occupied_count, free_count

warehouse.ActivityLog
  └── action ('load'|'unload'), pallet_number, barcode, item_name, quantity, location_label, user, timestamp
```

## 3. Workflows & Permissions

Permissions are enforced on **both** the Django backend (DRF permission classes in `accounts/permissions.py` and `warehouse/permissions.py`) and the React frontend (`ProtectedRoute`, `RoleGuard`, and conditional UI controls):

| Capability | Admin | Auditor | Technician |
| --- | :---: | :---: | :---: |
| View warehouse map & pallet details | Yes | Yes | Yes |
| View shuttle status | Yes | Yes | Yes |
| Load / Unload pallets | Yes | No | Yes |
| View Auditor Dashboard | Yes | Yes | No |
| Manage users & reset passwords | Yes | No | No |

### Real-time Map Synchronization

The `WarehouseMapPage` polls `GET /api/warehouse/locations/` every **5 seconds** while active, satisfying the requirement that changes made in another session appear within 5 seconds.

### Accessibility & Responsive Design

- Storage cells use **green** (`#a5d6a7`) for `FREE`, **red** (`#ef9a9a`) for `OCCUPIED`, and **blue with a dashed border** (`#90caf9`) for `A1 TRANSFER`.
- Colour is paired with icons (`InventoryIcon`, `SwapHorizIcon`), text labels (`FREE`, `OCCUPIED`, `TRANSFER`), and `aria-label` attributes so colour is never the sole indicator.
- Navigation collapses into a responsive MUI `Drawer` on mobile viewports, and the 5×5 grid scales cleanly across mobile and desktop screens.

## 4. Historical Chart Definition

The Auditor Dashboard displays a 7-day stacked area chart (`Occupied` vs `Free` out of 24 storage locations).

- **How daily values are defined**: Each `OccupancySnapshot` record represents an end-of-day (or point-in-time daily) count of occupied vs. free storage slots across the 24 non-transfer locations (`occupied_count + free_count = 24`).
- **Sample history & relation to current state**: The `seed_demo` management command seeds 7 consecutive days ending today (`today - 6 days` through `today`) with realistic occupancy counts (`[6, 7, 8, 9, 8, 10, 10]`), where today's seeded snapshot matches the 10 initially seeded pallets (`10 occupied`, `14 free`). Subsequent live loads/unloads update the **current** stat cards immediately, while `create_occupancy_snapshot` can be run daily (e.g. via cron) to record new daily snapshots.

## 5. Assumptions, Validation & Failure Handling

- **Uniqueness**: `pallet_number` and `barcode` are globally unique among currently stored pallets (`LoadPalletSerializer` returns HTTP 400 with field-level messages on duplicates).
- **Transfer Point Protection**: `A1` cannot be selected as a load destination or unload target; both backend serializers and the UI dropdown enforce this.
- **Self-Protection for Admins**: Admins cannot delete their own account or change their own role via `UserDetailView` (HTTP 400) or the UI.
- **Session Expiry**: Axios response interceptors catch HTTP 401 on authenticated requests, clear local storage, and redirect to `/login`.
- **Idempotent Seeding**: `python manage.py seed_demo` uses `get_or_create` for locations and `update_or_create` for demo users/shuttle/snapshots, and only inserts sample pallets when `Pallet.objects.exists()` is `False`, so re-running setup never duplicates demo accounts or overwrites live warehouse stock.

## 6. Trade-offs & Deferred Work

- **Polling vs. WebSockets**: 5-second HTTP polling was chosen over Django Channels/WebSockets to keep deployment simple on free-tier hosting without Redis or ASGI worker overhead.
- **Token Auth vs. JWT**: DRF's built-in `TokenAuthentication` was chosen for simplicity and immediate server-side revocation on logout; token expiration/rotation is deferred.
- **Live Snapshot Sync**: Live load/unload operations do not automatically mutate historical `OccupancySnapshot` rows; `create_occupancy_snapshot` is provided as a separate command for scheduled end-of-day capture.
