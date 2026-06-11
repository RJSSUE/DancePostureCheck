# Cloudflare Pages Runbook

Purpose: publish a free fallback URL when Netlify deploy credits are exhausted. This is primarily for Google Search Console verification and organic-search testing.

## Current Fit

- Static output: `dist`
- Build command: `npm run build`
- Pages Functions directory: `functions`
- Event endpoint: `/api/events`

Cloudflare Pages can serve the static site and run the included `functions/api/events.js` endpoint. Netlify Forms are not portable to Cloudflare; lead capture remains Netlify-only until a Cloudflare-compatible lead endpoint or external form tool is approved.

## Deploy Command

Wrangler 4 requires Node 22+. In this Codex workspace, use the bundled Node runtime:

```sh
/Users/sue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/dpc-wrangler-cli/node_modules/wrangler/bin/wrangler.js login
/Users/sue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/dpc-wrangler-cli/node_modules/wrangler/bin/wrangler.js pages deploy dist --project-name dance-posture-check
```

If login opens Cloudflare, the owner must complete password, SSO, CAPTCHA, and 2FA. The agent must not inspect or enter passwords or one-time codes.

## Post-Deploy Checks

After Cloudflare returns a `*.pages.dev` URL:

```sh
npm run deploy:verify -- https://returned-url.pages.dev --write-report
node -e "fetch('https://returned-url.pages.dev/').then(r=>r.text()).then(t=>console.log(t.includes('google-site-verification') ? 'verification meta present' : 'verification meta missing'))"
```

Then create a new Google Search Console URL-prefix property for the Cloudflare URL. A Cloudflare URL cannot verify the old Netlify URL.

## OpenExamPrep Pattern

OpenExamPrep's public response headers and HTML indicate Vercel + Next.js, not Cloudflare:

- `server: Vercel`
- `x-nextjs-prerender: 1`
- `/_next/static/...` assets
- Clerk authentication script
- Google Analytics, AdSense, and Ezoic scripts

The transferable lesson is not the host. The pattern is: programmatic SEO pages, free utility, broad category hubs, RSS/blog, newsletter capture, AI help, clear comparison against paid alternatives, and monetization only after traffic intent is proven.
