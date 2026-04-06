# S-TEC Marketing site (Astro)

Phase 1: multi-domain marketing pages (`www.s-tec-tuning.de`, `www.s-tec-chiptuning.de`), **Stec-Flasher** compatibility browser backed by a local SQLite database, and a **token-protected** sync that imports Autotuner AT-One compatibility data (Playwright + paginated JSON — same idea as `scrape.js`).

The Laravel **file portal** stays a separate deployment (`files.s-tec-chiptuning.de`); link it via `PORTAL_URL`.

## Setup

```bash
cp .env.example .env
# Edit MARKETING_DOMAIN_*, PORTAL_URL, MARKETING_ADMIN_TOKEN, MARKETING_DEV_SITE
npm install
npx playwright install chromium
npm run dev
```

Open [http://localhost:4321](http://localhost:4321) — with `MARKETING_DEV_SITE=chiptuning` you get the chip-tuning menu including **Stec-Flasher**.

## Sync (admin)

1. Set `MARKETING_ADMIN_TOKEN` in `.env`.
2. Visit `/admin/compatibility` and run **Jetzt synchronisieren** (you will be prompted for the token), or:

```bash
curl -sS -X POST "http://localhost:4321/api/admin/sync" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

The first sync can take **many minutes** (loads Autotuner pages + ~100+ API pages). Ensure the server has Playwright’s Chromium installed (`npx playwright install chromium`).

## Production build (Node standalone)

```bash
npm run build
node ./dist/server/entry.mjs
```

Set `HOST` / `PORT` as supported by the Node adapter (see [Astro Node adapter](https://docs.astro.build/en/guides/integrations-guide/node/)). Point **both** marketing DNS names at this process; the app selects content from the `Host` header.

## Tests

```bash
npm test
```
