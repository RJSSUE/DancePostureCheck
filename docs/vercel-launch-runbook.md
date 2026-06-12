# Vercel Launch Runbook

Use this runbook while Netlify deploys are blocked by account credit usage. Do not buy Vercel products, add payment methods, or connect paid services without owner approval.

## Current Production

- Production URL: `https://dance-posture-check.vercel.app`
- Vercel project: `dance-posture-check`
- Latest verified host command: `npm run deploy:verify -- https://dance-posture-check.vercel.app --write-report`
- Google Search Console property: `https://dance-posture-check.vercel.app/`

## Deploy

```sh
npm run build
npm run validate
npm_config_cache=/private/tmp/dpc-npm-cache npx -y vercel@latest deploy --prod --yes --force
npm run deploy:verify -- https://dance-posture-check.vercel.app --write-report
```

`vercel.json` sets `DPC_SITE_ORIGIN` so canonical URLs, RSS links, and `sitemap.xml` match the Vercel property.

### Auth Gate

2026-06-12 deploy attempt was blocked before upload:

```text
Error: The specified token is not valid. Use `vercel login` to generate a new token.
```

Do not paste the token into chat. Re-authenticate through the Vercel CLI or dashboard, then rerun the deploy commands above.

Terminal GitHub push is also blocked on this machine because `gh` is not installed and `git push` cannot read HTTPS credentials. The GitHub connector can inspect and write repository objects, but the preferred fix is to restore a normal GitHub CLI/Desktop login so deployment providers can build from the repository without manual file-by-file API writes.

Cloudflare status checked on 2026-06-12:

- Cloudflare API account access works.
- Wrangler latest requires Node 22+; bundled Node 24 can run Wrangler.
- Wrangler itself is not authenticated locally and asks for `wrangler login`.
- `dance-posture-check` Cloudflare Pages project exists.
- Cloudflare Pages URL reserved: `https://dance-posture-check.pages.dev`
- Direct CLI deploy is blocked in non-interactive mode unless `CLOUDFLARE_API_TOKEN` is set securely outside chat.

If Vercel auth remains blocked, use Cloudflare Pages as the free fallback after a browser or Wrangler login is restored:

```sh
npm run build
npm run validate
/Users/sue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/dpc-npm-cache/_npx/d77349f55c2be1c0/node_modules/wrangler/bin/wrangler.js pages deploy dist --project-name dance-posture-check --branch main
```

## Search Console

Verified on 2026-06-11 with the HTML file method:

- File URL: `https://dance-posture-check.vercel.app/google23346d5a6e2caddb.html`
- Sitemap URL: `https://dance-posture-check.vercel.app/sitemap.xml`

The sitemap was submitted in Google Search Console on 2026-06-11. The first immediate table status showed `Couldn't fetch` while the page also showed `Sitemap submitted successfully`; the live sitemap itself returns `200` and contains Vercel URLs. Recheck the Search Console sitemap table after Google processing catches up.

## Event Logs

Vercel currently serves the site through `src/server.js`, which logs production events as structured JSON with:

```text
danceposturecheck.loop_event
```

Export matching Vercel logs before creating `data/real-loop-events.jsonl`. Do not count local verification events as real user data.

```sh
npm_config_cache=/private/tmp/dpc-npm-cache npx -y vercel@latest logs https://dance-posture-check.vercel.app --since 24h --json > data/exports/vercel-logs.jsonl
npm run events:vercel -- data/exports/vercel-logs.jsonl data/real-loop-events.jsonl
npm run report -- data/real-loop-events.jsonl data/real-weekly-reconciliation.csv
```

The export script refuses to create `data/real-loop-events.jsonl` when logs only contain health checks or deployment verification events.

## Known Follow-Ups

1. Connect Vercel to GitHub only after the owner adds a GitHub login connection in Vercel.
2. Keep Netlify as a fallback once its credit gate clears, but do not retry Netlify deploys until quota is restored.
3. Export real GSC performance data only after impressions or clicks appear; sample CSVs are parser fixtures only.
