# First Week Growth Plan

Goal: create the first measurable acquisition loop without paid spend. The operating metric is useful traffic that reaches an assessment, practice plan, newsletter form, or tracked course route.

## Guardrails

- Do not post affiliate links directly into communities. Link to educational pages first.
- Do not claim medical, injury-prevention, or guaranteed posture correction outcomes.
- Do not use fake testimonials, fake traffic numbers, or fake partner approvals.
- Respect each community's self-promotion rules.
- Keep disclosure visible on pages with course recommendations.

## Day 1: Indexing And Technical Signals

- Deploy the latest build.
- Submit `/sitemap.xml` in Google Search Console.
- Confirm `/rss.xml` loads and contains all 10 article URLs.
- Verify Netlify Forms shows the `newsletter` form after one test signup.
- Verify Netlify function logs show `page_view`, `assessment_result`, and `affiliate_click`.

## Day 2: Money Page Refresh

- Review `/courses/` and make sure each candidate has a clear status: approved affiliate, application pending, or outreach required.
- Pick one top intent to prioritize: beginner foundations, posture/alignment, rhythm, or mobility.
- Improve the matching article so the CTA placement is natural and not forced.
- Record the change in the weekly reconciliation CSV notes column.

## Day 3: Community Research

Find 10 places where adult beginners discuss dance learning friction. Look for recurring questions, not places to spam.

Research fields:

```csv
community,platform,topic_pattern,allowed_links,moderation_notes,potential_page,next_action
```

Example topic patterns:

- "I feel awkward learning dance as an adult."
- "How do I stop looking stiff?"
- "Can online dance classes work for beginners?"
- "How do I improve rhythm?"

## Day 4: Educational Post Drafts

### Adult Beginner Post

Title: One posture check that helped me make online dance practice less overwhelming

Body:

I noticed a lot of adult beginners try to fix feet, arms, rhythm, and posture at the same time. A simpler first step is filming 10 seconds and checking one thing: do the ribs and pelvis stay stacked when the feet move?

I wrote a short self-check and practice route here: `https://dance-posture-check.netlify.app/dance-posture/`

No medical claims, just a beginner-friendly way to choose what to practice next. Curious if others use video review or avoid it because it feels awkward.

### Course Comparison Post

Title: How do you choose an online dance course without getting lost?

Body:

I am testing a simple filter for adult beginners: choose by the blocker first, style second.

- Lost before the first count: beginner foundations
- Collapsed lines: posture/alignment
- Losing music: rhythm
- Stiff movement: mobility

I put the comparison framework here: `https://dance-posture-check.netlify.app/courses/`

What criteria do you use before paying for a dance course?

## Day 5: Search Asset Expansion

Turn the best community question into one new article brief:

```md
# Article Brief

Target query:
Reader problem:
Self-check:
Practice plan link:
Course candidate:
Affiliate disclosure placement:
Success metric:
```

Do not publish thin content. One useful article beats five generic pages.

## Day 6: Newsletter Follow-Up

- Export Netlify Forms submissions.
- Run `npm run leads:queue -- path/to/netlify-form-submissions.csv docs/lead-follow-up-queue.md`.
- Run `npm run segments:brief -- path/to/events.jsonl path/to/netlify-form-submissions.csv docs/intent-segment-brief.md`.
- Send Email 1 from `docs/newsletter-revenue-sequence.md` manually if no provider is connected.
- Record replies or unsubscribes.
- Do not send course CTAs until approved affiliate links are configured.

## Day 7: Loop Review

Fill one row in `/ops/weekly-reconciliation-template.csv`.

Review:

- Which landing pages got visits?
- Which pages generated assessment results?
- Which CTAs got affiliate clicks?
- Did any source generate newsletter signups?
- Which CTA should be rewritten, moved, or removed?

Decision rule: keep the source/page/CTA combination with the highest useful downstream action rate, not the highest vanity traffic.
