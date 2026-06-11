# Deployment Verification

Last checked: 2026-06-10

Command:

```sh
npm run deploy:verify -- https://dance-posture-check.netlify.app --write-report
```

Status: PASS

Summary: the live deployment matches the current commercial-loop verification checks.

Passed checks:

- Checked 13 pages.
- Checked 10 sitemap article URLs.
- Checked 6 tracked offer routes.
- Confirmed /api/events accepts a verification event.

Conclusion: production deployment evidence is positive. Continue to approved affiliate links and real conversion evidence before claiming commercial-loop completion.

Next action:

1. Keep this report with the deployed release notes.
2. Re-run after any build, Netlify Function, form, or routing change.
3. Do not treat deployment verification as revenue proof without real partner conversion evidence.
