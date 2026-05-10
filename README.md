# BuyAnyAutoPart — Backend Assignment

> A two-server authentication + resource API built with Hono, Better Auth, Drizzle ORM, and PostgreSQL.

---

## What This Project Does

This project implements a secure backend system split across two independent servers:

| Server | Port | Responsibility |
|--------|------|----------------|
| `apps/auth` | 3000 | Handles user registration, login, and token issuance |
| `apps/api` | 3001 | Serves protected resources — only accessible with a valid token |

A client must first authenticate against the auth server to receive a signed access token. Every subsequent request to the API server must include that token in the `Authorization` header. If the token is missing, invalid, or expired — the request is rejected with a `401 Unauthorized` response.

---

## Architecture

```
Client
  │
  ├──► POST /api/auth/sign-up     ──► apps/auth (port 3000)
  ├──► POST /api/auth/sign-in     ──► apps/auth (port 3000)
  │         └── returns signed access token
  │
  └──► GET  /projects             ──► apps/api (port 3001)
            │   Authorization: Bearer <token>
            │
            ├── requireAuth middleware
            │     └── forwards token to apps/auth /api/auth/get-session
            │           ├── valid   → request continues ✅
            │           └── invalid → 401 Unauthorized ❌
            │
            └── returns data from PostgreSQL via Drizzle ORM
```

---

## Tech Stack

- **Runtime** — [Bun](https://bun.sh/)
- **HTTP Framework** — [Hono](https://hono.dev/)
- **Authentication** — [Better Auth](https://www.better-auth.com/) with Bearer plugin
- **Database** — PostgreSQL (via Docker)
- **ORM** — [Drizzle ORM](https://orm.drizzle.team/)
- **Monorepo** — [Turborepo](https://turbo.build/)

---

## Project Structure

```
internship-backend-assignment/
├── apps/
│   ├── auth/               # Authentication server (port 3000)
│   │   └── src/
│   │       ├── auth.ts     # Better Auth configuration
│   │       └── index.ts    # Hono server — mounts auth routes
│   └── api/                # Resource server (port 3001)
│       └── src/
│           └── index.ts    # Protected endpoints + auth middleware
├── packages/
│   ├── auth-db/            # Drizzle config + schema for auth database
│   └── api-db/             # Drizzle config + schema for API database
└── docker-compose.development.yml
```

---

## API Endpoints

### Auth Server — `http://localhost:3000`

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/auth/sign-up/email` | Register a new user | No |
| `POST` | `/api/auth/sign-in/email` | Login and receive a token | No |
| `GET`  | `/api/auth/get-session` | Validate a session token | Bearer token |

### API Server — `http://localhost:3001`

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET`  | `/` | Health check | No |
| `GET`  | `/projects` | List your projects | ✅ Yes |
| `POST` | `/projects` | Create a new project | ✅ Yes |
| `GET`  | `/projects/:id/tasks` | List tasks in a project | ✅ Yes |
| `POST` | `/projects/:id/tasks` | Create a task in a project | ✅ Yes |

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) `>= 1.3.13`
- [Docker Desktop](https://www.docker.com/products/docker-desktop)

### 1. Clone the repository

```bash
git clone https://github.com/buyanyautopart/internship-backend-assignment.git
cd internship-backend-assignment
```

### 2. Install dependencies

```bash
bun install
```

### 3. Configure environment variables

Create a `.env` file in the repo root:

```env
AUTH_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/auth
API_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/api
BETTER_AUTH_SECRET=supersecretlocaldevkey1234567890ab
```

### 4. Start the database

```bash
docker compose -f docker-compose.development.yml up -d
```

Create the two databases:

```bash
docker exec -it internship-backend-assignment-db-1 psql -U postgres -c "CREATE DATABASE auth;"
docker exec -it internship-backend-assignment-db-1 psql -U postgres -c "CREATE DATABASE api;"
```

### 5. Run migrations

```bash
cd packages/auth-db && bun run db:migrate
cd ../api-db && bun run db:migrate
cd ../..
```

### 6. Start the servers

In two separate terminal windows:

```bash
# Terminal 1 — Auth server
bun run auth:dev

# Terminal 2 — API server
cd apps/api && bun src/index.ts
```

---

## Testing the API

### Register a user

```bash
curl -X POST http://localhost:3000/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123","name":"Test User"}'
```

### Login and get your token

```bash
curl -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'
```

> Copy the token from the `set-auth-token` response header — this is your signed Bearer token.

### Access a protected route

```bash
# ✅ With a valid token — returns 200
curl http://localhost:3001/projects \
  -H "Authorization: Bearer <your_token>"

# ❌ Without a token — returns 401
curl http://localhost:3001/projects
```

---

## Key Design Decisions

**Why two separate servers?**
The auth server is the single source of truth for identity. The API server never stores or issues tokens — it only verifies them. This means if a session is revoked on the auth server, the API immediately reflects that. Neither server is over-privileged.

**Why middleware for auth?**
The `requireAuth` middleware is written once and applied to every protected route. This keeps auth logic completely separate from business logic — routes only need to worry about what data to return, not whether the caller is allowed to be there.

**Why Drizzle ORM?**
The database schema is defined in TypeScript, which means it is version-controlled, type-safe, and reproducible. Any developer can clone the repo, run migrations, and have an identical database in seconds.

**Why Docker for the database?**
Docker ensures every developer gets an identical PostgreSQL environment with a single command. No global installs, no version conflicts, no "works on my machine" issues.

---

## Database Schema

### Auth Database
- `user` — registered users
- `session` — active sessions with expiry
- `account` — linked auth providers
- `verification` — email verification tokens

### API Database
- `project` — projects with owner and description
- `project_member` — members per project with roles (`owner` / `member`)
- `task` — tasks within projects with status (`todo` / `in_progress` / `done`)

---

*Built as part of the BuyAnyAutoPart backend internship assignment.*
