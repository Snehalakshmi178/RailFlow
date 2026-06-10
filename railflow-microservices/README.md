# RailFlow Microservices

This is the microservices refactor of the RAILFLOW Spring Boot monolith.
The system is split into **4 business services** plus **3 infrastructure
services**, all communicating over HTTP via Eureka service discovery.

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                       Client (Postman, UI)                        │
└────────────────────────────────┬─────────────────────────────────┘
                                 │ HTTP :8080
                          ┌──────▼──────┐
                          │ api-gateway │  ← JWT validated at edge
                          └──────┬──────┘
                                 │  lb://service-name
        ┌────────────────────────┼────────────────────────┐
        │              │         │         │              │
        ▼              ▼         ▼         ▼              ▼
   ┌─────────┐  ┌──────────┐ ┌──────┐ ┌──────────┐  ┌────────────┐
   │  auth   │  │  asset   │ │cargo │ │operations│  │  eureka    │
   │  :8081  │  │  :8083   │ │:8085 │ │  :8086   │  │   :8761    │
   └────┬────┘  └─────┬────┘ └──┬───┘ └────┬─────┘  └──────▲─────┘
        │             │         │          │                │
        │             │         │          │                │ register
        │             └─Feign───┴──Feign───┘                │  & lookup
        │                                                    │
        └────────────── all register here ──────────────────┘

                          ┌──────────────┐
                          │ config-server│  :8888 (native, file-based)
                          └──────────────┘
```

## Services

| Service | Port | DB schema | Notes |
|---|---|---|---|
| eureka-server | 8761 | — | Service registry. Start first. |
| config-server | 8888 | — | Centralized config (native mode). Start before business services. |
| api-gateway | 8080 | — | Edge router + JWT validation. Single entry point. |
| auth-service | 8081 | `railflow_auth` | Login, registration, password reset, user management. Only JWT issuer. |
| asset-service | 8083 | `railflow_asset` | Trains, wagons, locomotives, assignments, timetables, path conflicts. |
| cargo-service | 8085 | `railflow_cargo` | Bookings, manifests, manifest-bookings. |
| operations-service | 8086 | `railflow_operations` | Yards, yard-slots, shunting, inspections, maintenance, tasks, notifications. |

## Prerequisites

- Java 17
- Maven 3.8+
- MySQL 8.x running on `localhost:3306` with user `root` / password `Huzshahul@05`
  (the user can be changed in each service's `application.properties`)
- Each business service auto-creates its own database schema (`createDatabaseIfNotExist=true`)

## Start-up order

Start services in this order, each in its own terminal:

```bash
# 1. Eureka first — everything else registers with it
cd eureka-server && mvn spring-boot:run

# 2. Config server next — services bootstrap from it
cd config-server && mvn spring-boot:run

# 3. Business services — order among these doesn't matter,
#    but cross-service Feign calls will fail until all four are up
cd auth-service       && mvn spring-boot:run   # :8081
cd asset-service      && mvn spring-boot:run   # :8083
cd cargo-service      && mvn spring-boot:run   # :8085
cd operations-service && mvn spring-boot:run   # :8086

# 4. Gateway last
cd api-gateway && mvn spring-boot:run          # :8080
```

After start-up, the Eureka dashboard at `http://localhost:8761` should
show 5 registered instances (4 business services + api-gateway).

## Authentication flow

All requests except the public ones below require a JWT.

**Public paths** (no JWT needed):
- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

```bash
# Register a user
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"hunter2","role":"ADMIN"}'

# Login → returns a JWT
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"hunter2"}'

# Use the returned token for everything else
curl http://localhost:8080/api/trains \
  -H "Authorization: Bearer <token>"
```

## Inter-service communication

Cross-service calls use **OpenFeign** with Eureka service discovery:

- `asset-service` calls `auth-service` (user lookup), `cargo-service` (booking lookup),
  `operations-service` (yard-slot lookup, task/notification creation)
- `cargo-service` calls `auth-service` (user lookup), `asset-service` (timetable lookup)
- `operations-service` calls `auth-service` (user lookup)
- `auth-service` makes no outbound Feign calls

JWT signing secret is shared so all four services accept the same tokens.

## Project layout

Each service is an independent Maven project. The repository is **not**
a multi-module Maven build — that was deliberate so each service can be
deployed and versioned separately. Import each `*/pom.xml` into Eclipse
as a separate "Existing Maven Project".

## Centralized config

`config-server` serves files from `config-server/src/main/resources/config/`
(bundled) and from `../config/` relative to the running jar (for ops
overrides without rebuild). Each business service has
`bootstrap.properties` pointing at `http://localhost:8888`, so on startup
they merge `{service-name}.properties` from the config-server with their
own local `application.properties`.

## Database

Each business service has its **own MySQL schema** — no shared tables.
References that used to be JPA `@ManyToOne` relationships across domain
boundaries (e.g. `Booking.user`, `Manifest.timetable`) are now plain
`Long` IDs resolved via Feign at runtime. This is the standard
microservices pattern: each service owns its data.

## Internal vs user-facing endpoints

Each business service exposes two distinct path namespaces:

- **`/api/**`** — user-facing endpoints, routed through the api-gateway,
  require a valid JWT. These are the endpoints external clients (your UI,
  Postman, etc.) interact with.
- **`/internal/**`** — service-to-service Feign endpoints, **not routed
  through the api-gateway** (so external clients literally cannot reach
  them), and `permitAll` at the service level. Used only by sister-service
  Feign clients running inside the cluster.

Internal endpoints by service:

- **auth-service** `/internal/users/**` — UserInternalController
  (findById, findByEmail, findByRole, findByRoles, findAll)
- **asset-service** `/internal/timetables/{id}` — AssetInternalController
- **cargo-service** `/internal/bookings/{id}`,
  `/internal/manifest-bookings/by-timetable/{id}/status`,
  `/internal/manifests/by-timetable/{id}/booking-ids` — CargoInternalController
- **operations-service** `/internal/yard-slots/by-asset`,
  `/internal/tasks`, `/internal/notifications` — OperationsInternalController

All return DTO projections (never raw entities) to prevent accidental
leakage of password hashes or other sensitive fields.
