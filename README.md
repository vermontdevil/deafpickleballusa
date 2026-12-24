# Deaf Pickleball USA

The website for Deaf Pickleball USA. It builds to static files.

## Cloudflare Workers

`wrangler.jsonc` configures the `deafpickleballusa` Worker to serve the static build from `artifacts/dpusa/dist/public`.

- Build: `pnpm --filter @workspace/dpusa run build`
- Deploy: `npx wrangler deploy`
- Build environment: Node.js 24 and pnpm 10.34.7

## Content

- `artifacts/dpusa/content/`: pages and tournaments (Markdown with YAML frontmatter); clubs, board and site settings (JSON)
- `artifacts/dpusa/public/media/`: photos, videos and PDFs

The `api-server`, `lib` and `scripts` folders are not used by the published site.
