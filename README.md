# Deaf Pickleball USA

The website for Deaf Pickleball USA. It builds to static files.

## Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | `pnpm --filter @workspace/dpusa run build` |
| Build output directory | `artifacts/dpusa/dist/public` |
| Root directory | leave empty |
| Environment variable | `NODE_VERSION` = `24` |
| Environment variable | `PNPM_VERSION` = `10.34.7` |

## Content

- `artifacts/dpusa/content/`: pages, tournaments, clubs and board, as JSON
- `artifacts/dpusa/public/media/`: photos, videos and PDFs

The `api-server`, `lib` and `scripts` folders are not used by the published site.
