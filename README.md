# FoodLoop — Surplus Food Donation & Distribution Platform

FoodLoop connects restaurants, hotels, supermarkets, and individuals with verified NGOs and local volunteers to reduce food waste and feed communities.

This repository contains two separate projects side by side:

| Folder | Stack | Purpose |
| --- | --- | --- |
| [`foodloop-frontend/`](./foodloop-frontend) | React 18, Vite, React Router, Context API, Fetch API, Recharts, Pure CSS, Nginx (Docker) | Responsive web app for Public, Donor, NGO, Volunteer, and Admin roles |
| [`foodloop-backend/`](./foodloop-backend) | Java 17, Spring Boot 3.3, Spring Security 6, JWT, BCrypt, Spring Data JPA, PostgreSQL 16 (Docker) | Secure REST API with role-based access, concurrency-safe requests, image validation, and audit logging |

---

## Run Full Stack with Docker Compose

From the repository root:

```bash
docker compose up --build -d
```

- **Frontend (Nginx):** `http://localhost:3000` (proxies `/api` and `/uploads` to the backend container)
- **Backend API:** `http://localhost:8080/api`
- **Health Check:** `http://localhost:8080/actuator/health`
- **PostgreSQL 16:** `localhost:5432`

> **Production Security Note:** Before deploying publicly, set strong values for `POSTGRES_PASSWORD`, `JWT_SECRET`, `ADMIN_SEED_PASSWORD`, and set `JWT_COOKIE_SECURE=true` behind HTTPS.

---

## Run Separately (Local Development)

### Backend (`foodloop-backend/`)
```bash
cd foodloop-backend
cp .env.example .env
# Edit .env with your PostgreSQL credentials & JWT_SECRET
mvn test
mvn spring-boot:run
```
Or run with the built-in local demo profile (H2 in PostgreSQL compatibility mode):
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=demo
```

### Frontend (`foodloop-frontend/`)
```bash
cd foodloop-frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`.
