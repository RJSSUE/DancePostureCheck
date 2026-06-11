# Netlify Launch Runbook

Use this runbook when the account owner is ready to deploy DancePostureCheck and connect real affiliate links. Do not enter payout, tax, identity, or payment information on behalf of the owner.

## 1. Pre-Deploy Checks

Run locally:

```sh
npm run build
npm run validate
npm run check:links -- .env.production
npm run smoke:revenue -- .env.production
npm run deploy:verify -- https://your-production-domain.example --write-report
npm run report -- data/sample-loop-events.jsonl data/sample-weekly-reconciliation.csv
```

Expected state before partner approval:

- `npm run validate` passes.
- `npm run readiness` fails only because affiliate URLs are placeholders or the production domain is not final.
- `/contact/`, `/publisher-kit/`, `/affiliate-disclosure/`, `/privacy/`, `/sitemap.xml`, and `/rss.xml` exist in `dist/`.

## 2. Netlify Build Settings

Use the checked-in `netlify.toml`:

- Build command: `npm run build`
- Publish directory: `dist`
- Functions directory: `netlify/functions`
- Events endpoint: `/api/events`

After deploy, open:

- `/`
- `/dance-posture/`
- `/assessment/`
- `/courses/`
- `/posture-reset-kit/`
- `/contact/`
- `/publisher-kit/`
- `/sitemap.xml`
- `/rss.xml`

The same deployed-page checks are automated by `npm run deploy:verify -- https://your-production-domain.example --write-report`, which refreshes `docs/deployment-verification.md`.

### Deployment Credit Gate

If a Netlify deploy returns `Skipped due to account credit usage exceeded`, stop retrying production deploys. The current production deploy remains live, but new code will not publish until the account owner resolves the team billing/usage state or the quota resets.

Required agent behavior:

- Do not buy credits, upgrade plans, add payment methods, or change billing settings.
- Do not repeatedly trigger deploys after the first credit-exceeded failure.
- Keep local build/validate green and record the exact deploy ID that failed.
- Ask the owner to inspect Netlify team billing/usage for reset date or required action.
- Resume deploy only after the owner confirms quota/credits are available again.

Known incident:

- 2026-06-10 deploy `6a2985b0ba9c10813cb862d6` failed with `Skipped due to account credit usage exceeded` while publishing Google Search Console verification metadata.

## 3. Environment Variables

Set these in Netlify before the revenue launch:

```sh
DPC_SITE_ORIGIN=https://your-production-domain.example
DPC_OFFER_BEGINNER_FOUNDATIONS_URL=https://approved-partner-link...
DPC_OFFER_BALLET_ALIGNMENT_URL=https://approved-partner-link...
DPC_OFFER_JAZZ_COORDINATION_URL=https://approved-partner-link...
DPC_OFFER_LATIN_BALANCE_URL=https://approved-partner-link...
DPC_OFFER_MOBILITY_POSTURE_URL=https://approved-partner-link...
DPC_OFFER_RHYTHM_CONFIDENCE_URL=https://approved-partner-link...
```

Do not use direct public course URLs as revenue links unless the affiliate program confirms they preserve attribution.
Do not copy `.env.example` into production without replacing every `.invalid` URL. `npm run check:links -- .env.production` must pass before a revenue launch. Run `npm run smoke:revenue -- .env.production` before setting Netlify production variables or immediately after pulling them into a local env file.

## 4. Netlify Forms Checks

In Netlify Forms, confirm these form names appear after one test submission:

- `newsletter`
- `contact`
- `product-waitlist`

Configure notifications only after the account owner approves the destination email, Slack webhook, or external automation.

## 5. Function Log Checks

Open Netlify function logs for `/api/events` and trigger:

- Page load: expect `page_view`
- Assessment submission: expect `assessment_result`
- Practice-plan result click: expect `practice_plan_click`
- Course CTA click: expect `affiliate_click`
- Redirect page load: expect `affiliate_outbound`
- Contact form submission: expect `contact_submit`
- Product waitlist submission: expect `product_waitlist_signup`

Each structured log should include `danceposturecheck.loop_event`.

## 6. Affiliate Link Verification

For each `/go/{offer}/` route:

1. Click from the source page, not by pasting the redirect URL directly.
2. Confirm the destination contains:
   - `utm_source=danceposturecheck`
   - `utm_medium=affiliate`
   - `utm_campaign`
   - `utm_content`
3. Confirm the partner dashboard can attribute the click or conversion using equivalent fields.

## 7. Search And Distribution

After production deploy:

- Submit `/sitemap.xml` in Google Search Console.
- Confirm `/rss.xml` is readable.
- Run `docs/first-week-growth-plan.md`.
- Use `docs/growth-distribution-kit.md` for no-cost distribution copy.

## 8. Weekly Revenue Review

Export Netlify event logs to JSONL and partner conversions to CSV.

Run:

```sh
npm run report -- path/to/events.jsonl path/to/reconciliation.csv
```

Record the decision in `/ops/weekly-reconciliation-template.csv` or a copy of that template:

- Keep the best source/page/CTA combinations.
- Rewrite or remove CTAs with clicks but no downstream action.
- Prioritize new articles from real Search Console queries and onsite feedback.
