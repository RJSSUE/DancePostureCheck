# Direct Product Experiment

Goal: validate first-party purchase intent before buying checkout tooling or creating a paid product workflow.

## Offer

Working name: Dance Posture Reset Kit

Positioning: a compact educational practice kit for adult dance learners who want a calmer way to improve posture, balance, rhythm, and mobility between online classes.

Possible format:

- Printable posture stack checklist.
- 7-day balance and weight-transfer drill plan.
- Rhythm confidence tracker.
- Course choice worksheet.

## Current Status

No payment is collected. The `/posture-reset-kit/` page only measures interest through a Netlify `product-waitlist` form and first-party events:

- `product_interest_click`
- `product_sample_download`
- `product_waitlist_signup`

## Decision Rule Before Buying Tools

Ask the user before purchasing, subscribing to, or configuring any paid checkout/email/product-delivery tool.

Do not recommend buying payment tooling until at least one of these no-cost signals appears:

- 25 waitlist signups from relevant pages.
- 50 free sample opens or print/download actions from relevant pages.
- 5 replies asking when the kit launches.
- 3 people selecting a price comfort of `$20-$39`.
- At least 2% waitlist conversion from `/posture-reset-kit/` visitors.

## Weekly Review

Use Netlify Forms and `npm run report -- path/to/events.jsonl path/to/reconciliation.csv`.

Track:

- Source page.
- CTA placement.
- Sample opens or print/download actions.
- Main blocker.
- Price comfort.
- Email replies.
- Product waitlist conversion rate.

The reset-kit links should preserve `source` and `placement` query parameters when they route from assessment results, practice plans, articles, or the free sample. The product waitlist form copies that attribution into the submitted form data and the `product_waitlist_signup` event. In `npm run report`, review the `Direct product funnel` table separately from affiliate EPC. Sample opens and print/download actions are tracked as `product_sample_download`.

## Compliance

- Do not promise medical, injury-prevention, or guaranteed outcome benefits.
- Do not collect payment until the user approves the checkout setup.
- Do not imply the product exists as a finished deliverable until it is ready.
- Keep affiliate recommendations and direct-product interest separate in reporting.
