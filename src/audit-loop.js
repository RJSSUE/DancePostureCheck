const fs = require("fs");
const path = require("path");
const { site, offers, articles } = require("./site-data");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const outputPath = path.join(root, "docs", "commercial-loop-audit.md");

function exists(relativePath) {
  return fs.existsSync(path.join(root, relativePath));
}

function distExists(relativePath) {
  return fs.existsSync(path.join(dist, relativePath));
}

function readIfExists(relativePath) {
  const filePath = path.join(root, relativePath);
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
}

function readDistIfExists(relativePath) {
  const filePath = path.join(dist, relativePath);
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
}

function isPlaceholderUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname === "example.com" || parsed.hostname.endsWith(".example.com");
  } catch {
    return true;
  }
}

function statusIcon(status) {
  return {
    pass: "PASS",
    blocked: "BLOCKED",
    missing: "MISSING",
    evidence: "NEEDS EVIDENCE"
  }[status];
}

function requirement(id, requirementText, evidence, status, nextAction) {
  return { id, requirementText, evidence, status, nextAction };
}

const appJs = readDistIfExists("assets/app.js");
const homeHtml = readDistIfExists("index.html");
const operationsHtml = readDistIfExists("operations/index.html");
const businessLoopHtml = readDistIfExists("business-loop/index.html");
const productHtml = readDistIfExists("posture-reset-kit/index.html");
const productSampleHtml = readDistIfExists("posture-reset-kit/sample/index.html");
const sitemap = readDistIfExists("sitemap.xml");
const robots = readDistIfExists("robots.txt");
const partnerPacket = readIfExists("docs/partner-application-packet.md");
const caseStudy = readIfExists("docs/case-study-closed-loop.md");
const deploymentReport = readIfExists("docs/deployment-verification.md");
const tracker = readIfExists("data/partner-application-tracker.csv");
const sampleApprovedEnv = readIfExists("data/sample-approved-env");
const reconciliationSample = readIfExists("data/sample-weekly-reconciliation.csv");

const articlePages = articles.filter((article) => distExists(`articles/${article.slug}/index.html`));
const articleCtas = articles.filter((article) =>
  readDistIfExists(`articles/${article.slug}/index.html`).includes(`/go/${article.offerId}/`)
);
const configuredOffers = offers.filter((offer) => !isPlaceholderUrl(offer.url));
const deploymentPassed = /^Status: PASS$/m.test(deploymentReport);
const deploymentFailed = /^Status: FAIL$/m.test(deploymentReport);

const checks = [
  requirement(
    "case-study",
    "Case study lessons from OpenExamPrep and closed-loop-before-efficiency are captured.",
    exists("docs/case-study-closed-loop.md") && caseStudy.includes("OpenExamPrep") && caseStudy.includes("Closed Loop Before Efficiency")
      ? "docs/case-study-closed-loop.md contains source-specific operating rules."
      : "Case study notes are missing or incomplete.",
    exists("docs/case-study-closed-loop.md") && caseStudy.includes("OpenExamPrep") && caseStudy.includes("Closed Loop Before Efficiency") ? "pass" : "missing",
    "Restore the case-study notes and keep the free-first and closed-loop principles explicit."
  ),
  requirement(
    "seo-surface",
    "SEO site exists with at least 10 articles, sitemap, robots, and core indexable pages.",
    `${articlePages.length}/${articles.length} article pages generated; sitemap=${Boolean(sitemap)}; robots=${Boolean(robots)}; home=${Boolean(homeHtml)}.`,
    articlePages.length >= 10 && sitemap.includes("/articles/") && robots.includes("Sitemap:") && distExists("index.html") ? "pass" : "missing",
    "Run npm run build and confirm article pages, sitemap.xml, robots.txt, and home page are generated."
  ),
  requirement(
    "core-pages",
    "Home, articles, assessment, practice plans, courses, disclosure, privacy, contact, publisher kit, product waitlist, business loop, and operations pages exist.",
    "Generated dist pages are checked by path existence.",
    [
      "index.html",
      "articles/index.html",
      "assessment/index.html",
      "practice-plans/index.html",
      "courses/index.html",
      "affiliate-disclosure/index.html",
      "privacy/index.html",
      "contact/index.html",
      "publisher-kit/index.html",
      "posture-reset-kit/index.html",
      "business-loop/index.html",
      "operations/index.html"
    ].every(distExists) ? "pass" : "missing",
    "Run npm run build and restore missing core pages."
  ),
  requirement(
    "article-ctas",
    "Every core article has a contextual tracked affiliate CTA.",
    `${articleCtas.length}/${articles.length} articles include the expected /go/{offer}/ route.`,
    articleCtas.length === articles.length ? "pass" : "missing",
    "Add article-end offer cards or mapped offer IDs for articles without tracked CTAs."
  ),
  requirement(
    "tracking",
    "CTA click, outbound redirect, newsletter, product sample, product waitlist, and assessment events are trackable.",
    "assets/app.js and netlify/functions/events.mts include event collection paths.",
    appJs.includes("affiliate_click") &&
      appJs.includes("affiliate_outbound") &&
      appJs.includes("newsletter_signup") &&
      appJs.includes("product_sample_download") &&
      appJs.includes("product_waitlist_signup") &&
      appJs.includes("assessment_result") &&
      exists("netlify/functions/events.mts")
      ? "pass"
      : "missing",
    "Restore client event tracking and the /api/events Netlify Function."
  ),
  requirement(
    "forms",
    "Newsletter, contact, product sample, and product waitlist lead capture exist without requiring payment.",
    "Generated pages include Netlify Forms markup and no-payment product boundary.",
    homeHtml.includes('name="form-name" value="newsletter"') &&
      readDistIfExists("contact/index.html").includes('name="contact"') &&
      productHtml.includes('name="product-waitlist"') &&
      productHtml.includes("/posture-reset-kit/sample/") &&
      productSampleHtml.includes("Dance Posture Reset Kit sample page") &&
      productSampleHtml.includes("No payment is collected") &&
      productHtml.includes("No payment is collected")
      ? "pass"
      : "missing",
    "Restore Netlify Forms markup for newsletter/contact/product waitlist, restore the free sample, and keep the no-payment boundary."
  ),
  requirement(
    "partner-packet",
    "Affiliate applications and partner outreach are ready for owner review.",
    partnerPacket.includes("Udemy") && partnerPacket.includes("Skillshare") && partnerPacket.includes("STEEZY")
      ? "docs/partner-application-packet.md includes Udemy, Skillshare, and STEEZY sections."
      : "Generated partner packet is missing partner sections.",
    partnerPacket.includes("Udemy") && partnerPacket.includes("Skillshare") && partnerPacket.includes("STEEZY") ? "pass" : "missing",
    "Run npm run partner:packet and review owner-owned fields before external submission."
  ),
  requirement(
    "approved-links",
    "Approved affiliate links replace every placeholder offer URL.",
    `${configuredOffers.length}/${offers.length} offers are configured with non-placeholder URLs in the current environment.`,
    configuredOffers.length === offers.length ? "pass" : "blocked",
    "Get partner approval, set DPC_OFFER_* environment variables, then run npm run check:links -- .env.production."
  ),
  requirement(
    "revenue-smoke",
    "The code path can pass revenue readiness when approved links are supplied.",
    sampleApprovedEnv.includes("DPC_OFFER_BEGINNER_FOUNDATIONS_URL")
      ? "data/sample-approved-env exists for npm run smoke:revenue -- data/sample-approved-env."
      : "No sample approved env exists to prove the revenue gate path.",
    sampleApprovedEnv.includes("DPC_OFFER_BEGINNER_FOUNDATIONS_URL") ? "pass" : "missing",
    "Keep sample-approved-env current and run npm run smoke:revenue -- data/sample-approved-env after gate changes."
  ),
  requirement(
    "launch-evidence",
    "Production deployment has been verified end to end.",
    deploymentPassed
      ? "docs/deployment-verification.md records a passing deploy verification."
      : deploymentFailed
        ? "docs/deployment-verification.md records a failed deploy verification; production does not match the current workspace."
        : "No checked-in deployment verification report proves the current production deploy after these changes.",
    deploymentPassed ? "pass" : deploymentFailed ? "blocked" : "evidence",
    "Deploy the current workspace, run npm run deploy:verify -- https://dance-posture-check.netlify.app, and update docs/deployment-verification.md."
  ),
  requirement(
    "conversion-evidence",
    "At least one real attributed affiliate conversion or commission exists.",
    reconciliationSample.includes("commission_amount")
      ? "Only sample reconciliation data exists; it does not prove real partner revenue."
      : "No partner conversion report evidence exists.",
    "blocked",
    "After approved links are live, reconcile partner reports against affiliate_outbound events and record a real commission."
  ),
  requirement(
    "learning-loop",
    "Weekly reporting can turn click/conversion data into the next experiment.",
    exists("src/report.js") && exists("src/experiment-next.js") && exists("data/experiment-log.csv")
      ? "report, experiment-next, and experiment log files exist."
      : "Weekly report or experiment log tooling is missing.",
    exists("src/report.js") && exists("src/experiment-next.js") && exists("data/experiment-log.csv") ? "pass" : "missing",
    "Run npm run report and npm run experiment:next -- --append on real weekly data."
  ),
  requirement(
    "completion-boundary",
    "Operations page states the loop cannot be called complete without partner conversion evidence.",
    operationsHtml.includes("partner conversion evidence") && businessLoopHtml.includes("Case study translation")
      ? "Generated operations and business-loop pages include completion boundary and case translation."
      : "Completion boundary is missing from generated pages.",
    operationsHtml.includes("partner conversion evidence") && businessLoopHtml.includes("Case study translation") ? "pass" : "missing",
    "Restore the generated business-loop and operations boundary sections."
  )
];

const counts = checks.reduce((acc, check) => {
  acc[check.status] = (acc[check.status] || 0) + 1;
  return acc;
}, {});

const report = `# Commercial Loop Completion Audit

Generated by \`npm run audit:loop\`.

Site origin: ${site.origin}

Summary:

- PASS: ${counts.pass || 0}
- MISSING: ${counts.missing || 0}
- NEEDS EVIDENCE: ${counts.evidence || 0}
- BLOCKED: ${counts.blocked || 0}

Completion rule: this goal is complete only when every row is PASS and the conversion evidence row is backed by real partner data, not samples.

| ID | Requirement | Status | Evidence | Next action |
| --- | --- | --- | --- | --- |
${checks
  .map((check) => `| ${check.id} | ${check.requirementText} | ${statusIcon(check.status)} | ${check.evidence.replace(/\|/g, "\\|")} | ${check.nextAction.replace(/\|/g, "\\|")} |`)
  .join("\n")}

Current conclusion: ${checks.every((check) => check.status === "pass")
    ? "Commercial loop completion is proven by current evidence."
    : "Commercial loop completion is not proven. Continue with the blocked or evidence-needed rows above."}
`;

fs.writeFileSync(outputPath, report);

console.log("DancePostureCheck commercial loop audit");
console.log(`PASS=${counts.pass || 0} MISSING=${counts.missing || 0} NEEDS_EVIDENCE=${counts.evidence || 0} BLOCKED=${counts.blocked || 0}`);
console.log(`Report written to ${path.relative(root, outputPath)}`);

if (!checks.every((check) => check.status === "pass")) {
  console.error("Status: commercial loop is not complete.");
  process.exit(1);
}

console.log("Status: commercial loop completion is proven.");
