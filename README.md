# StoreHub

StoreHub is an enterprise-backed store discovery and rating platform. It has separate experiences for customers, enterprise administrators, and store owners. Customers discover stores and submit ratings; administrators manage users and stores; owners view ratings for their assigned store.

The application uses the existing Express API and PostgreSQL database. The frontend is React, Vite, and JavaScript.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- Docker Desktop with Docker Compose

## Local setup

### 1. Start PostgreSQL

From the repository root:

```powershell
docker compose up -d postgres
```

Initialize the database schema once:

```powershell
Get-Content .\backend\src\config\schema.sql | docker exec -i store_rating_db psql -U postgres -d store_rating_db
```

The local Compose configuration uses the development database name `store_rating_db`, user `postgres`, and password `postgres123`. Do not reuse these development credentials in a deployed environment.

### 2. Configure and start the backend

Create `backend/.env` from `backend/.env.example` (do not commit it), then set `DB_PASSWORD` to the password configured in `docker-compose.yml` and replace the example JWT secret and admin credentials with private local values.

The seed admin name must be 20–60 characters. The password must be 8–16 characters and contain an uppercase letter and a special character. Replace all example credentials with private local values.

In a terminal:

```powershell
cd .\backend
npm install
npm run seed:admin
npm run dev
```

The local API listens at `http://localhost:5000`; its routes are under `/api`.

### 3. Start the frontend

In a second terminal:

```powershell
cd .\frontend
npm install
npm run dev
```

Open [http://localhost:5173/login](http://localhost:5173/login). The frontend defaults to the deployed API at `https://storeratingapp-j6td.onrender.com/api`. To use a local backend instead, set `VITE_API_BASE_URL=http://localhost:5000/api` in `frontend/.env`.

## Role access

- **Customer:** register at [http://localhost:5173/register](http://localhost:5173/register), then sign in. The discovery page is `/discover`.
- **Administrator:** sign in with the seeded admin credentials. The dashboard is `/admin`.
- **Store owner:** an administrator creates a user with the `Store Owner` role, then creates a store assigned to that user. The owner signs in at `/login` and is directed to `/owner`.

Role-specific routes require a valid login. Frontend route protection improves navigation but is not a substitute for the backend's authorization checks.

## Main frontend routes

| Route | Purpose |
| --- | --- |
| `/login` | Sign in |
| `/register` | Customer registration |
| `/discover` | Customer store discovery and ratings |
| `/profile` | Customer account details available from the login response |
| `/admin` | Admin overview |
| `/admin/users` | User directory, filters, sorting, and pagination |
| `/admin/users/new` | Create an account with an assigned role |
| `/admin/users/:id` | View user details |
| `/admin/stores` | Store directory, filters, sorting, and pagination |
| `/admin/stores/new` | Create a store for an existing owner |
| `/owner` | Owner dashboard and customer ratings |

## Screenshots

### Admin

![StoreHub admin dashboard](docs/screenshots/admin-dashboard.png)

### Owner

![StoreHub owner dashboard](docs/screenshots/owner-dashboard.png)

### Users / Customers

![StoreHub customer store discovery page](docs/screenshots/customer-discovery.png)

## API integration

The frontend uses the existing endpoints:

- Authentication: `POST /auth/register`, `POST /auth/login`
- Admin: `GET /admin/dashboard`, `/admin/users`, `/admin/users/:id`, `/admin/stores`; `POST /admin/users`, `/admin/stores`
- Customer: `GET /user/stores`; `POST` and `PUT /user/stores/:storeId/rate`
- Owner: `GET /owner/dashboard`, `/owner/ratings`

API requests are centralized in `frontend/src/services/api.js`. Authenticated requests attach the JWT; an HTTP 401 clears the local session and returns the user to login.

## Validation

Build the frontend:

```powershell
cd .\frontend
npm run build
```

The backend currently does not define an automated test suite. For local integration checks, run the API and frontend, then exercise login, customer ratings, admin user/store management, and owner ratings with accounts in the local database.

## Current API limitations

- There is no profile endpoint for retrieving a customer's address or updating account details. The profile page can show the name and email returned by login; it explicitly indicates that the address is unavailable.
- There is no password-update endpoint, so password changes are not presented as a working frontend feature.
- Customer registration creates a normal-user account only. Admin and owner accounts must be created through the admin API/UI.

## Production considerations

This repository is configured for local development. Before deployment, configure production database credentials and a strong JWT secret, serve the app over HTTPS, restrict CORS to trusted origins, and review token storage and lifecycle policies. Do not commit environment files or real credentials.
