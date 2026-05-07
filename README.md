# Internship Backend Assignment (BuyAnyAutoPart)

This repository is a **backend assignment for an internship**.

It provides boilerplate for an authentication + resource server setup:

- **`apps/auth`**: Authentication server built with **Better Auth**
- **`apps/api`**: Resource server (API) that must **only return protected data if the access token is validated**
- **Database/ORM**: **PostgreSQL** with **Drizzle ORM** for creating/fetching records

Most of the boilerplate is already implemented. The assignment focuses on:

- Implementing the **Better Auth** authentication server in `apps/auth`
- Implementing **resource endpoints** in `apps/api`
- Implementing **access token verification** in `apps/api` so protected routes require a valid token

## Architecture (High-Level)

1. A client authenticates against **`apps/auth`** (Better Auth).
2. The client receives an **access token**.
3. The client calls **`apps/api`** and provides the access token (typically via `Authorization: Bearer <token>`).
4. **`apps/api`** verifies the token. If valid, it returns protected data; if invalid, it rejects the request.

## Getting Started (Local Development)

## Prerequisites

This repo uses **Bun** as the package manager/runtime.

### Install Bun (if missing)

Check if Bun is installed:

```bash
bun --version
```

If it’s not installed:

- **Linux/macOS (recommended)**:

```bash
curl -fsSL https://bun.sh/install | bash
```

Then restart your shell (or run the command printed by the installer) and re-check:

```bash
bun --version
```

- **Windows**: install via `powershell` using the instructions at `https://bun.sh/`, then reopen your terminal and run:

```bash
bun --version
```

### 1) Start infrastructure with Docker Compose

From the repo root, start the development services (e.g. Postgres):

```bash
docker compose -f docker-compose.development.yml up -d
```

If you need to stop everything later:

```bash
docker compose -f docker-compose.development.yml down
```

### 2) Configure environment variables

Create/update your `.env` at the repo root (and/or per-app env files if your setup expects them).

### 3) Install dependencies

From the repo root:

```bash
bun install
```

### 4) Run database migrations (Drizzle)

After Postgres is running, apply migrations so the database schema is ready.

Run the migration command configured in this repo (commonly one of the following):

```bash
cd packages/{auth,api}-db
bun run db:migrate
```

### 5) Start the services

Start the auth server and API server in development mode using the repo’s scripts, typically:

```bash
bun run dev
```

If they are separate:

```bash
bun run auth:dev
```

```bash
bun run api:dev
```

## What You’ll Implement

### Authentication server (`apps/auth`)

- Configure Better Auth with the chosen auth methods/providers
- Ensure tokens are minted as expected for the resource server to validate
- Provide the necessary auth endpoints for login/session/token flows

### Resource server (`apps/api`)

- Add the required resource endpoints for the assignment
- Protect endpoints by validating the access token:
  - Reject missing/invalid/expired tokens
  - Allow valid tokens through
- Use Drizzle ORM to create and fetch records from Postgres

## Notes

- The intended design is **strict separation**: `apps/auth` is the auth authority; `apps/api` trusts it by verifying tokens.
- If something doesn’t run, double-check `.env` values, Docker Compose services, and that migrations have been applied.

