# DancePostureCheck Commercial Ops

## CEO Objective

Close the commercial loop: turn adult dance learner search traffic into trust, email capture, tracked course clicks, and affiliate revenue. Build and technical validation are necessary, but the operating metric is first attributable commission.

## Current Revenue Gate

Run these before treating the site as launch-ready:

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
npm run deploy:verify -- https://your-production-domain.example
npm run experiment:next -- data/sample-loop-events.jsonl data/sample-weekly-reconciliation.csv
npm run report -- data/sample-loop-events.jsonl data/sample-weekly-reconciliation.csv
```

`validate` answers "does the site work?", `blockers` answers "who must do what next?", `partner:packet` answers "what exact application/outreach copy is ready?", `outreach:queue` answers "what owner approval decision is next?", `ceo:brief` answers "what should be reported or handed off now?", `data:evidence` answers "do we have real feedback yet?", `audit:loop` answers "is completion proven?", `status:live` answers "has production generated any leads yet?", `organic:board` answers "what SEO-only acquisition task runs next?", `search:feedback` answers "what real Search Console query/page feedback should change next?", `leads:queue` answers "which manual follow-up should each lead receive?", `segments:brief` answers "which intent segment should get partner/application focus?", `links:intake` answers "can approved partner links be converted into a reviewable production env file?", and `readiness` answers "can this site make money yet?"
Run build-dependent checks sequentially. `npm run build` clears and rewrites `dist/`, so do not run `npm run validate`, `npm run audit:loop`, or deploy verification against the same workspace while a build is still running.

## Approval Rules

Proceed without user approval:

- Code, copy, SEO, analytics, QA, documentation, and no-cost outreach preparation.
- Creating subagents for bounded research, implementation, QA, and launch coordination.
- Drafting affiliate applications, email copy, Slack updates, and partner shortlists.

Ask the user before:

- Any paid subscription, domain purchase, ad spend, contractor payment, legal service, or tool upgrade.
- Submitting forms that create binding commercial commitments.
- Replacing the user's identity, payout, tax, or bank details in partner systems.

## Agent Bench

- CEO / orchestrator: owns prioritization, revenue tradeoffs, approval gates, and final integration.
- Commercial lead: affiliate partner shortlist, application requirements, money-page prioritization, and weekly EPC review.
- Technical QA lead: build, validation, Netlify deploy readiness, tracking events, forms, and redirect integrity.
- Content lead: money-page upgrades, product comparison copy, article refreshes, and email sequence drafts.
- Organic growth lead: Search Console setup, sitemap/index coverage, query/page feedback, internal links, CTR tests, and newsletter capture. No social-media tasks while the owner has ruled them out.

## Affiliate Application Queue

Prioritize partners that already support broad course deep-linking and adult beginner intent.

| Priority | Partner | Fit | Source | Status | Next Action |
| --- | --- | --- | --- | --- | --- |
| 1 | Udemy Affiliate Program | Large dance category, course-level deep links, broad beginner inventory | https://www.udemy.com/affiliate/ | Not applied | Prepare publisher profile and apply through Impact |
| 2 | Skillshare Affiliates | Creative learning audience, 20% new-customer commission, 30-day cookie | https://www.skillshare.com/en/affiliates | Not applied | Prepare channel proof and apply through Impact |
| 3 | STEEZY | Strong dance-specific product fit; affiliate availability not confirmed on public site | https://www.steezy.co/ | Researching | Contact partnerships/support or look for creator program |
| 4 | DancePlug | Dance-specific online class fit; official site has class catalog and support request route, but no public affiliate terms found | https://danceplug.zendesk.com/hc/en-us | Researching | Ask support whether an affiliate, creator, or referral partnership exists |
| 5 | Dance-specific schools | Better topical relevance, likely smaller programs | To verify | Researching | Identify direct partner/contact route |
| 6 | Mobility/posture adjacent products | Good supplement for shoulder/mobility pages | To verify | Researching | Shortlist only no-medical-claim programs |

Use `docs/affiliate-application-kit.md` for publisher description, sample Impact-style answers, compliance language, and the list of user-owned details that must be supplied by the account owner.
Use `data/partner-application-tracker.csv` to track application status, owner-required inputs, approved link environment variables, and decisions.
Use `npm run blockers` to convert that tracker into the current owner-action list for placeholder affiliate URLs.
Use `npm run partner:packet` to generate `docs/partner-application-packet.md` with the CEO approval queue, owner-required inputs, application copy, and post-approval env-var checklist before any external application or outreach.
Use `npm run outreach:queue` to generate `docs/outreach-approval-queue.md`, a short approval table that separates owner-login applications, owner-sender outreach, and post-approval launch steps.
Use `npm run ceo:brief` to generate `docs/ceo-daily-brief.md` before Slack updates, handoffs, or subagent delegation.
Use `npm run data:evidence` to verify whether real production feedback exists. It should fail while only sample events and zero form submissions are available.
Use `data/approved-link-intake.csv` after partner approval, then run `npm run links:intake -- data/approved-link-intake.csv data/generated-approved-links.env` to generate a reviewable env file without overwriting `.env.production`.
Use `npm run audit:loop` to generate `docs/commercial-loop-audit.md` and separate completed local work from external revenue evidence that is still missing.
Use `npm run status:live` to generate `docs/live-signal-snapshot.md` from the latest Netlify form-count snapshot and audit output.
Use `npm run organic:board` to generate `docs/organic-search-task-board.md` from `data/organic-search-task-board.csv` after choosing or updating SEO-only acquisition tasks.
Use `npm run search:feedback -- data/real-search-console-performance.csv docs/organic-search-feedback.md` after exporting real Google Search Console performance rows. Sample exports are parser tests, not traffic evidence.
Use `npm run leads:queue -- path/to/netlify-form-submissions.csv docs/lead-follow-up-queue.md` after exporting Netlify Forms leads. The generated queue redacts email addresses and maps each lead to manual follow-up, revenue path, and owner-approval gate.
Use `npm run segments:brief -- path/to/events.jsonl path/to/netlify-form-submissions.csv docs/intent-segment-brief.md` to rank paused-offer, affiliate-click, assessment, and waitlist intent before deciding post-approval launch order.
Use `docs/netlify-launch-runbook.md` for Netlify deploy, environment variables, form checks, function logs, and affiliate redirect verification.
Use `docs/deployment-verification.md` for the latest production deploy verification result.
Use `docs/owner-action-checklist.md` for the external owner actions that cannot be completed from this workspace session.
Use `docs/newsletter-revenue-sequence.md` for the first three opt-in follow-up emails before purchasing a dedicated email service.
Use `docs/organic-search-task-board.md` for the active no-cost acquisition and feedback loop after deploy.
Treat `docs/first-week-growth-plan.md`, `docs/growth-distribution-kit.md`, and `docs/distribution-task-board.md` as legacy references only when they mention social/community channels.
Use `docs/direct-product-experiment.md` for the no-payment Dance Posture Reset Kit waitlist and checkout approval criteria.
Use `docs/experiment-playbook.md` and `data/experiment-log.csv` to turn each report into one next experiment.
Use `docs/case-study-closed-loop.md` for the OpenExamPrep and "closed loop before efficiency" operating lessons.
Use `/contact/` and `/publisher-kit/` as trust assets for reader feedback, correction requests, and affiliate partner review.

## Weekly Operating Loop

1. Monday: review `npm run audit:loop`, `npm run blockers`, readiness blockers, build/validate status, Search Console query/page rows, top landing pages, and outbound clicks.
2. Tuesday: ship one money-page improvement or product comparison section.
3. Wednesday: ship one Search Console-driven title/meta/internal-link/content-depth improvement.
4. Thursday: reconcile affiliate reports against `utm_campaign` and `utm_content`.
5. Friday: decide the next highest-EPC experiment and archive losing CTAs.

Use `npm run report -- path/to/events.jsonl path/to/reconciliation.csv` after exporting Netlify function logs and partner conversion reports. The script accepts structured `danceposturecheck.loop_event` log lines, plain JSONL events, or JSON event arrays.
Use `npm run search:feedback -- data/real-search-console-performance.csv docs/organic-search-feedback.md` after exporting Search Console performance data. If the command fails, we do not yet have real organic-search feedback.
Use `npm run leads:queue -- path/to/netlify-form-submissions.csv docs/lead-follow-up-queue.md` before manual follow-up so newsletter, product-waitlist, and contact leads are handled without exposing raw emails in docs.
Use `npm run segments:brief -- path/to/events.jsonl path/to/netlify-form-submissions.csv docs/intent-segment-brief.md` after lead export to preserve monetizable intent while approved links are still pending. Treat it as prioritization evidence, not commission proof.
Use `npm run links:intake -- data/approved-link-intake.csv data/generated-approved-links.env` after approvals to convert approved rows into local env values, then `npm run check:links -- data/generated-approved-links.env` before copying values into Netlify. Use `npm run check:links -- .env.production` before any revenue deploy to catch placeholder or non-HTTPS affiliate URLs. While placeholders remain, `/go/{offer}` routes must stay paused, must not auto-redirect to `example.com`, and should capture newsletter interest with a `paused-offer-{offer}` source. Use `npm run smoke:revenue -- .env.production` after approved links are in hand to test the complete revenue build locally.
Review `product_sample_download` and `product_waitlist_signup` separately from affiliate EPC so direct product demand does not get mixed with partner conversion quality.
Use `npm run experiment:next -- path/to/events.jsonl path/to/reconciliation.csv --append` to record the selected weekly experiment in `data/experiment-log.csv`.

## First-Revenue Sprint

1. Apply to Udemy and Skillshare once user confirms publisher identity and payout/tax ownership.
2. Run `npm run partner:packet` and review `docs/partner-application-packet.md` before any external submission.
3. Fill `data/approved-link-intake.csv`, run `npm run links:intake`, then replace the six placeholder URLs through Netlify env vars with approved deep links.
4. Rewrite `/courses/` and `online-dance-course-comparison-for-adults` around named products.
5. Run `npm run leads:queue`, then use the 3-email sequence for Netlify Forms leads before selecting a paid email provider.
6. Verify `/contact/` submissions and `/publisher-kit/` review copy before partner applications.
7. Deploy, verify `/go/{offer}` redirects, then monitor affiliate clicks daily.
8. Run the SEO-only task board, generate `docs/organic-search-feedback.md` and `docs/intent-segment-brief.md`, then reconcile traffic, email signups, outbound clicks, and partner reports.

## Case Study Translation

OpenExamPrep shows the free-first education loop: broad indexed intent pages, free utility, comparison against expensive alternatives, newsletter capture, multimedia distribution, and affiliate disclosure. DancePostureCheck should mirror the pattern with posture, balance, rhythm, mobility, dance-style, and course-comparison pages.

The "closed loop before efficiency" rule means DancePostureCheck is not complete when the site builds. Completion requires approved links, tracked outbound clicks, partner conversion evidence, and a weekly experiment chosen from outcome data.

Automation is useful inside the low-risk loop: content generation, static publishing, redirects, event logs, reports, and blocker summaries. Keep a human in the loop for partner applications, payout/tax details, paid tools, medical claims, and direct-product payment decisions.

## Application Evidence

- Udemy: official affiliate page says the program runs on Impact, supports course-specific/sitewide/custom deep links, and reviews applications in 3-4 business days.
- Skillshare: official affiliate page says affiliates can share any Skillshare link, earn 20% for new paid memberships, use a 30-day cookie, and track through Impact.
- STEEZY: official public site supports product fit for dance-specific use cases, but no public affiliate approval has been confirmed; treat it as outreach, not a ready partner.
- DancePlug: official public site describes online dance classes across genres, and the support center exposes a "Submit a request" route. No public affiliate terms were found; treat it as direct outreach only.

Detailed application copy and outreach drafts live in `docs/affiliate-application-kit.md`.
