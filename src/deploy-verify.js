const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const { articles, offers } = require("./site-data");

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const writeReport = args.includes("--write-report");
const baseArg = args.find((arg) => !arg.startsWith("--"));
const baseUrl = (baseArg || process.env.DPC_VERIFY_URL || "").replace(/\/+$/, "");

if (!baseUrl) {
  console.error("Usage: npm run deploy:verify -- https://your-site.example");
  process.exit(1);
}

function fetchUrl(pathname, options = {}, redirectCount = 0) {
  const url = new URL(pathname, `${baseUrl}/`);
  const client = url.protocol === "http:" ? http : https;
  return new Promise((resolve) => {
    const req = client.request(url, {
      headers: options.headers || {},
      method: options.method || "GET",
      timeout: 10000
    }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => {
        if (
          [301, 302, 303, 307, 308].includes(res.statusCode || 0) &&
          res.headers.location &&
          redirectCount < 5
        ) {
          resolve(fetchUrl(new URL(res.headers.location, url).toString(), options, redirectCount + 1));
          return;
        }
        resolve({ body, headers: res.headers, status: res.statusCode || 0, url: url.toString() });
      });
    });
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", (error) => {
      resolve({ body: "", error: error.message, headers: {}, status: 0, url: url.toString() });
    });
    if (options.body) req.write(options.body);
    req.end();
  });
}

function expect(condition, message, failures) {
  if (!condition) failures.push(message);
}

function hasForm(body, name) {
  return new RegExp(`<form[^>]+name=["']${name}["']`, "i").test(body) ||
    new RegExp(`name=["']form-name["']\\s+value=["']${name}["']`, "i").test(body);
}

function hasApprovedRedirect(offer) {
  try {
    const parsed = new URL(offer.url);
    return parsed.hostname !== "example.com" && !parsed.hostname.endsWith(".example.com");
  } catch {
    return false;
  }
}

function writeDeploymentReport(failures, pages) {
  const reportPath = path.join(root, "docs", "deployment-verification.md");
  const status = failures.length ? "FAIL" : "PASS";
  const summary = failures.length
    ? "the live Netlify deployment is reachable, but it does not match the current commercial-loop build in this workspace."
    : "the live deployment matches the current commercial-loop verification checks.";
  const body = `# Deployment Verification

Last checked: ${new Date().toISOString().slice(0, 10)}

Command:

\`\`\`sh
npm run deploy:verify -- ${baseUrl} --write-report
\`\`\`

Status: ${status}

Summary: ${summary}

${failures.length ? `Failed checks:

${failures.map((failure) => `- ${failure}`).join("\n")}
` : `Passed checks:

- Checked ${pages.length} pages.
- Checked ${articles.length} sitemap article URLs.
- Checked ${offers.length} tracked offer routes.
- Confirmed /api/events accepts a verification event.
`}
Conclusion: ${failures.length
    ? "production deployment evidence exists, but it is negative. The current workspace needs to be deployed to Netlify and verified again before the commercial loop can claim production readiness."
    : "production deployment evidence is positive. Continue to approved affiliate links and real conversion evidence before claiming commercial-loop completion."}

Next action:

${failures.length
    ? "1. Deploy the current workspace build to Netlify.\n2. Confirm Netlify Functions are enabled and `/api/events` is available.\n3. Run `npm run deploy:verify -- https://dance-posture-check.netlify.app --write-report`.\n4. Keep `Status: PASS` only after the command passes."
    : "1. Keep this report with the deployed release notes.\n2. Re-run after any build, Netlify Function, form, or routing change.\n3. Do not treat deployment verification as revenue proof without real partner conversion evidence."}
`;
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, body);
}

async function main() {
  const failures = [];
  const pages = [
    "/",
    "/dance-posture/",
    "/assessment/",
    "/practice-plans/",
    "/posture-reset-kit/",
    "/posture-reset-kit/sample/",
    "/courses/",
    "/contact/",
    "/publisher-kit/",
    "/affiliate-disclosure/",
    "/privacy/",
    "/sitemap.xml",
    "/rss.xml"
  ];

  for (const pathname of pages) {
    const response = await fetchUrl(pathname);
    expect(response.status >= 200 && response.status < 300, `${pathname} returned ${response.status || response.error}`, failures);
    if (pathname === "/sitemap.xml") expect(response.body.includes("<urlset"), "/sitemap.xml missing urlset", failures);
    if (pathname === "/rss.xml") expect(response.body.includes("<rss"), "/rss.xml missing rss root", failures);
    if (!pathname.endsWith(".xml")) {
      expect(response.body.includes('rel="canonical"'), `${pathname} missing canonical`, failures);
      expect(response.body.includes("<h1"), `${pathname} missing h1`, failures);
    }
  }

  const home = await fetchUrl("/");
  expect(hasForm(home.body, "newsletter"), "Home missing Netlify newsletter form", failures);
  expect(home.body.includes('application/rss+xml'), "Home missing RSS alternate link", failures);

  const contact = await fetchUrl("/contact/");
  expect(hasForm(contact.body, "contact"), "Contact page missing Netlify contact form", failures);

  const product = await fetchUrl("/posture-reset-kit/");
  expect(hasForm(product.body, "product-waitlist"), "Posture reset kit missing waitlist form", failures);
  expect(product.body.includes("No payment is collected"), "Posture reset kit missing no-payment language", failures);
  expect(product.body.includes("/posture-reset-kit/sample/"), "Posture reset kit missing free sample link", failures);

  const productSample = await fetchUrl("/posture-reset-kit/sample/");
  expect(productSample.body.includes("Dance Posture Reset Kit sample page"), "Posture reset kit sample missing sample title", failures);
  expect(productSample.body.includes("product-sample-download"), "Posture reset kit sample missing download tracking", failures);

  const publisherKit = await fetchUrl("/publisher-kit/");
  expect(publisherKit.body.includes('name="robots" content="noindex"'), "Publisher kit must be noindex", failures);
  expect(publisherKit.body.includes("Candidate offer map"), "Publisher kit missing offer map", failures);

  const courses = await fetchUrl("/courses/");
  for (const offer of offers) {
    expect(courses.body.includes(`/go/${offer.id}/`), `/courses/ missing tracked route for ${offer.id}`, failures);
    const route = await fetchUrl(`/go/${offer.id}/`);
    expect(route.status >= 200 && route.status < 300, `/go/${offer.id}/ returned ${route.status || route.error}`, failures);
    expect(route.body.includes("noindex"), `/go/${offer.id}/ should be noindex`, failures);
    if (hasApprovedRedirect(offer)) {
      expect(route.body.includes("DPC_REDIRECT") && route.body.includes("utm_source"), `/go/${offer.id}/ missing approved outbound redirect`, failures);
    } else {
      expect(route.body.includes("Candidate route paused"), `/go/${offer.id}/ placeholder route should be paused`, failures);
      expect(route.body.includes(`paused-offer-${offer.id}`), `/go/${offer.id}/ placeholder route missing paused-offer newsletter source`, failures);
      expect(hasForm(route.body, "newsletter"), `/go/${offer.id}/ placeholder route missing newsletter capture`, failures);
      expect(route.body.includes(`name="offer" value="${offer.id}"`), `/go/${offer.id}/ placeholder route missing offer intent field`, failures);
      expect(route.body.includes(`name="platform" value="${offer.platform}"`), `/go/${offer.id}/ placeholder route missing platform intent field`, failures);
      expect(route.body.includes('name="intent"'), `/go/${offer.id}/ placeholder route missing reader intent field`, failures);
      expect(route.body.includes(`name="env_name" value="${offer.envName}"`), `/go/${offer.id}/ placeholder route missing env-name intent field`, failures);
      expect(!route.body.includes("DPC_REDIRECT"), `/go/${offer.id}/ placeholder route must not auto redirect`, failures);
      expect(!route.body.includes(offer.url) && !route.body.includes("https://example.com/affiliate/"), `/go/${offer.id}/ placeholder route must not expose placeholder affiliate URL`, failures);
    }
  }

  const sitemap = await fetchUrl("/sitemap.xml");
  for (const article of articles) {
    expect(sitemap.body.includes(`/articles/${article.slug}/`), `sitemap missing ${article.slug}`, failures);
  }

  const eventResponse = await fetchUrl("/api/events", {
    body: JSON.stringify({
      at: new Date().toISOString(),
      event: "page_view",
      path: "/deploy-verify",
      payload: { title: "Deploy verify" }
    }),
    headers: { "content-type": "application/json" },
    method: "POST"
  });
  expect(eventResponse.status >= 200 && eventResponse.status < 300, `/api/events returned ${eventResponse.status || eventResponse.error}`, failures);

  if (failures.length) {
    if (writeReport) writeDeploymentReport(failures, pages);
    console.error(`Deploy verification failed for ${baseUrl}`);
    for (const failure of failures) console.error(`- ${failure}`);
    process.exit(1);
  }

  if (writeReport) writeDeploymentReport([], pages);
  console.log(`Deploy verification passed for ${baseUrl}`);
  console.log(`Checked ${pages.length} pages, ${articles.length} sitemap articles, ${offers.length} offer routes, and /api/events.`);
}

main();
