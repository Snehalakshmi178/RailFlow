# RailFlow Frontend (Angular + Bootstrap)

Frontend for the RailFlow microservices backend. Built with Angular 17
(standalone components) and Bootstrap 5.

## Phase status

| Phase | Scope | Status |
|------|------|------|
| 1 | Review auth-service backend | Complete |
| 2 | Scaffold Angular project | Complete |
| 3 | Auth module (login, register, forgot, reset, change pwd, JWT, guards) | Complete |
| 4 | Users module + Audit logs module | Complete |
| 5 | Role-based dashboards (ADMIN, AUDITOR, DISPATCHER, LOCOMOTIVE_ENGINEER, YARD_MANAGER, MAINTENANCE_CREW, FREIGHT_FORWADER, BILLING) | Complete |
| 6 | Asset / Cargo / Operations service integrations | Next |

## Prerequisites

- Node.js 18+
- The RailFlow microservices backend running (eureka, config-server,
  auth-service, api-gateway at minimum)

## Install & run

```bash
npm install
npm start
```

The dev server listens on `http://localhost:4200` and proxies API calls
to the value of `environment.apiBaseUrl` in `src/environments/environment.ts`
(default `http://localhost:9191` — the api-gateway).

## Backend endpoints covered

### `auth-service` — public (no JWT required)
- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/forgot-password`
- `PUT  /api/auth/reset-password`

### `auth-service` — authenticated
- `PUT  /api/auth/change-password`
- `GET  /api/users` *(ADMIN)* — optional `?status=ACTIVE|SUSPENDED|IN_TRANSIT`
- `GET  /api/users/{id}` *(ADMIN)*
- `PUT  /api/users/{id}` *(ADMIN)*
- `GET  /api/audit-logs` *(ADMIN, AUDITOR)*

> **Heads up:** the api-gateway currently maps `/api/audit/**` but the
> controller is `/api/audit-logs`. Either add a gateway route for
> `/api/audit-logs/**` or point `apiBaseUrl` straight at the
> auth-service (`http://localhost:8081`) for the audit page to work.

## Role-based routing

| Backend role          | Dashboard route                              |
|-----------------------|-----------------------------------------------|
| `ADMIN`               | `/dashboard/admin`                            |
| `AUDITOR`             | `/dashboard/auditor`                          |
| `DISPATCHER`          | `/dashboard/dispatcher`                       |
| `LOCOMOTIVE_ENGINEER` | `/dashboard/locomotive_engineer`              |
| `YARD_MANAGER`        | `/dashboard/yard_manager`                     |
| `MAINTENANCE_CREW`    | `/dashboard/maintenance_crew`                 |
| `FREIGHT_FORWADER`    | `/dashboard/freight_forwader`                 |
| `BILLING`             | `/dashboard/billing`                          |

After login the user is redirected to `/dashboard/<role>` automatically.

Each dashboard route is double-guarded:
1. `authGuard` — bounces to `/login` if no token is present.
2. `roleGuard` — bounces to `/forbidden` if the JWT role is not in the
   route's `data.roles` array.

The HTTP interceptor (`src/app/core/interceptors/jwt.interceptor.ts`)
also force-logs-out on any `401` response.

## Project layout

```
src/app/
├── app.component.ts                   App shell (navbar + router-outlet)
├── app.config.ts                      Bootstrap providers (router, http, interceptors)
├── app.routes.ts                      Route table + guards
├── core/
│   ├── models/                        Shared TS interfaces (ApiResponse, User, Role, AuditLog, …)
│   ├── services/                      HttpClient-backed API services
│   │   ├── auth.service.ts            login/register/forgot/reset/change-password
│   │   ├── user.service.ts            /api/users CRUD
│   │   └── audit.service.ts           /api/audit-logs
│   ├── interceptors/jwt.interceptor.ts  Attaches Bearer token, force-logout on 401
│   └── guards/
│       ├── auth.guard.ts              Requires logged-in
│       └── role.guard.ts              Requires JWT role in data.roles
├── shared/layout/navbar.component.ts  Top bar (visible only when logged in)
└── features/
    ├── auth/                          Login, Register, Forgot, Reset, Change, Forbidden
    ├── users/                         User list, User edit
    ├── audit/                         Audit log viewer
    └── dashboards/                    8 role dashboards + shared shell
```

## Token storage

JWT is stored in `localStorage` under key `railflow_token`. The stored
user profile (name, email, role extracted from the login response) lives
under `railflow_user`. Both are cleared on `logout()` and on any 401.
