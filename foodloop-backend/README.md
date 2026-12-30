# FoodLoop Backend — Spring Boot 3.x REST API (Dockerized)

Production-oriented Java 17 + Spring Boot 3.3 + Spring Security 6 + JWT + PostgreSQL REST API designed to connect directly with the **FoodLoop React.js (Vite)** frontend.

---

## Quick Start with Docker Compose (Recommended)

```bash
cd foodloop-backend
cp .env.example .env
# Edit .env with strong DB_PASSWORD, JWT_SECRET, and ADMIN_SEED_PASSWORD
docker compose up --build -d
```

- **Backend API:** `http://localhost:8080/api`
- **Health Check:** `http://localhost:8080/actuator/health` and `http://localhost:8080/api/public/health`
- **PostgreSQL:** `localhost:5432` (`foodloop` database, persisted in volume `foodloop_pgdata`)
- **Uploaded Images Volume:** persisted in `foodloop_uploads`

To stop:
```bash
docker compose down
```

### Default Seeded Admin (Development Compose Only)
When `ADMIN_SEED_ENABLED=true` in `docker-compose.yml`:
- Email: `admin@foodloop.org`
- Password: value of `ADMIN_SEED_PASSWORD` (default dev compose value: `Admin@FoodLoop2026` — **change immediately in production!**)

---

## Running Locally Without Docker (Java 17 + Maven + PostgreSQL)

```bash
cd foodloop-backend
# Export env vars (DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET)
mvn test
mvn spring-boot:run
```

---

## Architecture & Database Relationships

- `users` (`1:1`) → `donor_profiles` | `ngo_profiles` | `volunteer_profiles`
- `users (donor)` (`1:N`) → `donations` (tracks `quantity`, `remainingQuantity`, `@Version`, safe-use deadlines)
- `donations` (`1:N`) → `donation_requests` ← (`N:1`) `users (ngo)`
- `donation_requests` (`1:1`) → `deliveries` ← (`N:1`) `users (volunteer)`
- `ngo_profiles` (`1:N`) → `ngo_verifications` (reviewed by Admin)
- `users` (`1:N`) → `notifications`
- `audit_logs` records security-relevant actions (registration, donations, requests, approvals, NGO verification, delivery status updates).

### Concurrency Safety
`DonationRequestService.createRequest` and `approveRequest` use `@Transactional` with `LockModeType.PESSIMISTIC_WRITE` (`DonationRepository.findByIdForUpdate`) so simultaneous NGO requests or donor approvals cannot over-allocate food beyond `remainingQuantity`.

### Security Highlights
- `BCryptPasswordEncoder` password hashing; plain-text passwords are never stored.
- Public `ADMIN` self-registration is explicitly forbidden (`403 Forbidden`).
- Signed HS256 JWT stored in an **HttpOnly, SameSite=Lax** cookie (`foodloop_session`) **and** supported via `Authorization: Bearer <token>` for Postman/API tools.
- *Development limitation note:* if a client caches bearer tokens instead of relying on the HttpOnly cookie, logout only clears the client-side token until expiration; in production use HttpOnly cookies over HTTPS (`JWT_COOKIE_SECURE=true`) and short token TTLs / refresh rotation.
- Image uploads (`FileStorageUtil`) validate **authentic magic bytes** (JPEG, PNG, WebP) instead of trusting extensions or MIME headers, save under randomized UUID names, and enforce a 5 MB cap.
- Explicit CORS allowlist (`http://localhost:5173`, `http://127.0.0.1:5173`) with `allowCredentials(true)` — never `*`.

---

## Key Endpoints (Frontend-Compatible)

| Module | Method & Path | Access |
| --- | --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/forgot-password` | Public (`me` requires auth) |
| Public | `GET /api/public/health` | Public |
| Donations | `POST /api/donations` (JSON or multipart), `GET /api/donations`, `GET /api/donations/{id}`, `GET /api/donations/my-donations`, `PUT /api/donations/{id}`, `DELETE /api/donations/{id}`, `GET /api/donations/{id}/requests` | Authenticated (ownership checked) |
| Requests | `POST /api/requests`, `GET /api/requests/my-requests`, `GET /api/requests/donation/{id}`, `PUT /api/requests/{id}/approve`, `PUT /api/requests/{id}/reject`, `PUT /api/requests/{id}/cancel` | Verified NGO / Donor / Admin |
| NGO | `GET /api/ngos/profile`, `PUT /api/ngos/profile` | NGO |
| Volunteer | `GET /api/volunteers/profile`, `GET /api/volunteers/tasks` | Volunteer |
| Deliveries | `GET /api/deliveries/available`, `GET /api/deliveries/my-deliveries`, `GET /api/deliveries/{id}`, `POST /api/deliveries/{id}/accept`, `PUT /api/deliveries/{id}/status`, `POST /api/deliveries/{id}/confirm-receipt` | Volunteer / NGO / Admin |
| Admin | `GET /api/admin/dashboard`, `GET /api/admin/users`, `PUT /api/admin/users/{id}/status`, `GET /api/admin/ngos/pending-verifications`, `PUT /api/admin/ngos/{id}/verify`, `GET /api/admin/requests`, `GET /api/admin/deliveries`, `GET /api/admin/reports` | Admin |
| Notifications | `GET /api/notifications`, `PUT /api/notifications/{id}/read` | Authenticated |

---

## Sample Postman Requests

### 1. Register Donor (`POST /api/auth/register`)
```json
{
  "fullName": "Priya Nair",
  "email": "donor@foodloop.org",
  "phone": "+919820122410",
  "password": "Password@123",
  "role": "DONOR",
  "organizationName": "GreenLeaf Bistro",
  "address": "42 MG Road, Bengaluru",
  "contactInfo": "Chef Priya · +919820122410"
}
```
Expected: `201 Created` returning `{ "token": "...", "tokenType": "Bearer", "user": { ... } }` and setting `Set-Cookie: foodloop_session=...; HttpOnly`.

### 2. Create Donation (`POST /api/donations`)
```json
{
  "foodName": "Lentil Curry & Rice Trays",
  "category": "COOKED_FOOD",
  "description": "Freshly prepared vegetarian buffet surplus in sealed trays",
  "quantity": 40,
  "unit": "meals",
  "preparationDateTime": "2026-12-30T14:00:00",
  "safeUseDeadline": "2026-12-31T22:00:00",
  "pickupLocation": "42 MG Road, Indiranagar",
  "city": "Bengaluru",
  "contactInfo": "Chef Priya · +919820122410",
  "specialInstructions": "Bring insulated thermal boxes"
}
```
Expected: `201 Created` with `status: "AVAILABLE"` and `availableQuantity: 40`.

### 3. Request Food (`POST /api/requests` as verified NGO)
```json
{
  "donationId": 1,
  "requestedQuantity": 15,
  "message": "Dinner service at Shanthala shelter at 7:30 PM"
}
```
Expected: `201 Created` with `status: "REQUESTED"`.

### 4. Approve Request (`PUT /api/requests/1/approve` as owning Donor)
Expected: `200 OK`, decrements `remainingQuantity` to `25`, creates an open `Delivery` with status `ASSIGNED`, and notifies the NGO.
