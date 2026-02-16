# Resource CRUD API

Express.js backend with TypeScript and PostgreSQL. CRUD API for a generic **resource** entity, with JWT-protected routes and user login.

## Requirements

- Node.js 18+
- PostgreSQL 14+

## Scripts

| Script          | Description                          |
|-----------------|--------------------------------------|
| `npm run dev`   | Start dev server (tsx watch)         |
| `npm run build` | Compile TypeScript to `dist/`        |
| `npm start`     | Run compiled app (`dist/index.js`)  |
| `npm run db:migrate` | Create/update DB tables        |
| `npm run db:seed`    | Seed user + sample resources   |

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   Copy `.env.example` to `.env` and set Host, PostgreSQL, and JWT settings:

   ```bash
   cp .env.example .env
   ```

3. **Create database**

   ```bash
   createdb resource_crud
   ```

4. **Run migrations**

   ```bash
   npm run db:migrate
   ```

   Tables creation for: `users`, `resources`.

5. **Seed data (optional)**

   ```bash
   npm run db:seed
   ```

   Creates user `admin@example.com` / `admin123` and five sample resources.

6. **Start the server**

   ```bash
   npm run dev
   ```

   Or for production: `npm run build && npm start`.

The API runs at `http://localhost:3000` by default.

## Authentication

All `/resources` routes require a JWT. Send it in the header:

```http
Authorization: Bearer <token>
```

### Login

- **POST** `/auth/login`
- **Body:** `{ "email": string, "password": string }`
- **Response:** `200` with `{ "token": string, "user": User }`, or `401` for invalid credentials.

Use the returned `token` in the `Authorization` header when calling `/resources`.
Sample user: `admin@example.com` / `admin123`

## API reference

Base path: `/resources` (all require `Authorization: Bearer <token>`).

### 1. Create a resource

- **POST** `/resources`
- **Body:** `{ "name": string, "description"?: string, "metadata"?: object }`
- **Response:** `201` with the created resource (includes `id`, `created_at`, `updated_at`).

### 2. List resources (with filters)

- **GET** `/resources`
- **Query parameters:**
  - `limit` (default: 20, max: 100) – page size
  - `offset` (default: 0) – pagination offset
  - `search` – case-insensitive search in `name` and `description`
  - `sortBy` – `name` | `created_at` | `updated_at` (default: `created_at`)
  - `sortOrder` – `asc` | `desc` (default: `desc`)
- **Response:** `200` with `{ "items": Resource[], "total": number }`.

### 3. Get resource by ID

- **GET** `/resources/:id`
- **Response:** `200` with the resource, or `404` if not found.

### 4. Update a resource

- **PUT** `/resources/:id`
- **Body:** `{ "name"?: string, "description"?: string | null, "metadata"?: object }` (all optional; only provided fields are updated).
- **Response:** `200` with the updated resource, or `404` if not found.

### 5. Delete a resource

- **DELETE** `/resources/:id`
- **Response:** `204` on success, or `404` if not found.

## Resource shape

```ts
{
  "id": "uuid",
  "name": "string",
  "description": "string | null",
  "metadata": {},
  "created_at": "ISO date",
  "updated_at": "ISO date"
}
```
