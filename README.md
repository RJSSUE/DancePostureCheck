# DancePostureCheck

DancePostureCheck is a static, SEO-first affiliate site for adult dance learners. It helps visitors self-check dance posture issues, read focused learning guides, and click through to online dance course offers with trackable affiliate links.

## What is included

- Home page with a clear adult-dance-learner value proposition.
- Blog index and 10 SEO content articles.
- Lightweight posture assessment funnel.
- Free practice-plan page for alignment, balance, rhythm, and mobility loops.
- Course recommendations grouped by learner intent.
- Comparison, FAQ, newsletter capture, and commercial-loop strategy page.
- Affiliate disclosure, privacy policy, `robots.txt`, and `sitemap.xml`.
- Trackable outbound redirect pages under `/go/{offer}`.
- Netlify Forms newsletter capture and a `/api/events` Netlify Function for loop events.
- Contact form and noindex publisher kit for corrections, reader trust, and affiliate partner review.
- No-payment Dance Posture Reset Kit waitlist and free sample page for first-party product demand validation.
- A dependency-free build and validation workflow.

## Commands

```sh
npm run build
npm run validate
npm run blockers
npm run partner:packet
npm run outreach:queue
npm run ceo:brief
npm run data:evidence
npm run audit:loop
npm run status:live
npm run organic:board
npm run search:feedback
npm run leads:queue -- data/sample-form-submissions.csv docs/lead-follow-up-queue.md
npm run segments:brief -- data/sample-loop-events.jsonl data/sample-form-submissions.csv docs/intent-segment-brief.md
npm run links:intake -- data/approved-link-intake.csv data/generated-approved-links.env
npm run readiness
npm run check:links -- .env.production
npm run smoke:revenue -- .env.production
npm run deploy:verify -- https://dance-posture-check.netlify.app --write-report
npm run experiment:next -- data/sample-loop-events.jsonl data/sample-weekly-reconciliation.csv
npm run report -- data/sample-loop-events.jsonl data/sample-weekly-reconciliation.csv
npm run dev
```

The generated site lives in `dist/`. Open `dist/index.html` directly, or run the dev server and visit `http://localhost:4173`.
Run `npm run build` and `npm run validate` sequentially. The build clears and rewrites `dist/`, so validating while a build is running can read a partial output tree.

`npm run blockers` maps every revenue blocker to the partner tracker, required owner input, next action, and environment variable. It is expected to fail until approved affiliate URLs are available.
`npm run partner:packet` generates `docs/partner-application-packet.md` from the partner tracker and current offer map so the account owner can review applications and outreach drafts before submitting anything externally.
`npm run outreach:queue` generates `docs/outreach-approval-queue.md`, a short owner-decision table for partner applications and direct outreach.
`npm run ceo:brief` generates `docs/ceo-daily-brief.md`, a short status summary with a Slack-ready update block.
`npm run data:evidence` generates `docs/real-data-evidence.md` and fails until real form, click/event, or conversion feedback exists. Sample files do not count.
`npm run audit:loop` generates `docs/commercial-loop-audit.md` and fails until every explicit commercial-loop requirement is proven by current evidence.
`npm run status:live` generates `docs/live-signal-snapshot.md` from the latest Netlify form-count snapshot and commercial audit, without storing personal submission data.
`npm run organic:board` generates `docs/organic-search-task-board.md` from `data/organic-search-task-board.csv` so SEO-only acquisition work stays trackable.
`npm run search:feedback -- data/real-search-console-performance.csv docs/organic-search-feedback.md` turns a real Google Search Console export into query/page iteration decisions. It fails when the file is missing or only sample data is supplied.
`npm run leads:queue -- path/to/netlify-form-submissions.csv docs/lead-follow-up-queue.md` turns exported Netlify Forms leads into a redacted manual follow-up queue.
`npm run segments:brief -- path/to/events.jsonl path/to/forms.csv docs/intent-segment-brief.md` combines events and form leads into a partner-ready intent segment brief.
`npm run links:intake -- data/approved-link-intake.csv data/generated-approved-links.env` converts owner-approved partner links into a reviewable env file. It refuses incomplete rows, non-approved status, placeholders, and `.env.production` output.
`npm run readiness` is the revenue gate. It is expected to fail while affiliate URLs still point at placeholders, even when `build` and `validate` pass.
`npm run deploy:verify -- https://your-site.example --write-report` checks deployed pages, forms, publisher kit, sitemap, RSS, offer routes, and `/api/events`, then writes `docs/deployment-verification.md`.

## Affiliate setup

Edit `src/site-data.js` and replace the placeholder `example.com` offer URLs with approved affiliate links. While placeholders remain, `/go/{offer}` routes show a paused candidate page instead of sending readers to a fake outbound destination; those paused pages include newsletter capture with a `paused-offer-{offer}` source so course intent is not wasted. Keep the `utm_source`, `utm_medium`, `utm_campaign`, and `utm_content` query parameters so clicks can be attributed by source page and CTA placement after approved links are configured.

For production, prefer Netlify environment variables so affiliate links do not require code edits:

```sh
DPC_SITE_ORIGIN=https://dance-posture-check.netlify.app
DPC_OFFER_BEGINNER_FOUNDATIONS_URL=https://approved-partner-link...
DPC_OFFER_BALLET_ALIGNMENT_URL=https://approved-partner-link...
DPC_OFFER_JAZZ_COORDINATION_URL=https://approved-partner-link...
DPC_OFFER_LATIN_BALANCE_URL=https://approved-partner-link...
DPC_OFFER_MOBILITY_POSTURE_URL=https://approved-partner-link...
DPC_OFFER_RHYTHM_CONFIDENCE_URL=https://approved-partner-link...
```

After partner approval, paste the links into `data/approved-link-intake.csv`, set each row status to `approved`, and generate a reviewable env file:

```sh
npm run links:intake -- data/approved-link-intake.csv data/generated-approved-links.env
npm run check:links -- data/generated-approved-links.env
npm run smoke:revenue -- data/generated-approved-links.env
```

Then copy the reviewed values into Netlify production environment variables. Before deploying a revenue build, run `npm run check:links -- .env.production` against the owner-controlled env file. The checked-in `.env.example` is intentionally invalid and should fail that command.

## Commercial loop

The live loop is documented at `/business-loop/`: SEO acquisition, posture assessment activation, free practice-plan retention, affiliate conversion, and weekly learning from click/conversion reports.

Internal execution rules, agent roles, affiliate application queue, and launch gates are documented in `docs/commercial-ops.md`. Netlify launch steps are in `docs/netlify-launch-runbook.md`. No-cost affiliate application copy and user-owned detail checklists are in `docs/affiliate-application-kit.md`; the short owner approval table is generated in `docs/outreach-approval-queue.md`; the daily CEO handoff is generated in `docs/ceo-daily-brief.md`. Newsletter follow-up copy is in `docs/newsletter-revenue-sequence.md`; redacted manual lead follow-up is generated in `docs/lead-follow-up-queue.md`; partner-ready intent segments are generated in `docs/intent-segment-brief.md`; the SEO-only acquisition queue is generated in `docs/organic-search-task-board.md`; real Search Console feedback is generated in `docs/organic-search-feedback.md`; direct product demand rules are in `docs/direct-product-experiment.md`; weekly experiment decisions are in `docs/experiment-playbook.md` and `data/experiment-log.csv`. Case-study lessons from OpenExamPrep and the "closed loop before efficiency" article are in `docs/case-study-closed-loop.md`.
Current production verification evidence is recorded in `docs/deployment-verification.md`.
External owner actions that require Netlify login, affiliate network accounts, or real partner revenue data are listed in `docs/owner-action-checklist.md`.
Live production signal status is summarized in `docs/live-signal-snapshot.md`.
The active no-cost acquisition task board is SEO-only and generated at `docs/organic-search-task-board.md`. The older `docs/distribution-task-board.md` is legacy and should not drive execution while the owner has ruled out social media.

Production collection points:

- Newsletter leads are submitted through Netlify Forms under the `newsletter` form name.
- Contact and partner inquiries are submitted through Netlify Forms under the `contact` form name.
- Product interest is submitted through Netlify Forms under the `product-waitlist` form name; sample opens and print/download actions are tracked as `product_sample_download`.
- Page views, assessment results, newsletter signups, affiliate clicks, and outbound redirects are posted to `/api/events`.
- The events function writes structured `danceposturecheck.loop_event` records to Netlify function logs.
- Organic search impressions, clicks, CTR, average position, queries, and landing pages should come from Google Search Console exports saved as `data/real-search-console-performance.csv`.
- Weekly reconciliation should compare `/api/events` affiliate outbound events with partner-platform conversion reports by `utm_campaign` and `utm_content`.
- `npm run blockers` turns placeholder offer URLs into an owner-action list using `data/partner-application-tracker.csv`.
- `npm run partner:packet` creates the owner-review packet for Udemy, Skillshare, STEEZY, and unresolved partner research rows.
- `npm run outreach:queue` creates a short approval queue showing what the owner can approve next and why the agent cannot send externally yet.
- `npm run ceo:brief` creates a daily CEO summary and Slack-ready status update from the current reports.
- `npm run data:evidence` separates real production feedback from sample test fixtures.
- `npm run organic:board` keeps the active acquisition work SEO-only.
- `npm run search:feedback -- data/real-search-console-performance.csv docs/organic-search-feedback.md` converts real Search Console rows into page iteration decisions.
- `npm run leads:queue` turns Netlify Forms exports into redacted next-action queues for newsletter, product-waitlist, and contact leads.
- `npm run segments:brief` combines event logs and form exports into a ranked intent brief for partner applications and post-approval launch targeting.
- `npm run links:intake` converts approved partner links from `data/approved-link-intake.csv` into `data/generated-approved-links.env` for review and local smoke testing.
- `npm run audit:loop` writes a requirement-by-requirement completion audit so sample data is not mistaken for real revenue proof.
- `npm run report -- path/to/events.jsonl path/to/reconciliation.csv` summarizes local/Netlify loop events into clicks, outbound visits, conversions, commission, and EPC by offer.
- `npm run experiment:next -- path/to/events.jsonl path/to/reconciliation.csv` proposes the next weekly experiment; add `--append` to write it to `data/experiment-log.csv`.
- The noindex operator page at `/operations/` lists launch checks, offer environment variables, and links to `/ops/weekly-reconciliation-template.csv`.

This v1 does not provide medical advice or AI diagnosis. It is a content and self-check funnel designed to validate SEO traffic and affiliate conversion.
