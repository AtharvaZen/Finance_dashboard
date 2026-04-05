# Finance Dashboard — Backend API

A clean, modular REST API backend for a Finance Dashboard system built with Node.js, Express, TypeScript, MongoDB, and JWT authentication.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + bcryptjs
- **Validation**: Zod
- **Dev tooling**: ts-node-dev, ESLint, Prettier

---

## Setup

### 1. Clone & install dependencies

```bash
git clone <repo-url>
cd finance-dashboard
npm install
```



### 2. Run in development

```bash
npm run dev


### 3. Build for production

```bash
npm run build
npm start
```

---

## Project Structure

```
src/
├── modules/
│   ├── auth/           # register, login
│   ├── user/           # user management
│   ├── finance/        # financial records
│   └── dashboard/      # aggregated summary
├── middleware/
│   ├── auth.middleware.ts     # JWT verification
│   ├── role.middleware.ts     # RBAC guard
│   └── error.middleware.ts    # global error handler
├── config/
│   └── db.ts           # MongoDB connection
├── utils/
│   ├── appError.ts     # custom error class
│   ├── response.ts     # response helpers
│   └── seed.ts         # seed script
├── app.ts              # Express app setup
└── server.ts           # entry point
```

Each module contains: `model`, `schema`, `service`, `controller`, `route`.

---

## Roles

| Role     | Permissions                                              |
|----------|----------------------------------------------------------|
| VIEWER   | Read records, view dashboard                             |
| ANALYST  | Read records, view dashboard, list users                 |
| ADMIN    | Full access — create/update/delete users and records     |

---

## API Endpoints

### Auth

| Method | Endpoint           | Auth | Description        |
|--------|--------------------|------|--------------------|
| POST   | /api/auth/register | No   | Register a user    |
| POST   | /api/auth/login    | No   | Login, get token   |

### Users

| Method | Endpoint          | Role            | Description             |
|--------|-------------------|-----------------|-------------------------|
| POST   | /api/users        | ADMIN           | Create a user           |
| GET    | /api/users        | ADMIN, ANALYST  | List users (paginated)  |
| PATCH  | /api/users/:id    | ADMIN           | Update user/role/status |
| DELETE | /api/users/:id    | ADMIN           | Soft delete user        |

**Query params for GET /api/users:** `page`, `limit`, `role`, `status`

### Finance Records

| Method | Endpoint           | Role        | Description                  |
|--------|--------------------|-------------|------------------------------|
| POST   | /api/records       | ADMIN       | Create a record              |
| GET    | /api/records       | All roles   | List records (filtered)      |
| PATCH  | /api/records/:id   | ADMIN       | Update a record              |
| DELETE | /api/records/:id   | ADMIN       | Soft delete a record         |

**Query params for GET /api/records:** `type`, `category`, `startDate`, `endDate`, `page`, `limit`

### Dashboard

| Method | Endpoint                | Role      | Description              |
|--------|-------------------------|-----------|--------------------------|
| GET    | /api/dashboard/summary  | All roles | Aggregated summary       |

**Dashboard summary response includes:**
- `totalIncome`, `totalExpense`, `netBalance`
- `categoryTotals` — per type + category breakdowns
- `lastTransactions` — most recent 5 records
- `monthlyTrends` — income/expense per month for last 12 months

---

## Request / Response Format

All responses follow this shape:

```json
{
  "success": true,
  "message": "Success",
  "data": { ... }
}
```

Validation errors return:

```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    { "field": "email", "message": "Invalid email address" }
  ]
}



## Assumptions

- Registration defaults new users to the `VIEWER` role unless specified (only relevant in admin user creation).
- All deletes are **soft deletes** (`isDeleted: true`) — records are never permanently removed.
- Passwords are hashed with bcrypt (12 salt rounds).
- MongoDB compound indexes are added on high-traffic query fields for performance.
- `date` fields in request bodies should be ISO 8601 strings (e.g. `"2024-06-15"`).
