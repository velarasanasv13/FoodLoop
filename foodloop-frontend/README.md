# FoodLoop — Surplus Food Donation & Distribution Platform (Frontend)

Modern, responsive React + Vite frontend for **FoodLoop**, designed with pure CSS (no Tailwind, no Bootstrap), React Router DOM, React Context API, native Fetch API (no Axios), Lucide React icons, and Recharts analytics.

## Getting Started

```bash
cd foodloop-frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## Backend API Configuration

By default, all services call `http://localhost:8080/api` using native `fetch()`.
Copy `.env.example` to `.env` to customize:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

### Offline Demo Preview Mode

When your Spring Boot server is not running locally, click any role pill (**ADMIN**, **DONOR**, **NGO**, **VOLUNTEER**) under **Offline Demo Preview** on the `/login` page to explore all dashboards, charts, donation creation/editing, NGO requests, and volunteer delivery tracking with sample records. Live Fetch API mode remains the default whenever you sign in with real credentials.

### Authentication & Security Notes

- Production recommended: issue **HttpOnly, Secure, SameSite** session cookies from Spring Boot (every `fetch()` request already includes `credentials: 'include'`).
- Development bearer token fallback: tokens returned as `token` or `accessToken` are kept **in memory** inside `src/services/api.js` (not stored in `localStorage`) to minimize XSS exposure.
- Remember: frontend `ProtectedRoute` guards improve UX only. Always enforce role-based authorization on every endpoint in Spring Security.
- Public registration intentionally omits the `ADMIN` role. Admin accounts must be provisioned securely on the backend.

## Expected REST Endpoints

| Group | Method & Path |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/forgot-password` |
| Donations | `POST /donations`, `GET /donations`, `GET /donations/{id}`, `PUT /donations/{id}`, `DELETE /donations/{id}`, `GET /donations/my-donations` |
| Requests | `POST /requests`, `GET /requests/my-requests`, `GET /donations/{id}/requests`, `PUT /requests/{id}/approve`, `PUT /requests/{id}/reject`, `PUT /requests/{id}/cancel` |
| Deliveries | `GET /deliveries/my-deliveries`, `GET /deliveries/available`, `GET /deliveries/{id}`, `PUT /deliveries/{id}/status` |
| Admin | `GET /admin/dashboard`, `GET /admin/users`, `GET /admin/requests`, `GET /admin/deliveries`, `GET /admin/reports`, `PUT /admin/ngos/{id}/verify` |
| Notifications | `GET /notifications`, `PUT /notifications/{id}/read` |
