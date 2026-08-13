# Pilot Booking & Coupon Payment Management System

A full-stack mini system where vessel/vehicle owners request pilot/service
support for a route and pay the required fee using a coupon. Admins manage
routes, pilots/service providers, vessel approvals, coupon issuance, and
booking approval/assignment.

- **Backend**: Spring Boot 3, Spring Security, JWT, Spring Data JPA, MySQL/PostgreSQL
- **Frontend**: Next.js 14 (React), Tailwind CSS

---

## 1. Demo credentials

| Role  | Email                       | Password   |
|-------|------------------------------|------------|
| Admin | admin@pilotbooking.com       | Admin@123  |
| Owner | owner@pilotbooking.com       | Owner@123  |
| Owner | fatima.owner@pilotbooking.com| Owner@123  |

Sample data is seeded automatically on first backend startup (see
`backend/src/main/resources/data.sql`): 3 vessels/vehicles (2 approved, 1
pending), 3 routes, 3 pilots, and 3 active coupons (`CPN-DEMO0001`,
`CPN-DEMO0002` for the owner account, `CPN-DEMO0003` for Fatima's account).

You can also register a brand-new owner account from the frontend's
**Register** page at any time (public registration always creates an
`OWNER` account; admin accounts are only seeded, not self-registrable).

---

## 2. Project structure

```
pilot-booking-system/
├── backend/                  Spring Boot API (Java 17, Maven)
│   └── src/main/java/com/pilotbooking/
│       ├── base/              Shared framework: BaseEntity, BaseDto, BaseRepository,
│       │                      BaseService, BaseResponse, LoggedInUserDto, Constants,
│       │                      and base/exception/ (ServiceExceptionHolder,
│       │                      ServiceExceptionHandlers, ValidationErrorDetail)
│       ├── enums/             Every enum (Role, VesselStatus, BookingStatus,
│       │                      PaymentStatus, CouponStatus, HttpMethodType)
│       ├── entity/            JPA entities — all extend base.BaseEntity
│       ├── repository/        Spring Data repositories — all extend base.BaseRepository
│       ├── dto/                Request DTOs (plain) + response DTOs (extend base.BaseDto)
│       ├── service/           Business logic — entity services extend base.BaseService
│       ├── controller/        REST controllers — every method returns base.BaseResponse
│       └── config/            Security, JWT, CORS, OpenAPI, and the central
│                              AccessControlInterceptor (see §9 below)
│   └── src/main/resources/
│       ├── application.properties
│       └── data.sql          Seeded demo/sample data + central access_rules table
└── frontend/                 Next.js (React) app
    └── app/
        ├── login, register/  Auth pages
        ├── owner/             Owner dashboard, vessels, routes, bookings
        └── admin/             Admin dashboard, vessels, routes, pilots, coupons, bookings
```

---

## 3. Backend setup

### Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8+ (default) or PostgreSQL 14+

### Database setup (MySQL, default)
No manual schema creation needed — `createDatabaseIfNotExist=true` in the
JDBC URL creates the `pilot_booking_db` database automatically, and
`spring.jpa.hibernate.ddl-auto=update` creates/updates tables on startup.

Just make sure a local MySQL server is running and update credentials in
`backend/src/main/resources/application.properties` if they differ from the
defaults (`root` / `root`):

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/pilot_booking_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=root
```

### Using PostgreSQL instead
1. Comment out the MySQL block in `application.properties` and uncomment the
   PostgreSQL block.
2. In `data.sql`, replace `INSERT IGNORE INTO` with
   `INSERT INTO ... ON CONFLICT DO NOTHING`, and replace
   `DATE_ADD(CURDATE(), INTERVAL 90 DAY)` with `CURRENT_DATE + INTERVAL '90 days'`.

### Run the backend
```bash
cd backend
mvn spring-boot:run
```
The API starts on **http://localhost:8080**.

### API documentation (Swagger)
Once running, visit:
```
http://localhost:8080/swagger-ui.html
```
This gives you an interactive, always-up-to-date view of every endpoint,
request/response schema, and lets you try calls directly (use the "Authorize"
button with a JWT from `/api/auth/login`).

---

## 4. Frontend setup

### Prerequisites
- Node.js 18+

### Configure the API URL
```bash
cd frontend
cp .env.local.example .env.local
```
By default `.env.local` points to `http://localhost:8080/api` — update this
if your backend runs elsewhere.

### Run the frontend
```bash
npm install
npm run dev
```
The app starts on **http://localhost:3000**.

---

## 5. Main business flow

1. Owner registers and logs in.
2. Owner adds vessel/vehicle information (`POST /api/vessels`).
3. Admin approves or rejects the vessel/vehicle (`PATCH /api/vessels/{id}/approve|reject`).
4. Admin creates routes with fixed service fees (`POST /api/routes`).
5. Owner selects an approved vessel/vehicle and route to create a booking (`POST /api/bookings`).
6. The system calculates the fee from the selected route automatically.
7. Owner applies a valid coupon for payment (`POST /api/bookings/{id}/pay`).
8. The system validates the coupon (active, not expired, not used, belongs to the owner, sufficient amount).
9. If valid, the booking's payment status becomes `PAID` and the coupon becomes `USED`.
10. Admin approves the booking and assigns an available pilot/service provider (`PATCH /api/bookings/{id}/approve`).
11. Owner tracks the final booking status on the "My bookings" page.

---

## 6. API reference (summary)

All endpoints are prefixed with `/api`. Protected endpoints require
`Authorization: Bearer <token>`. Every response — success or error — is
wrapped in `BaseResponse` (see §8); the tables below describe the
`data` payload each endpoint returns.

### Auth
| Method | Endpoint             | Access | Description                         |
|--------|-----------------------|--------|--------------------------------------|
| POST   | `/auth/register`      | Public | Register a new owner account         |
| POST   | `/auth/login`         | Public | Log in, returns JWT                  |

### Vessels/Vehicles
| Method | Endpoint                     | Access | Description                          |
|--------|-------------------------------|--------|----------------------------------------|
| POST   | `/vessels`                    | Owner  | Add a vessel/vehicle (status: PENDING) |
| GET    | `/vessels/my`                 | Owner  | List my vessels/vehicles               |
| GET    | `/vessels/my/approved`        | Owner  | List my approved vessels/vehicles      |
| GET    | `/vessels`                    | Admin  | List all vessels/vehicles              |
| GET    | `/vessels/pending`            | Admin  | List pending vessels/vehicles          |
| PATCH  | `/vessels/{id}/approve`       | Admin  | Approve a vessel/vehicle               |
| PATCH  | `/vessels/{id}/reject`        | Admin  | Reject a vessel/vehicle (body: `{ "reason": "..." }`) |

### Routes
| Method | Endpoint                     | Access | Description                     |
|--------|-------------------------------|--------|----------------------------------|
| GET    | `/routes/active`              | Any authenticated | List active routes |
| GET    | `/routes`                     | Admin  | List all routes                  |
| POST   | `/routes`                     | Admin  | Create a route                   |
| PUT    | `/routes/{id}`                | Admin  | Update a route                   |
| PATCH  | `/routes/{id}/activate`       | Admin  | Activate a route                 |
| PATCH  | `/routes/{id}/deactivate`     | Admin  | Deactivate a route               |

### Pilots/Service providers
| Method | Endpoint                          | Access | Description                    |
|--------|-------------------------------------|--------|----------------------------------|
| POST   | `/pilots`                          | Admin  | Add a pilot/service provider     |
| GET    | `/pilots`                          | Admin  | List all pilots                  |
| GET    | `/pilots/available`                | Admin  | List available pilots            |
| PATCH  | `/pilots/{id}/availability?available=true\|false` | Admin | Set pilot availability |

### Coupons
| Method | Endpoint          | Access | Description                            |
|--------|--------------------|--------|-------------------------------------------|
| POST   | `/coupons/issue`   | Admin  | Issue a coupon to an owner                |
| GET    | `/coupons`         | Admin  | List all coupons                          |
| GET    | `/coupons/my`      | Owner  | List my coupons                           |

### Bookings
| Method | Endpoint                    | Access | Description                                              |
|--------|-------------------------------|--------|-------------------------------------------------------------|
| POST   | `/bookings`                  | Owner  | Create a booking (vessel + route)                            |
| POST   | `/bookings/{id}/pay`         | Owner  | Apply a coupon as payment                                     |
| GET    | `/bookings/my`               | Owner  | List my bookings                                              |
| GET    | `/bookings`                  | Admin  | List all bookings                                              |
| PATCH  | `/bookings/{id}/approve`     | Admin  | Approve + assign pilot (body: `{ "pilotId": 1 }`)             |
| PATCH  | `/bookings/{id}/reject`      | Admin  | Reject a booking (body: `{ "reason": "..." }`)                |
| PATCH  | `/bookings/{id}/complete`    | Admin  | Mark an assigned booking completed, frees the pilot            |
| GET    | `/bookings/{id}`             | Any authenticated | Get a single booking                          |

### Admin reporting
| Method | Endpoint            | Access | Description                                     |
|--------|-----------------------|--------|----------------------------------------------------|
| GET    | `/admin/summary`      | Admin  | Counts and status breakdowns for dashboard cards    |

### Central access rules (role authorization management)
| Method | Endpoint                      | Access | Description                                        |
|--------|----------------------------------|--------|-----------------------------------------------------|
| POST   | `/access-rules`                  | Admin  | Create a new path+method → allowed-roles rule        |
| GET    | `/access-rules`                  | Admin  | List all rules                                       |
| PUT    | `/access-rules/{id}`             | Admin  | Update a rule                                        |
| PATCH  | `/access-rules/{id}/activate`    | Admin  | Activate a rule                                      |
| PATCH  | `/access-rules/{id}/deactivate`  | Admin  | Deactivate a rule (falls back to "authenticated only")|
| DELETE | `/access-rules/{id}`             | Admin  | Soft-delete a rule                                    |

Body shape for create/update:
```json
{
  "pathPattern": "/api/vessels/*/approve",
  "httpMethod": "PATCH",
  "allowedRoles": "ADMIN",
  "priority": 1,
  "description": "Admin approves a vessel/vehicle"
}
```
`httpMethod` is one of `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `ANY`.
`pathPattern` supports Ant-style wildcards (`*` for one path segment, `**`
for any number). `allowedRoles` is a comma-separated list, e.g. `"ADMIN,OWNER"`.

Note: the "Access" column throughout this reference reflects what's
currently seeded in `access_rules` via `data.sql` — it is data, not code.
Changing who can hit an endpoint is a row update via this API, not a
redeploy. See §9 for how `AccessControlInterceptor` enforces this centrally.

Full interactive documentation with request/response schemas is available via
Swagger UI at `/swagger-ui.html` once the backend is running.

---

## 7. Coupon rules (enforced server-side)

A coupon is validated at payment time and must be:
1. **Active** (not already `USED` or `EXPIRED`)
2. **Not expired** (expiry date in the future — auto-flips to `EXPIRED` on check if past)
3. **Not already used**
4. **Owned by the same owner** making the booking
5. **Sufficient in amount** to cover the selected route's fee

If all checks pass, the coupon's status becomes `USED` and the booking's
payment status becomes `PAID`.

---

## 8. Architecture: base framework, response envelope, and central authorization

This backend follows a small shared "base" framework so every entity,
repository, service, DTO, and response follows the same shape.

### BaseResponse — every API response

Every controller method returns `com.pilotbooking.base.BaseResponse`, never a
raw entity/DTO/list. Shape:

```json
{
  "timestamp": "2026-08-12T10:15:00.000+00:00",
  "status": "OK",
  "statusCode": 200,
  "message": "Successfully fetched data",
  "data": { }
}
```

Built via `BaseResponse.build(HttpStatus.OK).message(Constants.FETCH_SUCCESS).data(payload)`.
All standard message strings live in `base.Constants` (e.g. `SAVE_SUCCESS`,
`APPROVE_SUCCESS`, `FETCH_FAILED`) instead of being hand-typed per endpoint.

### BaseEntity — every entity

Every JPA entity extends `base.BaseEntity`, which supplies:
- `id` (identity-generated)
- `createdBy` / `createdAt`, `updatedBy` / `updatedAt` (audit trail)
- `isDeleted` / `deletedAt` (soft delete — nothing is ever hard-deleted)

`createdAt`/`updatedAt` are populated automatically by JPA auditing
(`@EnableJpaAuditing` in `JpaAuditingConfig`). `createdBy`/`updatedBy` are
stamped by `BaseService` from the current logged-in user's email.

### BaseDto / BaseRepository / BaseService

- **BaseDto**: every response DTO that mirrors an entity (`VesselDto`,
  `RouteDto`, `PilotDto`, `CouponDto`, `BookingDto`, `UserDto`,
  `AccessRuleDto`) extends this for the same `id`/audit shape. Plain
  request payloads (`VesselRequest`, `BookingRequest`, etc.) do **not**
  extend it — only DTOs going back out to the client do.
- **BaseRepository&lt;E&gt;**: every repository extends this instead of
  `JpaRepository` directly, which adds soft-delete-aware finders
  (`findByIdAndIsDeleted`, `findByIsDeleted`, …) for free.
- **BaseService&lt;E, D&gt;**: every entity service (`VesselService`,
  `RouteService`, `PilotService`, `CouponService`, `BookingService`,
  `AccessRuleService`) extends this for common `create`/`update`/
  `findById`/`findAll`/`delete` (soft delete) behaviour, on top of which
  each service adds its own domain-specific methods (approve/reject,
  coupon validation, booking flow, …).

### Centralized exception handling

`base.exception.ServiceExceptionHolder` defines the exception types
(`ResourceNotFoundException`, `BadRequestException`, `ForbiddenException`,
etc.) and `base.exception.ServiceExceptionHandlers` (a single
`@RestControllerAdvice`) converts every thrown exception — validation
errors, service exceptions, bad credentials, or anything unexpected — into
a `BaseResponse` with the right HTTP status. Controllers and services never
build error responses by hand; they just `throw`.

### Dependency injection style

Every Spring-managed class (controllers, services, config, filters) uses
field injection with `@Autowired` rather than constructor injection.

## 9. Central, DB-managed role authorization

Role checks are **not** scattered across controllers as `@PreAuthorize`/
`hasRole(...)`. Instead there is one central point:

1. **`access_rules` table** (entity: `AccessRule`) — each row says
   "requests matching `{httpMethod} + {pathPattern}` require one of
   `{allowedRoles}`" (e.g. `PATCH /api/vessels/*/approve` → `ADMIN`).
   Seeded in `data.sql`; manageable at runtime via `/api/access-rules`
   (itself ADMIN-only, enforced by the same mechanism).
2. **`AccessControlInterceptor`** (a `HandlerInterceptor`, registered in
   `WebMvcConfig`) runs on every `/api/**` request (except `/api/auth/**`)
   *before* the controller method executes. It loads the active rules,
   finds the best match for the current path + method, and checks the
   caller's role (from the JWT-derived `Authentication`) against
   `allowedRoles`. No matching rule → request proceeds (still subject to
   the base "must be authenticated" rule from `SecurityConfig`). No
   matching role → `ForbiddenException` → `403` via
   `ServiceExceptionHandlers`.
3. **`SecurityConfig`** itself only distinguishes "public" (`/api/auth/**`,
   Swagger) vs "must be authenticated" — it no longer encodes which role
   can hit which endpoint. That knowledge lives only in the `access_rules`
   table.

This means granting a new role access to an endpoint, or locking one down
further, is a data change (`POST/PUT /api/access-rules`) — no redeploy, and
no hunting through controllers for scattered `@PreAuthorize` annotations.

## 10. Notes on the JWT secret

The demo `jwt.secret` in `application.properties` is for local development
only. In any real deployment, load it from an environment variable
(`jwt.secret=${JWT_SECRET}`) and never commit it to source control.
