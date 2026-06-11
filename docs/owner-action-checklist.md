# Owner Action Checklist

This checklist contains remaining actions that require the account owner, affiliate network approval, approved links, or real partner revenue data.

## 1. Keep Production Deploy Verified

Current status: complete for the current workspace build. `docs/deployment-verification.md` is `Status: PASS`, and the live site has the current pages, forms, tracked routes, sitemap, RSS, and `/api/events`.

Re-run after any build, Netlify Function, form, or routing change:

```sh
npm run build
npm run validate
npm run deploy:verify -- https://dance-posture-check.netlify.app --write-report
```

Expected result:

- `/api/events` returns a 2xx response.
- `/sitemap.xml` contains all 10 current article URLs.
- `/courses/` contains all six tracked `/go/{offer}/` routes.
- Netlify Forms detect `newsletter`, `contact`, and `product-waitlist`.
- `docs/deployment-verification.md` remains `Status: PASS`.

## 2. Submit Affiliate Applications

Current blocker: Udemy and Skillshare are not applied; STEEZY and DancePlug public affiliate availability are not confirmed.

Owner steps:

```sh
npm run partner:packet
npm run outreach:queue
```

Review `docs/outreach-approval-queue.md` first for the short decision table, then `docs/partner-application-packet.md` for full copy. Complete owner-owned fields, then:

- Apply to Udemy through Impact.
- Apply to Skillshare through Impact.
- Send the STEEZY partnership inquiry from an owner-approved email.
- Send the DancePlug partnership inquiry from an owner-approved email if the owner wants another dance-specific partner candidate.
- Record submitted dates in `data/partner-application-tracker.csv`.

Do not invent legal identity, payout, tax, address, traffic, follower, conversion, or revenue details.

## 3. Configure Approved Affiliate Links

Current blocker: all six `DPC_OFFER_*` URLs still fall back to local `example.com` placeholders.

After approval, paste each partner-approved link into `data/approved-link-intake.csv` and change that row's `status` to `approved`. Then generate and verify a reviewable env file:

```sh
npm run links:intake -- data/approved-link-intake.csv data/generated-approved-links.env
npm run check:links -- data/generated-approved-links.env
npm run smoke:revenue -- data/generated-approved-links.env
```

The generator refuses placeholder links, non-HTTPS links, non-approved rows, and direct `.env.production` output. After review, set production environment variables in Netlify:

```sh
DPC_SITE_ORIGIN=https://dance-posture-check.netlify.app
DPC_OFFER_BEGINNER_FOUNDATIONS_URL=https://approved-partner-link...
DPC_OFFER_BALLET_ALIGNMENT_URL=https://approved-partner-link...
DPC_OFFER_JAZZ_COORDINATION_URL=https://approved-partner-link...
DPC_OFFER_LATIN_BALANCE_URL=https://approved-partner-link...
DPC_OFFER_MOBILITY_POSTURE_URL=https://approved-partner-link...
DPC_OFFER_RHYTHM_CONFIDENCE_URL=https://approved-partner-link...
```

Then verify locally with the owner-controlled production env file:

```sh
npm run check:links -- .env.production
npm run smoke:revenue -- .env.production
```

## 4. Prove Real Revenue

Current blocker: sample reconciliation data exists, but no real partner conversion or commission evidence exists.

After approved links are live:

1. Export Netlify `danceposturecheck.loop_event` logs.
2. Export partner conversion reports from Udemy, Skillshare, STEEZY, or any approved partner.
3. Fill a real copy of `/ops/weekly-reconciliation-template.csv`.
4. Run:

```sh
npm run report -- path/to/events.jsonl path/to/reconciliation.csv
npm run experiment:next -- path/to/events.jsonl path/to/reconciliation.csv --append
npm run audit:loop
```

Completion rule: the commercial loop is complete only when `npm run audit:loop` has no blocked rows and the conversion evidence row is backed by real partner data.
