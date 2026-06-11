# Commercial Experiment Playbook

Use this playbook after each weekly revenue report. The goal is to turn loop data into one concrete improvement, not to admire dashboards.

## Experiment Log

Record experiments in `data/experiment-log.csv`.

Required fields:

- `week_start`
- `experiment_id`
- `hypothesis`
- `page_or_source`
- `cta_placement`
- `offer_id`
- `change_made`
- `success_metric`
- `status`
- `result`
- `next_decision`

## Decision Rules

- If a source gets page views but no assessment starts, improve the first-screen CTA or route users to `/assessment/`.
- If assessment results happen but no practice-plan clicks happen, rewrite the result copy before changing offers.
- If affiliate clicks happen but outbound redirects do not, inspect `/go/{offer}/` and browser logs.
- If outbound clicks happen but partner conversions do not, compare offer fit, partner landing page, and attribution parameters.
- If one source/placement has the highest EPC, make the next article or CTA more like that route.
- If a CTA gets clicks but no downstream action for two review cycles, archive it or move it lower on the page.

## Weekly Review Flow

1. Export Netlify function logs as JSONL.
2. Export partner conversion report as CSV.
3. Run:

```sh
npm run report -- path/to/events.jsonl path/to/reconciliation.csv
npm run experiment:next -- path/to/events.jsonl path/to/reconciliation.csv
```

4. Review the suggested experiment.
5. Append it only when you intend to run it:

```sh
npm run experiment:next -- path/to/events.jsonl path/to/reconciliation.csv --append
```

6. Update `docs/commercial-ops.md` only if the weekly operating loop itself changes.

## Example Hypotheses

- Moving the assessment CTA above the first article recommendation will increase assessment starts.
- Adding a "Before you choose" education link on `/courses/` will increase qualified outbound clicks.
- Rewriting rhythm result copy around one-week repetition will increase practice-plan clicks.
- Replacing generic marketplace language with an approved named product will increase partner conversions.
