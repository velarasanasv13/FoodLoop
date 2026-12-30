# FoodLoop — Surplus Food Donation & Distribution Platform

FoodLoop is a full-stack surplus food donation and distribution platform that connects **restaurants, hotels, supermarkets, and individuals** with **verified NGOs** and **local volunteers** to reduce avoidable food waste and deliver safe meals to communities in need.

This repository hosts both the **React + Vite frontend** and the **Java 17 + Spring Boot 3.3 backend** as independent, Dockerized projects wired together through Docker Compose and reverse proxying.

---

## Table of Contents

- [Screenshots](#screenshots)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Repository Structure](#repository-structure)
- [Tech Stack](#tech-stack)
- [User Roles & Workflows](#user-roles--workflows)
- [Database Design](#database-design)
- [REST API Reference](#rest-api-reference)
- [Security & Concurrency Controls](#security--concurrency-controls)
- [Getting Started](#getting-started)
  - [Option 1: Run Full Stack with Docker Compose](#option-1-run-full-stack-with-docker-compose)
  - [Option 2: Run Backend & Frontend Separately](#option-2-run-backend--frontend-separately)
  - [Option 3: Instant Local Demo Mode (No Postgres Setup)](#option-3-instant-local-demo-mode-no-postgres-setup)
- [Environment Variables](#environment-variables)
- [Demo Accounts (Demo Profile Only)](#demo-accounts-demo-profile-only)
- [Testing & Verification](#testing--verification)
- [Production Deployment Checklist](#production-deployment-checklist)
- [Troubleshooting](#troubleshooting)

---

## Screenshots

### Home & Landing Experience

![FoodLoop Home Hero](docs/screenshots/01-home.png)

![FoodLoop Hero Carousel Showcase](docs/screenshots/01b-home-showcase.png)

### Public Pages

| How It Works | About Us |
| :---: | :---: |
| ![How It Works](docs/screenshots/02-how-it-works.png) | ![About Us](docs/screenshots/03-about.png) |

### Authentication

| Sign In (Static Left Panel) | Role-Aware Registration |
| :---: | :---: |
| ![Login Page](docs/screenshots/04-login.png) | ![Register Page](docs/screenshots/05-register.png) |

### Admin Console

![Admin Dashboard](docs/screenshots/06-admin-dashboard.png)

| NGO Verification Queue | Reports & Analytics |
| :---: | :---: |
| ![Admin NGO Verification](docs/screenshots/07-admin-ngo-verification.png) | ![Admin Reports and Analytics](docs/screenshots/08-admin-reports.png) |

### Donor Workspace

![Donor Dashboard](docs/screenshots/09-donor-dashboard.png)

| My Donations | Create Food Donation |
| :---: | :---: |
| ![Donor My Donations](docs/screenshots/10-donor-my-donations.png) | ![Donor Create Donation](docs/screenshots/11-donor-create-donation.png) |

### NGO Distribution Hub

| Browse Surplus Donations | My Food Requests |
| :---: | :---: |
| ![NGO Browse Donations](docs/screenshots/12-ngo-browse-donations.png) | ![NGO Requests](docs/screenshots/13-ngo-requests.png) |

### Volunteer Delivery Hub

| Volunteer Dashboard | Available Delivery Tasks |
| :---: | :---: |
| ![Volunteer Dashboard](docs/screenshots/14-volunteer-dashboard.png) | ![Volunteer Available Tasks](docs/screenshots/15-volunteer-tasks.png) |

---

## Key Features

- **Role-Based Platform (4 Roles):** Dedicated dashboards, navigation, and protected routes for `ADMIN`, `DONOR`, `NGO`, and `VOLUNTEER`.
- **Surplus Food Lifecycle:** Create, edit, search, filter, sort, paginate, and delete donations with image uploads, preparation timestamps, safe-use deadlines, and special handling instructions.
- **Verified NGO Requests:** Only admin-verified NGOs can request donations. Donors can approve or reject requests with real-time quantity updates.
- **Race-Condition Safe Allocation:** Database row-level pessimistic locking (`PESSIMISTIC_WRITE`) ensures concurrent requests or approvals can never over-allocate food beyond `remainingQuantity`.
- **Volunteer Delivery Tracking:** Enforced delivery state machine (`ASSIGNED → ACCEPTED → PICKED_UP → IN_TRANSIT → DELIVERED / FAILED`) with pickup/drop-off details and NGO receipt confirmation.
- **In-App Notifications & Audit Trail:** Automatic notifications for requests, approvals, rejections, assignments, status updates, receipt confirmations, and NGO verifications, plus persistent `AuditLog` entries.
- **Analytics & Reporting:** Interactive Recharts visualizations (Area, Bar, Line, and Pie charts) powered by real database aggregations in `AdminService`.
- **Responsive Modern UI:** Royal Sapphire & Cloud-Ice theme built with pure CSS, floating sliding-pill navbar, 2-second seamless hero carousel, static-left/scrollable-right auth layout, and mobile drawer navigation.
- **Containerized End-to-End:** Multi-stage Dockerfiles for both frontend (Node 20 → Nginx 1.27) and backend (Maven/JDK 17 → non-root JRE 17) with PostgreSQL 16 healthchecks.

---

## System Architecture

```mermaid
flowchart LR
    Browser["Browser / Mobile Client"] -->|HTTP :3000 or :5173| Proxy["Nginx (Docker) / Vite Proxy (Dev)"]
    Proxy -->|Static SPA| Frontend["foodloop-frontend (React 18 + Vite)"]
    Proxy -->|/api & /uploads| Backend["foodloop-backend (Spring Boot 3.3)"]
    Backend -->|Spring Data JPA| DB[("PostgreSQL 16 (or H2 in demo/test)")]
    Backend -->|Magic-Byte Validated Images| Uploads[("Uploads Volume /app/uploads")]
```

Using a same-origin reverse proxy (`/api` and `/uploads`) in both **Vite dev** and **Nginx Docker** allows `HttpOnly` `SameSite=Lax` JWT session cookies to work cleanly without fragile cross-site cookie issues.

---

## Repository Structure

```text
FoodLoop/
├── docs/
│   └── screenshots/                # Application UI screenshots displayed in README
├── docker-compose.yml              # Full-stack Compose: PostgreSQL + Backend + Frontend
├── .gitignore                      # Excludes .env, node_modules, dist, target, uploads, *.zip
├── README.md                       # Detailed project documentation
│
├── foodloop-frontend/              # React + Vite SPA
│   ├── Dockerfile                  # Multi-stage Node 20 build -> Nginx 1.27 runtime
│   ├── nginx.conf                  # SPA routing fallback + /api & /uploads proxy
│   ├── .dockerignore
│   ├── .env.example
│   ├── vite.config.js              # Dev proxy forwarding /api and /uploads to backend
│   ├── package.json
│   ├── index.html
│   └── src/
│       ├── assets/                 # Bundled editorial food & community imagery
│       ├── components/             # Navbar, Footer, Sidebar, DashboardLayout, DonationCard,
│       │                           # DonationForm, AiHeroStage (carousel), StatusBadge,
│       │                           # NotificationBell, ConfirmDialog, Pagination, etc.
│       ├── context/                # AuthContext, ToastContext
│       ├── pages/
│       │   ├── public/             # Home, About, HowItWorks, Contact
│       │   ├── auth/               # Login, Register (role-aware), ForgotPassword
│       │   ├── admin/              # Dashboard, Users, NGO Verification, Donations,
│       │   │                       # Requests, Volunteers, Deliveries, Reports
│       │   ├── donor/              # Dashboard, Create, MyDonations, Details, Edit
│       │   ├── ngo/                # Dashboard, BrowseDonations, Requests
│       │   └── volunteer/          # Dashboard, AvailableTasks, MyDeliveries, DeliveryDetails
│       ├── services/               # Native Fetch API client & domain services
│       ├── styles/                 # Pure CSS: global, navbar, auth, dashboard, donation
│       ├── utils/                  # Formatters & category helpers
│       ├── App.jsx
│       └── main.jsx
│
└── foodloop-backend/               # Java 17 + Spring Boot 3.3 REST API
    ├── Dockerfile                  # Multi-stage Maven build -> non-root Alpine JRE 17
    ├── docker-compose.yml          # Standalone Backend + PostgreSQL 16 Compose
    ├── .dockerignore
    ├── .env.example
    ├── pom.xml
    └── src/
        ├── main/
        │   ├── java/com/foodloop/
        │   │   ├── config/         # SecurityConfig, CorsConfig, WebMvcUploadConfig,
        │   │   │                   # AdminSeeder, DemoDataSeeder (@Profile("demo"))
        │   │   ├── controller/     # Auth, Public, Donation, DonationRequest, Ngo,
        │   │   │                   # Volunteer, Delivery, Admin, Notification
        │   │   ├── dto/
        │   │   │   ├── request/    # Validated request payloads (+ @JsonAlias support)
        │   │   │   └── response/   # Consistent response DTOs
        │   │   ├── entity/         # 10 JPA entities
        │   │   ├── enums/          # Role, AccountStatus, FoodCategory, DonationStatus,
        │   │   │                   # RequestStatus, DeliveryStatus, VerificationStatus, NotificationType
        │   │   ├── exception/      # GlobalExceptionHandler & custom exceptions
        │   │   ├── repository/     # Spring Data JPA repositories (incl. pessimistic locking)
        │   │   ├── security/       # JwtService, JwtAuthenticationFilter, CustomUserDetails*
        │   │   ├── service/        # Business logic & transactional workflows
        │   │   └── util/           # EntityMapper, FileStorageUtil (magic-byte checks)
        │   └── resources/
        │       ├── application.properties       # Default / Docker PostgreSQL config
        │       └── application-demo.properties  # Optional local demo profile (H2)
        └── test/                   # JUnit 5, Mockito, Spring Boot Test & MockMvc tests
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | HTML5, Pure CSS3 (no Tailwind/Bootstrap), JavaScript ES6+, React 18, Vite 6, React Router DOM 6, React Context API, Native Fetch API (no Axios), Lucide React, Recharts |
| **Backend** | Java 17, Spring Boot 3.3.6, Spring Web, Spring Security 6, Spring Data JPA, Hibernate 6, JJWT 0.12.6, BCrypt, Jakarta Bean Validation, Spring Boot Actuator, Maven |
| **Database** | PostgreSQL 16 (production & Docker), H2 in PostgreSQL compatibility mode (tests & optional `demo` profile) |
| **Containers** | Docker multi-stage builds, Docker Compose, Nginx 1.27 Alpine, Eclipse Temurin 17 JRE Alpine |

---

## User Roles & Workflows

| Role | Self-Registration? | Capabilities |
| --- | --- | --- |
| **`ADMIN`** | No *(provisioned securely via env seed or DB)* | View platform KPIs & analytics, manage user status, verify/reject NGOs, inspect all donations, requests, volunteers, deliveries, and reports |
| **`DONOR`** | Yes | Publish surplus food (with photo upload & safe-use deadline), edit/delete own listings, review and approve/reject incoming NGO requests |
| **`NGO`** | Yes *(starts `PENDING_VERIFICATION`)* | Browse/search/filter available donations, submit quantity-specific food requests (once verified), cancel eligible requests, confirm delivery receipt |
| **`VOLUNTEER`** | Yes | Browse open pickup tasks, claim assignments, update delivery status step-by-step, view completed delivery history |

### Donation Categories
`COOKED_FOOD` · `VEGETABLES` · `FRUITS` · `BAKERY_ITEMS` · `PACKAGED_FOOD` · `OTHERS`

### Request & Delivery Lifecycles
- **Donation Request:** `REQUESTED` → `APPROVED` (auto-creates an open `Delivery`) | `REJECTED` | `CANCELLED` → `ASSIGNED` → `DELIVERED`
- **Delivery State Machine:** `ASSIGNED` → `ACCEPTED` → `PICKED_UP` → `IN_TRANSIT` → `DELIVERED` (or `FAILED` from active states; invalid transitions return `409 Conflict`)

---

## Database Design

```mermaid
erDiagram
    USERS ||--o| DONOR_PROFILES : has
    USERS ||--o| NGO_PROFILES : has
    USERS ||--o| VOLUNTEER_PROFILES : has
    USERS ||--o{ DONATIONS : creates
    USERS ||--o{ DONATION_REQUESTS : requests
    USERS ||--o{ DELIVERIES : delivers
    USERS ||--o{ NOTIFICATIONS : receives
    NGO_PROFILES ||--o{ NGO_VERIFICATIONS : reviewed_in
    DONATIONS ||--o{ DONATION_REQUESTS : receives
    DONATION_REQUESTS ||--|| DELIVERIES : spawns
```

| Entity / Table | Purpose |
| --- | --- |
| `users` | Core account credentials (BCrypt hash), role, account status, timestamps |
| `donor_profiles` | Optional organization name, pickup address, contact information |
| `ngo_profiles` | Organization name, unique registration number, address, contact person, verification status |
| `volunteer_profiles` | Address, availability window, preferred service area, active flag |
| `donations` | Food details, `quantity`, `remainingQuantity`, `@Version`, safe-use deadline, pickup info, image URL |
| `donation_requests` | NGO request quantity, message, rejection reason, request status |
| `deliveries` | Assigned volunteer, pickup/drop-off addresses, status timestamps, NGO receipt confirmation |
| `notifications` | User-scoped alerts with read/unread tracking |
| `ngo_verifications` | Admin verification review history and remarks |
| `audit_logs` | Timestamped record of key security and workflow events |

---

## REST API Reference

Base URL: `/api` (Docker Compose frontend proxy at `http://localhost:3000/api`, direct backend at `http://localhost:8080/api`).

### Authentication & Public
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/public/health` | Public | Lightweight service health check |
| `POST` | `/api/auth/register` | Public | Register `DONOR`, `NGO`, or `VOLUNTEER` (`ADMIN` returns `403`) |
| `POST` | `/api/auth/login` | Public | Authenticate and issue signed JWT (`HttpOnly` cookie + token) |
| `POST` | `/api/auth/logout` | Public | Clear session cookie |
| `GET` | `/api/auth/me` | Authenticated | Return current user profile |
| `POST` | `/api/auth/forgot-password` | Public | Queue password reset instructions |

### Donations
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/donations` | `DONOR` | Create donation (`application/json` or `multipart/form-data` with image) |
| `GET` | `/api/donations` | Authenticated | Search, filter (`category`, `status`, `city`, `search`, `onlySafe`), paginate & sort |
| `GET` | `/api/donations/my-donations` | `DONOR` | List donations created by the current donor |
| `GET` | `/api/donations/{id}` | Authenticated | Fetch single donation details |
| `GET` | `/api/donations/{id}/requests` | `DONOR`, `ADMIN` | List incoming requests for a donation (owner/admin checked) |
| `PUT` | `/api/donations/{id}` | `DONOR`, `ADMIN` | Update donation (JSON or multipart; owner/admin checked) |
| `DELETE` | `/api/donations/{id}` | `DONOR`, `ADMIN` | Delete donation (blocked if active approved/assigned deliveries exist) |

### Requests
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/requests` | Verified `NGO` | Request food (pessimistically locked check against `remainingQuantity`) |
| `GET` | `/api/requests/my-requests` | Authenticated | Scoped list for NGO, Donor, or Admin |
| `GET` | `/api/requests/donation/{donationId}` | `DONOR`, `ADMIN` | Requests for a specific donation |
| `PUT` | `/api/requests/{id}/approve` | `DONOR`, `ADMIN` | Atomically deduct quantity and create open `Delivery` task |
| `PUT` | `/api/requests/{id}/reject` | `DONOR`, `ADMIN` | Decline request with optional reason |
| `PUT` | `/api/requests/{id}/cancel` | `NGO`, `ADMIN` | Cancel request (restores quantity if previously approved) |

### NGO, Volunteer & Deliveries
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` / `PUT` | `/api/ngos/profile` | `NGO` | View or update NGO profile |
| `GET` | `/api/volunteers/profile` | `VOLUNTEER` | View volunteer profile |
| `GET` | `/api/volunteers/tasks` | `VOLUNTEER` | List unassigned delivery tasks |
| `GET` | `/api/deliveries/available` | `VOLUNTEER`, `ADMIN` | List open delivery tasks |
| `GET` | `/api/deliveries/my-deliveries` | Authenticated | List deliveries for current volunteer (or all for admin) |
| `GET` | `/api/deliveries/{id}` | Owner / Party / Admin | Fetch delivery route & contact details |
| `POST` | `/api/deliveries/{id}/accept` | `VOLUNTEER` | Claim an open task |
| `PUT` | `/api/deliveries/{id}/status` | `VOLUNTEER`, `ADMIN` | Advance delivery status (transition-validated) |
| `POST` | `/api/deliveries/{id}/confirm-receipt` | `NGO`, `ADMIN` | Confirm food receipt after `DELIVERED` |

### Admin & Notifications
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/dashboard` | `ADMIN` | KPIs, recent audit activity, monthly & category analytics |
| `GET` | `/api/admin/users` | `ADMIN` | List/filter users (`?role=`) |
| `PUT` | `/api/admin/users/{id}/status` | `ADMIN` | Update account status |
| `GET` | `/api/admin/ngos/pending-verifications` | `ADMIN` | Pending NGO review queue |
| `PUT` | `/api/admin/ngos/{id}/verify` | `ADMIN` | Approve or reject NGO registration |
| `GET` | `/api/admin/requests` | `ADMIN` | View all donation requests |
| `GET` | `/api/admin/deliveries` | `ADMIN` | View all deliveries |
| `GET` | `/api/admin/reports` | `ADMIN` | Impact summary, monthly trends, category breakdown |
| `GET` | `/api/notifications` | Authenticated | List current user notifications |
| `PUT` | `/api/notifications/{id}/read` | Authenticated | Mark notification as read |

---

## Security & Concurrency Controls

- **Password Hashing:** `BCryptPasswordEncoder` only; plain-text passwords are never stored or logged.
- **No Public Admin Signup:** Attempting to register with `"role": "ADMIN"` returns `403 Forbidden`.
- **JWT & Session Cookies:** Signed HS256 JWT containing `userId`, `email`, `role`, and expiration. Sent as an **`HttpOnly`, `SameSite=Lax`** cookie (`foodloop_session`) and also accepted via `Authorization: Bearer <token>` for API tools. On the frontend, bearer tokens are held **in memory** (never persisted to `localStorage`).
- **Ownership Enforcement:** Donors cannot alter another donor's donations or approve their requests; volunteers cannot update deliveries assigned to other volunteers; NGOs cannot cancel other NGOs' requests.
- **Safe Image Upload Validation:** `FileStorageUtil` inspects **authentic magic bytes** (JPEG, PNG, WebP) instead of trusting file extensions or MIME headers, enforces a 5 MB limit, and stores files under randomized UUID filenames.
- **CORS Allowlist:** Explicit origin allowlist configured via `CORS_ALLOWED_ORIGINS` with `allowCredentials(true)` (never `*`).
- **Concurrency Safety:** `DonationRepository.findByIdForUpdate` acquires a `PESSIMISTIC_WRITE` row lock inside `@Transactional` methods when creating or approving requests, plus `@Version` optimistic locking on `Donation`.
- **Structured Error Handling:** `@RestControllerAdvice` (`GlobalExceptionHandler`) returns consistent JSON (`timestamp`, `status`, `error`, `message`, `path`, `validationErrors`) without leaking stack traces.

---

## Getting Started

### Option 1: Run Full Stack with Docker Compose

Requires **Docker Desktop** (or Docker Engine + Compose v2).

```bash
git clone https://github.com/velarasanasv13/FoodLoop.git
cd FoodLoop
docker compose up --build -d
```

- **Frontend App:** http://localhost:3000 *(proxies `/api` and `/uploads` to backend)*
- **Backend API:** http://localhost:8080/api
- **Health Check:** http://localhost:8080/actuator/health
- **PostgreSQL 16:** `localhost:5432` (volume: `foodloop_pgdata`)

Stop containers:
```bash
docker compose down
```

### Option 2: Run Backend & Frontend Separately

#### 1. Backend (`foodloop-backend/`)
Requires **Java 17**, **Maven 3.9+**, and **PostgreSQL**.

```bash
cd foodloop-backend
cp .env.example .env
# Edit .env with your DB_URL, DB_USERNAME, DB_PASSWORD, and JWT_SECRET
mvn clean package
java -jar target/foodloop-backend-1.0.0.jar
```

#### 2. Frontend (`foodloop-frontend/`)
Requires **Node.js 18+** (tested with Node 24).

```bash
cd foodloop-frontend
cp .env.example .env
# Ensure .env contains:
#   VITE_API_BASE_URL=/api
#   VITE_BACKEND_URL=http://127.0.0.1:8080
npm install
npm run dev
```

Open http://localhost:5173.

### Option 3: Instant Local Demo Mode (No Postgres Setup)

Start the backend with the built-in `demo` profile (H2 in PostgreSQL compatibility mode with realistic starter users, donations, requests, deliveries, notifications, and audit logs):

```bash
cd foodloop-backend
mvn spring-boot:run -Dspring-boot.run.profiles=demo
```

Then start `foodloop-frontend` with `npm run dev` and sign in at http://localhost:5173/login using the accounts below.

---

## Environment Variables

### Backend (`foodloop-backend/.env.example`)
| Variable | Default / Example | Description |
| --- | --- | --- |
| `SERVER_PORT` | `8080` | HTTP server port |
| `DB_URL` | `jdbc:postgresql://localhost:5432/foodloop` | PostgreSQL JDBC URL |
| `DB_USERNAME` | `foodloop` | Database username |
| `DB_PASSWORD` | *(required in prod)* | Database password |
| `DDL_AUTO` | `update` | Set to `validate` in production with migrations |
| `JWT_SECRET` | *(required in prod)* | Base64 random secret (≥ 256 bits) |
| `JWT_EXPIRATION_MS` | `86400000` | Token TTL in ms (24 hours) |
| `JWT_COOKIE_NAME` | `foodloop_session` | `HttpOnly` cookie name |
| `JWT_COOKIE_SECURE` | `false` | Set to `true` behind HTTPS |
| `JWT_COOKIE_SAME_SITE` | `Lax` | `Lax` or `None` (requires `Secure=true`) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated explicit origins |
| `UPLOAD_DIR` | `./uploads` | Upload directory (`/app/uploads` in Docker) |
| `ADMIN_SEED_ENABLED` | `false` | Enable one-time admin account seeding on startup |
| `ADMIN_SEED_EMAIL` | `admin@foodloop.org` | Seeded admin email |
| `ADMIN_SEED_PASSWORD` | *(required if enabled)* | Seeded admin password |

### Frontend (`foodloop-frontend/.env.example`)
| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | API prefix used by `fetch()` |
| `VITE_BACKEND_URL` | `http://127.0.0.1:8080` | Target backend for the Vite dev proxy |

---

## Demo Accounts (Demo Profile Only)

Only seeded when running with `--spring.profiles.active=demo`. Password for all accounts: **`FoodLoop@2026`**

| Role | Email | Status / Notes |
| --- | --- | --- |
| **ADMIN** | `admin@foodloop.org` | Full console, users, NGO verification, live charts |
| **DONOR** | `donor@foodloop.org` | GreenLeaf Bistro & Kitchen (4 starter donations) |
| **NGO** | `ngo@foodloop.org` | HopePlate Community Foundation (`APPROVED` — can request food) |
| **NGO** | `harvest@sevacare.org` | SevaCare Meal Trust (`PENDING` — visible in admin verification queue) |
| **VOLUNTEER** | `volunteer@foodloop.org` | Ananya Iyer (open task + active/completed deliveries) |

---

## Testing & Verification

Run the backend test suite (JUnit 5, Mockito, Spring Boot Test, MockMvc):

```bash
cd foodloop-backend
mvn test
```

Covered test suites:
- `AuthAndSecurityIntegrationTest` — registration, login, `HttpOnly` cookie issuance, `ADMIN` self-registration block (`403`), `401` on unauthenticated endpoints, role-based `403` on `/api/admin/**`
- `DonationRequestServiceTest` — unverified NGO rejection, atomic approval decrement with `findByIdForUpdate`, over-allocation prevention
- `DeliveryStatusTest` — valid and invalid delivery state transitions
- `JwtServiceTest` — token claims (`userId`, `email`, `role`), invalid and expired token rejection

Build and verify the frontend production bundle:

```bash
cd foodloop-frontend
npm run build
```

---

## Production Deployment Checklist

- Replace `JWT_SECRET` with a fresh 48+ byte secret (`openssl rand -base64 48`).
- Use strong unique `POSTGRES_PASSWORD` and `ADMIN_SEED_PASSWORD` values, then disable `ADMIN_SEED_ENABLED=false` after initial bootstrap.
- Serve over HTTPS and set `JWT_COOKIE_SECURE=true`.
- Switch `DDL_AUTO=validate` and manage schema changes with Flyway or Liquibase migrations.
- Restrict `CORS_ALLOWED_ORIGINS` strictly to your deployed frontend origin(s).
- Deploy PostgreSQL + Backend + Frontend on a container host (e.g., Render, Railway, Fly.io, AWS ECS, or a VPS running `docker compose up --build -d`). GitHub Pages alone only serves static frontend files.

---

## Troubleshooting

- **Port `8080` already in use:** Run the backend on another port (`--server.port=8081`) and update `VITE_BACKEND_URL=http://127.0.0.1:8081` in `foodloop-frontend/.env`.
- **`npm install` fails on Windows with `esbuild` `ERR_INVALID_ARG_TYPE`:** Run `npm install --ignore-scripts`; `vite` and `vite build` work directly afterwards.
- **Database connection refused:** Verify PostgreSQL 16+ is running, the `foodloop` database exists, and `DB_URL` / `DB_USERNAME` / `DB_PASSWORD` match.

---

## License

This project is provided for educational and portfolio use. Feel free to adapt and extend it for community food-rescue initiatives.
