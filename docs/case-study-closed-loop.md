# Case Study Notes: Closed Loop Before Efficiency

## Sources Reviewed

- OpenExamPrep home page: `https://open-exam-prep.com/`
- Ran Chen article: `https://ranchen.org/content/20260603-rancheng-article-ai-efficiency-is-boring`

## Reusable Pattern

The useful lesson is not "build more AI features." The lesson is to connect a narrow audience, a free high-trust utility, a low-friction monetization path, and a feedback report that proves which route earns money.

For DancePostureCheck, the commercial loop should stay small:

1. Capture adult beginner dance search intent.
2. Give free posture self-checks, practice plans, and comparison pages.
3. Route qualified learners to relevant online dance course partners.
4. Track outbound clicks by page, offer, and CTA placement.
5. Reconcile partner conversions weekly.
6. Use the winning page and placement to decide the next content or CTA experiment.

## What OpenExamPrep Proves

OpenExamPrep demonstrates a free-first education funnel:

- Large indexed surface area across exam categories and exam pages.
- Free study guides, practice questions, flashcards, and AI help as trust-building utility.
- Clear category navigation that lets visitors drill from broad domain to exact intent.
- Comparison against expensive incumbents to make the free value proposition obvious.
- Newsletter capture, multimedia distribution, and partner/affiliate disclosure assets.
- Low-friction monetization through affiliate/ad logic rather than forcing early payment.

DancePostureCheck translation:

- Treat dance posture topics like exam intent pages: posture, balance, rhythm, mobility, ballet, jazz, Latin, and course comparison.
- Keep the first value exchange free: article, self-check, practice plan, newsletter.
- Make course recommendations contextual, not generic.
- Keep pricing claims and affiliate status explicit so partner review is cleaner.
- Add more pages only when they connect to a measurable course-click or waitlist outcome.

## What The "Closed Loop Before Efficiency" Article Adds

The article's strongest operating rule is "close the loop first, then optimize." A loop is not closed because content exists or code builds. It is closed only when the business endpoint can be verified.

DancePostureCheck completion definition:

- Acquisition exists: indexed pages receive search or referral visits.
- Activation exists: assessment and practice-plan events show visitors identify a learning route.
- Monetization exists: approved affiliate URLs are configured and outbound clicks are tracked.
- Revenue evidence exists: partner reports show at least one attributed conversion or commission.
- Learning exists: weekly report identifies the next experiment from real outcome data.

## Automation Boundary

Automate now:

- Static site generation.
- SEO page publishing.
- Sitemap, RSS, and robots output.
- Affiliate redirect UTM construction.
- Event collection for page views, assessment results, newsletter signups, product waitlist signups, affiliate clicks, and outbound redirects.
- Local reports from Netlify logs and partner reconciliation CSVs.
- Blocker reports from the partner application tracker.

Keep Human-in-the-loop:

- Affiliate applications that require publisher identity, payout, tax, or bank details.
- Partner outreach that creates commercial commitments.
- Any medical, therapeutic, or guaranteed outcome language.
- Paid ads, paid tools, domain purchases, checkout setup, or subscription commitments.
- Final choice to launch a paid direct product.

## Next Experiments

1. Get approved Udemy and Skillshare links, then run `npm run smoke:revenue -- .env.production`.
2. Replace generic course claims on `/courses/` after approved links are available.
3. Publish three more pages only if each maps to one tracked offer or product-waitlist route.
4. Use `npm run report` and `npm run experiment:next -- --append` after the first week of real events.
5. If affiliate approval stalls, use the Dance Posture Reset Kit waitlist as the alternate first-revenue path, but do not collect payment before user approval.

## Operating Principle

Do not chase AI feature completeness before revenue proof. The narrow loop is:

`search intent -> free self-check -> practice route -> tracked offer click -> attributed commission -> next experiment`

Everything else is useful only if it strengthens that chain.
