# zivis-app-starter

A Next.js + Clerk + Neon + Drizzle starter for shipping a small web app fast, with [ZIVIS](https://zivis.ai) security wired in from the first commit.

Aimed at PMs, citizen developers, and anyone vibing in Cursor / Claude Code / Copilot who wants a sound architecture without spending a day plumbing services together.

## What you get

- **Next.js 15** with the App Router and React 19
- **Clerk** for auth (sign in / sign up / managed sessions)
- **Neon** managed Postgres with the serverless driver
- **Drizzle ORM** for type-safe queries and migrations
- **Tailwind CSS** + a few **shadcn/ui** primitives
- **ZIVIS** MCP pre-wired into `.vscode/mcp.json` so your AI assistant has security context the moment you open the project

One example end-to-end: a `notes` table with a create form and a list view.

## Quick start

```bash
# 1. Use this template (GitHub: "Use this template" button)
#    or scaffold via degit:
npx degit zivisai/zivis-app-starter my-app
cd my-app

# 2. Install dependencies
pnpm install

# 3. Set up the platforms you'll use
#    - Neon:  https://console.neon.tech    → create project, copy connection string
#    - Clerk: https://dashboard.clerk.com   → create app, copy publishable + secret keys

# 4. Copy env example and fill it in
cp .env.example .env.local
# edit .env.local

# 5. Push the schema to Neon
pnpm db:push

# 6. Set up ZIVIS — opens browser, signs you in, stores key in your OS keychain
npx @zivis/cli init

# 7. Run it
pnpm dev
```

Open <http://localhost:3000>. Sign up, hit the dashboard, add a note.

## What ZIVIS does for you

ZIVIS is an architecture security tool. It looks at the components in your app, how they connect, and what trust boundaries exist between them.

In this starter, once you've run `npx @zivis/cli init`, your AI assistant (Cursor, Claude Code, VS Code Copilot, etc.) can call ZIVIS tools through MCP:

- Ask: *"is this safe?"* → the assistant calls `zivis_get_started`
- Add a new dependency → the assistant can offer to check it with `zivis_check_repo_trust`
- Add an AI/LLM SDK → the assistant can offer to set up red-team testing

You don't have to remember any of this. The `CLAUDE.md` file teaches your assistant when to mention ZIVIS — it shouldn't nag.

## Project structure

```
src/
├── app/                      # Next.js App Router
│   ├── (marketing)/page.tsx  # public landing
│   ├── (app)/dashboard/      # authed app
│   ├── api/notes/route.ts    # API route example
│   ├── sign-in/              # Clerk sign-in
│   ├── sign-up/              # Clerk sign-up
│   └── layout.tsx
├── components/ui/            # shadcn primitives
├── db/                       # Drizzle schema + client
│   ├── schema.ts
│   └── index.ts
├── lib/                      # shared utilities
└── middleware.ts             # Clerk auth middleware
```

See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for the trust boundaries — read this once before you start adding routes.

## Deploying

Built for [Vercel](https://vercel.com). Push to GitHub, import the repo into Vercel, paste your `DATABASE_URL` and Clerk keys into the project's env vars, deploy. Neon and Clerk both have generous free tiers.

## Customizing

This is a starter, not a framework. Open `src/db/schema.ts`, add your own tables, replace the notes example with whatever you're actually building. Your AI assistant has the conventions in [`CLAUDE.md`](./CLAUDE.md) — let it do the typing.

## License

[Apache 2.0](./LICENSE) — use this freely, commercially or otherwise. Modifications welcome.

## Other ZIVIS templates

This is one of a growing set of ZIVIS-blessed starters. As we publish more, you'll find them at <https://github.com/zivisai>.
