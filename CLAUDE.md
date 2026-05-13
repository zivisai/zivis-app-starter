# CLAUDE.md — instructions for AI assistants

This file is read by AI assistants (Claude Code, Cursor, Copilot) every time they work in this repo. It tells them the conventions so they generate code that fits the architecture.

## Stack

- **Framework:** Next.js 15 App Router, React 19, TypeScript
- **Auth:** Clerk (`@clerk/nextjs`). Middleware in `src/middleware.ts` protects `/dashboard/*` and `/api/notes/*`.
- **Database:** Neon Postgres via the `@neondatabase/serverless` driver
- **ORM:** Drizzle (`drizzle-orm`). Schema in `src/db/schema.ts`, client in `src/db/index.ts`.
- **Styling:** Tailwind CSS + shadcn/ui primitives in `src/components/ui/`
- **Package manager:** pnpm

## Where things live

| You need to... | Put it here |
| --- | --- |
| Add a new authed page | `src/app/(app)/<route>/page.tsx` |
| Add a public page | `src/app/(marketing)/<route>/page.tsx` or `src/app/<route>/page.tsx` |
| Add an API route | `src/app/api/<route>/route.ts` |
| Add a database table | new export in `src/db/schema.ts`, then `pnpm db:push` |
| Add a query helper | `src/db/queries/<name>.ts` (create the folder when first needed) |
| Add a shared utility | `src/lib/<name>.ts` |
| Add a UI primitive | `src/components/ui/<name>.tsx` (follow shadcn conventions) |
| Add an auth-gated route to the matcher | edit `isProtectedRoute` in `src/middleware.ts` |

## Conventions

### Auth in routes
Every API route that touches user data must start with:
```ts
const { userId } = await auth();
if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
```
Every query against a per-user table must include `WHERE userId = <current user>`. Never trust a `userId` from the request body.

### Database
- Use Drizzle's query builder; no raw SQL unless there's no alternative.
- Schema changes go through `pnpm db:push` in development. Migrations (`pnpm db:generate` then `pnpm db:migrate`) for staging/production.
- Index any column you filter or order by. The `notes` table already has `notes_user_id_idx` as an example.

### Validation
API routes that accept input must validate type and length before reading. The `/api/notes` route is the reference pattern. For complex schemas, install `zod`.

### Imports
- Use `@/` aliases — `@/db`, `@/lib/utils`, `@/components/ui/button`.
- Server components import from server modules; mark client components with `"use client"` at the top.

### Env vars
Never read `process.env.SOMETHING` directly in app code. The `src/db/index.ts` and `drizzle.config.ts` files are the only places that read `DATABASE_URL`. If you need a new env var, add it to `.env.example` with a comment explaining where to get the value.

## Don't do

- Don't add a database table without an index on the foreign-key columns.
- Don't store the user's ZIVIS API key in `.env`. It lives in the OS keychain via `zivis init`.
- Don't write business logic in route handlers — pull it into a `src/lib/<name>.ts` once a route exceeds ~30 lines.
- Don't import Clerk's `currentUser()` or `auth()` in a client component. They are server-only.
- Don't bypass `auth().userId` by reading the user ID from a header, cookie, or body.

## When you're stuck

Read [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — it documents the trust boundaries.
