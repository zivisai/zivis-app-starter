# Architecture

A small but real picture of what's running where, and what trusts what.

## Components

```
┌──────────────────┐    HTTPS    ┌──────────────────────────┐    SQL    ┌──────────────┐
│  Browser (user)  │ ◄─────────► │  Next.js app (Vercel)    │ ◄──────► │   Neon DB    │
└──────────────────┘             │  - server components     │           └──────────────┘
                                 │  - API routes            │
                                 │  - middleware            │
                                 └──────────────────────────┘
                                          │
                                          │ JWT verify
                                          ▼
                                 ┌──────────────────────────┐
                                 │       Clerk              │
                                 │  (auth, sessions, users) │
                                 └──────────────────────────┘
```

## Trust boundaries

There are three boundaries that matter. Cross one and you must re-establish trust.

### 1. Browser ↔ Next.js server

The browser is **untrusted**. Anything coming from it (form values, JSON bodies, cookies, headers other than Clerk's session cookie) must be treated as adversarial input until validated.

- The Clerk session cookie is the only credential the server trusts from the browser, and it's verified by Clerk's middleware before any handler runs.
- All other inputs must be type-checked and length-bounded. See `src/app/api/notes/route.ts` for the reference pattern.

### 2. Next.js server ↔ Neon database

The database trusts the application's connection string. So:

- The `DATABASE_URL` is a high-value secret. Never log it, never expose it to the client, never commit it.
- Every query against a per-user table includes `WHERE userId = <auth().userId>`. There is no row-level security at the database — the application enforces tenancy.
- A bug that omits `WHERE userId = ...` will leak other users' data. ZIVIS can flag missing tenancy checks if you let it look at the code.

### 3. Next.js server ↔ Clerk

Clerk is the source of truth for "who is this user." The app never invents user IDs.

- `auth().userId` is the only authoritative answer.
- Webhook receivers (if you add them) must verify Clerk's signing key before trusting the payload.

## What gets protected

The middleware (`src/middleware.ts`) lists protected routes in `isProtectedRoute`. Currently:

- `/dashboard/*` — UI
- `/api/notes/*` — API

When you add a new authed surface, add it to that list. The middleware fails closed — unprotected routes are public by default, protected routes redirect to `/sign-in` for unauth'd users.

## Where ZIVIS fits

ZIVIS reads the architecture above (components, flows, trust boundaries) and patterns in the code (auth checks, validation, tenancy enforcement). It surfaces:

- Components or flows you've added but haven't secured (e.g., a new API route with no `auth()` call)
- Trust-boundary regressions (e.g., a query that lost its `WHERE userId = ...`)
- Risk surfaces introduced by new dependencies (e.g., adding an LLM SDK and not testing for prompt injection)

It runs through the MCP server in your IDE. Your AI assistant calls it when relevant. You can also run `zivis check` manually from the terminal to get a snapshot.

## When to update this file

Update `docs/ARCHITECTURE.md` when you:

- Add a new external service (Stripe, Resend, S3, OpenAI, etc.)
- Add a new internal component (a background worker, a separate API server, etc.)
- Change which routes are protected
- Change tenancy assumptions (e.g., switch from user-scoped to org-scoped data)

Keeping this file honest is most of what makes ZIVIS useful — the architecture inspection is grounded against what *should* be true, and this is where you write that down.
