# SacCompass

Immigration & Community Resources in Greater Sacramento.

SacCompass is an immigration-focused resource finder for families, advocates,
and community organizations in Greater Sacramento. Current provider listings
may include organizations outside the region and may not reflect service areas
or availability; contact each organization to confirm whether it can help.

## Local development

Run the development server with:

```bash
npm run dev
```

Other useful checks:

```bash
npm run build
npm test
npm run lint
```

## Organization catalog fallback

`src/data/services.json` and `src/data/services-expansion.json` are an offline
snapshot of the live `organizations` table. The app uses them when Supabase is
not configured (a volunteer's first local run, missing env, or API 503).

After any manual production correction (address, merge, delete), regenerate
both files from the live table and commit them with the log entry:

```bash
npm run db:export-catalog
```

Do not edit the JSON by hand, and do not run `scripts/generate-expansion-orgs.mjs`
— that script is the old synthetic seed and would restore stale listings.

Reasons for individual corrections live in
[`docs/manual-data-corrections.md`](docs/manual-data-corrections.md). A
populated stored address is no longer overwritten by the EOIR sync, and its
coordinates stay with that label (the row is not re-geocoded). Check that
file before a roster apply for merges, deletes, and name changes. `db:seed` is
for empty local databases only; never point it at production.
