# Deaf Pickleball USA

Website for Deaf Pickleball USA, migrated from their WordPress site (deafpickleballusa.com), with an editing area for the team.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- GitHub repo: `deafpickleballusa`; Cloudflare settings are in `README.md`
- Website: `artifacts/dpusa`; API routes: `artifacts/api-server/src/routes/site.ts`; schema: `lib/db/src/schema/site.ts`
- WordPress import: `scripts/src/import-wordpress.ts` writes `artifacts/api-server/src/seed/content.json` and `artifacts/dpusa/public/media`

## Architecture decisions

- The website is static (hosted on Cloudflare Workers): content lives in `artifacts/dpusa/content/` (Markdown pages and tournaments, JSON for clubs, board, settings), not the database. Decap CMS is being set up in steps.
- The API server, database and WordPress import are unused by the site.

## Product

Public pages, tournaments, clubs, board and contact emails.

## User preferences

- Ask for permission before changing anything on GitHub or Cloudflare, including repository settings and pushes.
- Give one step at a time and wait for the user to check it before the next.
- Host on Cloudflare **Workers** (static assets), not Pages. Check current Cloudflare docs before giving dashboard steps. The Pages section in `README.md` is out of date.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
