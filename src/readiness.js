const fs = require("fs");
const path = require("path");
const { site, offers, articles } = require("./site-data");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const blockers = [];
const warnings = [];

function exists(relativePath) {
  return fs.existsSync(path.join(root, relativePath));
}

function distExists(relativePath) {
  return fs.existsSync(path.join(dist, relativePath));
}

function isPlaceholderUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname === "example.com" || parsed.hostname.endsWith(".example.com");
  } catch {
    return true;
  }
}

for (const offer of offers) {
  if (isPlaceholderUrl(offer.url)) {
    blockers.push(`${offer.id}: replace placeholder affiliate URL (${offer.url})`);
  }

  const genericName = /foundations|basics|starter|course|posture|rhythm/i.test(offer.name);
  if (genericName && !/(Udemy|Skillshare|STEEZY|MasterClass|CLI|DancePlug|Glo)/i.test(offer.name)) {
    warnings.push(`${offer.id}: offer name appears category-like; use approved product/platform naming once accepted`);
  }
}

if (site.origin.includes("netlify.app")) {
  warnings.push(`site.origin is still the Netlify default domain (${site.origin}); use the production domain before serious outreach`);
}

if (!site.origin.startsWith("https://")) {
  blockers.push("site.origin must be an https production origin");
}

const comparisonArticle = articles.find((article) => article.slug === "online-dance-course-comparison-for-adults");
if (!comparisonArticle) {
  blockers.push("missing online dance course comparison article money page");
}

if (!distExists("index.html") || !distExists("sitemap.xml")) {
  blockers.push("missing core dist output; run npm run build before readiness");
}

if (!distExists("operations/index.html")) {
  blockers.push("missing noindex operations page");
}

if (!distExists("contact/index.html")) {
  blockers.push("missing public contact page for partner and reader trust");
}

if (!distExists("posture-reset-kit/index.html")) {
  blockers.push("missing direct product waitlist page for first-party demand validation");
}

if (!distExists("posture-reset-kit/sample/index.html")) {
  blockers.push("missing direct product sample page for first-party demand validation");
}

if (!distExists("publisher-kit/index.html")) {
  blockers.push("missing publisher kit for affiliate review");
}

if (!distExists("ops/weekly-reconciliation-template.csv")) {
  blockers.push("missing weekly reconciliation CSV template");
}

if (!exists("netlify/functions/events.mts")) {
  blockers.push("missing /api/events Netlify Function");
}

const homeHtml = distExists("index.html")
  ? fs.readFileSync(path.join(dist, "index.html"), "utf8")
  : "";
if (!homeHtml.includes('data-netlify="true"') || !homeHtml.includes('name="form-name" value="newsletter"')) {
  blockers.push("newsletter form is not configured for Netlify Forms lead capture");
}

const netlifyToml = exists("netlify.toml")
  ? fs.readFileSync(path.join(root, "netlify.toml"), "utf8")
  : "";
if (!netlifyToml.includes("[functions]") || !netlifyToml.includes('directory = "netlify/functions"')) {
  blockers.push("netlify.toml does not configure Netlify Functions");
}

if (!exists("docs/commercial-ops.md")) {
  warnings.push("docs/commercial-ops.md is missing; keep commercial operating notes for handoff");
}

if (!exists("docs/affiliate-application-kit.md")) {
  blockers.push("missing affiliate application kit for no-cost partner applications");
}

if (!exists("docs/newsletter-revenue-sequence.md")) {
  blockers.push("missing newsletter revenue sequence for lead follow-up");
}

if (!exists("docs/direct-product-experiment.md")) {
  blockers.push("missing direct product experiment doc");
}

if (!exists("src/report.js")) {
  blockers.push("missing revenue report script for weekly EPC review");
}

if (!exists("docs/first-week-growth-plan.md")) {
  blockers.push("missing first-week no-cost growth plan");
}

if (!exists("docs/growth-distribution-kit.md")) {
  blockers.push("missing no-cost growth distribution kit");
}

if (!exists("docs/netlify-launch-runbook.md")) {
  blockers.push("missing Netlify launch runbook");
}

if (!exists(".env.example")) {
  blockers.push("missing .env.example for production affiliate URL setup");
}

if (!exists("src/check-links.js")) {
  blockers.push("missing affiliate link checker for production env setup");
}

if (!exists("src/smoke-revenue.js")) {
  blockers.push("missing revenue smoke script for production env setup");
}

console.log("DancePostureCheck revenue readiness");
console.log(`Offers checked: ${offers.length}`);
console.log(`Articles checked: ${articles.length}`);

if (warnings.length) {
  console.log("\nWarnings:");
  for (const warning of warnings) console.log(`- ${warning}`);
}

if (blockers.length) {
  console.error("\nRevenue blockers:");
  for (const blocker of blockers) console.error(`- ${blocker}`);
  console.error("\nStatus: NOT revenue-ready. Build/SEO validation may pass, but live monetization is blocked.");
  process.exit(1);
}

console.log("\nStatus: revenue-ready gate passed.");
