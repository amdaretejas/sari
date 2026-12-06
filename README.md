# Saree Marketplace

Monorepo. Two deployables:

- `server/` — Node + Express + MongoDB API. Deploy to Render.
- `web/`    — React + Vite SPA. Deploy to Cloudflare Pages.

One React app serves three areas:

| Path      | Who        |
|-----------|------------|
| `/`       | Customers  |
| `/seller` | Shop owners|
| `/admin`  | You        |

See `server/.env.example` and `web/.env.example` for required keys.
