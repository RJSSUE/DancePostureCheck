const fs = require("fs");
const path = require("path");
const { articles, offers, practicePlans, faqs, loopStages, caseStudyRules } = require("./site-data");

const dist = path.resolve(__dirname, "..", "dist");
const root = path.resolve(__dirname, "..");
const requiredPages = [
  "index.html",
  "articles/index.html",
  "assessment/index.html",
  "practice-plans/index.html",
  "posture-reset-kit/index.html",
  "posture-reset-kit/sample/index.html",
  "courses/index.html",
  "business-loop/index.html",
  "operations/index.html",
  "affiliate-disclosure/index.html",
  "privacy/index.html",
  "contact/index.html",
  "publisher-kit/index.html",
  "google23346d5a6e2caddb.html",
  "robots.txt",
  "sitemap.xml",
  "rss.xml"
];

const failures = [];

function isPlaceholderUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname === "example.com" || parsed.hostname.endsWith(".example.com");
  } catch {
    return true;
  }
}

function read(relativePath) {
  const filePath = path.join(dist, relativePath);
  if (!fs.existsSync(filePath)) {
    failures.push(`Missing ${relativePath}`);
    return "";
  }
  return fs.readFileSync(filePath, "utf8");
}

for (const page of requiredPages) read(page);

for (const article of articles) {
  const html = read(`articles/${article.slug}/index.html`);
  if (!html.includes("<h1>")) failures.push(`${article.slug} missing h1`);
  if (!html.includes('rel="canonical"')) failures.push(`${article.slug} missing canonical`);
  if (!html.includes("Affiliate disclosure")) failures.push(`${article.slug} missing affiliate disclosure`);
  if (!html.includes(`/go/${article.offerId}/`)) failures.push(`${article.slug} missing tracked CTA`);
  if (article.relatedLinks && !html.includes("Related next steps")) failures.push(`${article.slug} missing related links block`);
  for (const [href] of article.relatedLinks || []) {
    if (!html.includes(`href="${href}"`)) failures.push(`${article.slug} missing related link ${href}`);
  }
}

for (const offer of offers) {
  const html = read(`go/${offer.id}/index.html`);
  if (!html.includes("noindex")) failures.push(`${offer.id} redirect should be noindex`);
  if (isPlaceholderUrl(offer.url)) {
    if (!html.includes("Candidate route paused")) failures.push(`${offer.id} placeholder route should be paused`);
    if (!html.includes(`paused-offer-${offer.id}`)) failures.push(`${offer.id} placeholder route missing paused-offer newsletter source`);
    if (!html.includes('name="form-name" value="newsletter"')) failures.push(`${offer.id} placeholder route missing newsletter capture`);
    if (!html.includes(`name="offer" value="${offer.id}"`)) failures.push(`${offer.id} placeholder route missing offer intent field`);
    if (!html.includes(`name="platform" value="${offer.platform}"`)) failures.push(`${offer.id} placeholder route missing platform intent field`);
    if (!html.includes('name="intent"')) failures.push(`${offer.id} placeholder route missing reader intent field`);
    if (html.includes("DPC_REDIRECT")) failures.push(`${offer.id} placeholder route must not auto redirect`);
    if (html.includes(offer.url) || html.includes("https://example.com/affiliate/")) failures.push(`${offer.id} placeholder route must not expose placeholder affiliate URL`);
  } else if (!html.includes("utm_source") || !html.includes("DPC_REDIRECT")) {
    failures.push(`${offer.id} approved redirect missing UTM target`);
  }
}

const sitemap = read("sitemap.xml");
for (const article of articles) {
  if (!sitemap.includes(`/articles/${article.slug}/`)) {
    failures.push(`Sitemap missing ${article.slug}`);
  }
}

const courseHtml = read("courses/index.html");
for (const offer of offers) {
  if (!courseHtml.includes(`/go/${offer.id}/`)) {
    failures.push(`Courses page missing ${offer.id}`);
  }
  if (!courseHtml.includes(offer.name)) {
    failures.push(`Courses page missing named candidate ${offer.name}`);
  }
  if (!courseHtml.includes(offer.affiliateStatus)) {
    failures.push(`Courses page missing affiliate status for ${offer.id}`);
  }
}
for (const articlePath of [
  "/articles/online-dance-course-comparison-for-adults/",
  "/articles/ballet-posture-for-adult-beginners/",
  "/articles/jazz-dance-arm-placement-mistakes/",
  "/articles/latin-dance-weight-transfer-basics/",
  "/articles/dance-flexibility-vs-mobility/",
  "/articles/find-rhythm-when-learning-dance-online/"
]) {
  if (!courseHtml.includes(articlePath)) failures.push(`Courses page missing before-you-choose link ${articlePath}`);
}

const practiceHtml = read("practice-plans/index.html");
for (const plan of practicePlans) {
  if (!practiceHtml.includes(`id="${plan.id}"`)) {
    failures.push(`Practice plans page missing ${plan.id}`);
  }
  if (!practiceHtml.includes(`/go/${plan.offerId}/`)) {
    failures.push(`Practice plan ${plan.id} missing tracked offer`);
  }
}
if (!practiceHtml.includes("practice-product-experiment")) failures.push("Practice plans page missing product experiment panel");
if (!practiceHtml.includes('data-track="product-interest-click" data-source="practice-plans" data-placement="context-panel"')) {
  failures.push("Practice plans page missing tracked reset kit interest CTA");
}
if (!practiceHtml.includes("No payment is collected while demand is being validated")) {
  failures.push("Practice plans product experiment must keep the no-payment boundary clear");
}

const loopHtml = read("business-loop/index.html");
for (const [stage] of loopStages) {
  if (!loopHtml.includes(stage)) failures.push(`Business loop missing ${stage}`);
}
for (const [rule] of caseStudyRules) {
  if (!loopHtml.includes(rule)) failures.push(`Business loop missing case study rule ${rule}`);
}
if (!loopHtml.includes("Case study translation")) failures.push("Business loop missing case study translation section");
for (const faq of faqs) {
  if (!loopHtml.includes(faq.question)) failures.push(`Business loop missing FAQ: ${faq.question}`);
}

const operationsHtml = read("operations/index.html");
if (!operationsHtml.includes('name="robots" content="noindex"')) failures.push("Operations page must be noindex");
if (!operationsHtml.includes("Closed-loop boundary")) failures.push("Operations page missing closed-loop boundary");
if (!operationsHtml.includes("partner conversion evidence")) failures.push("Operations page missing commission evidence boundary");
for (const offer of offers) {
  if (!operationsHtml.includes(offer.envName)) failures.push(`Operations page missing env var for ${offer.id}`);
}
if (!operationsHtml.includes("/ops/weekly-reconciliation-template.csv")) failures.push("Operations page missing reconciliation CSV link");

const homeHtml = read("index.html");
if (!homeHtml.includes("newsletter-form")) failures.push("Home page missing newsletter capture");
if (!homeHtml.includes('application/rss+xml')) failures.push("Home page missing RSS alternate link");
if (!homeHtml.includes('data-netlify="true"')) failures.push("Newsletter form missing Netlify Forms attribute");
if (!homeHtml.includes('name="form-name" value="newsletter"')) failures.push("Newsletter form missing Netlify form-name");
for (const hiddenField of ['name="offer"', 'name="platform"', 'name="intent"', 'name="env_name"']) {
  if (!homeHtml.includes(hiddenField)) failures.push(`Newsletter form missing standard hidden field ${hiddenField}`);
}
if (!homeHtml.includes('netlify-honeypot="bot-field"')) failures.push("Newsletter form missing honeypot");
if (!homeHtml.includes("How we compare")) failures.push("Home page missing comparison section");

const googleVerificationHtml = read("google23346d5a6e2caddb.html");
if (!googleVerificationHtml.includes("google-site-verification: google23346d5a6e2caddb.html")) {
  failures.push("Google Search Console verification file missing expected token");
}

const assessmentHtml = read("assessment/index.html");
const appJs = read("assets/app.js");
if (!assessmentHtml.includes("offer-data")) failures.push("Assessment missing offer data");
if (!appJs.includes("practice-plan-click")) failures.push("Assessment missing free practice-plan path");
if (!appJs.includes("practice_plan_click")) failures.push("Practice-plan click tracking is missing");
if (!appJs.includes("newsletter_signup")) failures.push("Newsletter tracking is missing");
if (!appJs.includes('formData.get("offer")')) failures.push("Newsletter tracking missing offer intent payload");
if (!appJs.includes('formData.get("platform")')) failures.push("Newsletter tracking missing platform payload");
if (!appJs.includes('formData.get("intent")')) failures.push("Newsletter tracking missing reader intent payload");
if (!appJs.includes("contact_submit")) failures.push("Contact tracking is missing");
if (!appJs.includes("product-interest-click")) failures.push("Product interest click tracking is missing");
if (!appJs.includes("product-sample-download")) failures.push("Product sample download tracking is missing");
if (!appJs.includes("product_waitlist_signup")) failures.push("Product waitlist tracking is missing");
if (!appJs.includes("cleanAttribution")) failures.push("Product waitlist attribution sanitization is missing");
if (!appJs.includes("attributionSource")) failures.push("Product waitlist source attribution is missing");
if (!appJs.includes("/api/events")) failures.push("Production event endpoint is missing from client tracking");
if (!appJs.includes("navigator.sendBeacon")) failures.push("Affiliate-safe event beacon is missing");
if (!appJs.includes("application/x-www-form-urlencoded")) failures.push("Newsletter AJAX form submission is missing");

const functionPath = path.join(root, "netlify", "functions", "events.mts");
if (!fs.existsSync(functionPath)) {
  failures.push("Missing Netlify events function");
} else {
  const functionSource = fs.readFileSync(functionPath, "utf8");
  if (!functionSource.includes('path: "/api/events"')) failures.push("Events function missing /api/events route");
  if (!functionSource.includes("danceposturecheck.loop_event")) failures.push("Events function missing structured loop log");
  if (!functionSource.includes("allowedEvents")) failures.push("Events function missing allowlist");
  if (!functionSource.includes("practice_plan_click")) failures.push("Events function missing practice-plan click event");
  if (!functionSource.includes("contact_submit")) failures.push("Events function missing contact submit event");
  if (!functionSource.includes("product_interest_click")) failures.push("Events function missing product interest click event");
  if (!functionSource.includes("product_sample_download")) failures.push("Events function missing product sample download event");
  if (!functionSource.includes("product_waitlist_signup")) failures.push("Events function missing product waitlist event");
}

const netlifyToml = fs.readFileSync(path.join(root, "netlify.toml"), "utf8");
if (!netlifyToml.includes("[functions]")) failures.push("netlify.toml missing functions config");
if (!netlifyToml.includes('directory = "netlify/functions"')) failures.push("netlify.toml missing functions directory");

const serverSource = fs.readFileSync(path.join(root, "src", "server.js"), "utf8");
if (!serverSource.includes('req.url === "/api/events"')) failures.push("Local dev server missing /api/events stub");

const reportPath = path.join(root, "src", "report.js");
if (!fs.existsSync(reportPath)) {
  failures.push("Missing revenue report script");
} else {
  const reportSource = fs.readFileSync(reportPath, "utf8");
  for (const phrase of ["danceposturecheck.loop_event", "affiliate_outbound", "commission", "epc", "Affiliate route prompt", "Direct product funnel", "product_sample_downloads", "product_waitlist_signups"]) {
    if (!reportSource.includes(phrase)) failures.push(`Revenue report script missing ${phrase}`);
  }
}

const checkLinksPath = path.join(root, "src", "check-links.js");
if (!fs.existsSync(checkLinksPath)) {
  failures.push("Missing affiliate link checker");
} else {
  const checkLinksSource = fs.readFileSync(checkLinksPath, "utf8");
  for (const phrase of ["DPC_SITE_ORIGIN", "placeholder", "https", "affiliate link configuration"]) {
    if (!checkLinksSource.includes(phrase)) failures.push(`Affiliate link checker missing ${phrase}`);
  }
}

const approvedLinksEnvPath = path.join(root, "src", "approved-links-env.js");
if (!fs.existsSync(approvedLinksEnvPath)) {
  failures.push("Missing approved link intake env generator");
} else {
  const approvedLinksEnvSource = fs.readFileSync(approvedLinksEnvPath, "utf8");
  for (const phrase of ["approved-link-intake.csv", "generated-approved-links.env", "status must be approved", "Refusing to overwrite .env.production", "partner-approved links"]) {
    if (!approvedLinksEnvSource.includes(phrase)) failures.push(`Approved link env generator missing ${phrase}`);
  }
}

const deployVerifyPath = path.join(root, "src", "deploy-verify.js");
if (!fs.existsSync(deployVerifyPath)) {
  failures.push("Missing deploy verification script");
} else {
  const deployVerifySource = fs.readFileSync(deployVerifyPath, "utf8");
  for (const phrase of ["/api/events", "/publisher-kit/", "/sitemap.xml", "Deploy verification passed", "redirectCount", "hasApprovedRedirect", "offer intent field", "platform intent field", "reader intent field"]) {
    if (!deployVerifySource.includes(phrase)) failures.push(`Deploy verification script missing ${phrase}`);
  }
}

const experimentNextPath = path.join(root, "src", "experiment-next.js");
if (!fs.existsSync(experimentNextPath)) {
  failures.push("Missing experiment suggestion script");
} else {
  const experimentNextSource = fs.readFileSync(experimentNextPath, "utf8");
  for (const phrase of ["product_waitlist_signup", "affiliate_outbound", "experiment-log.csv", "--append"]) {
    if (!experimentNextSource.includes(phrase)) failures.push(`Experiment suggestion script missing ${phrase}`);
  }
}

const smokeRevenuePath = path.join(root, "src", "smoke-revenue.js");
if (!fs.existsSync(smokeRevenuePath)) {
  failures.push("Missing revenue smoke script");
} else {
  const smokeSource = fs.readFileSync(smokeRevenuePath, "utf8");
  for (const phrase of ["check-links.js", "build.js", "validate.js", "readiness.js"]) {
    if (!smokeSource.includes(phrase)) failures.push(`Revenue smoke script missing ${phrase}`);
  }
}

const leadFollowupPath = path.join(root, "src", "lead-followup.js");
if (!fs.existsSync(leadFollowupPath)) {
  failures.push("Missing lead follow-up queue script");
} else {
  const leadFollowupSource = fs.readFileSync(leadFollowupPath, "utf8");
  for (const phrase of ["lead-follow-up-queue.md", "redactEmail", "newsletter-revenue-sequence.md", "No checkout", "Reader intent", "DPC_OFFER_*"]) {
    if (!leadFollowupSource.includes(phrase)) failures.push(`Lead follow-up script missing ${phrase}`);
  }
}

const outreachQueueScriptPath = path.join(root, "src", "outreach-queue.js");
if (!fs.existsSync(outreachQueueScriptPath)) {
  failures.push("Missing outreach approval queue script");
} else {
  const outreachQueueSource = fs.readFileSync(outreachQueueScriptPath, "utf8");
  for (const phrase of ["outreach-approval-queue.md", "Can agent send now?", "No: requires owner", "links:intake"]) {
    if (!outreachQueueSource.includes(phrase)) failures.push(`Outreach queue script missing ${phrase}`);
  }
}

const ceoBriefScriptPath = path.join(root, "src", "ceo-brief.js");
if (!fs.existsSync(ceoBriefScriptPath)) {
  failures.push("Missing CEO daily brief script");
} else {
  const ceoBriefSource = fs.readFileSync(ceoBriefScriptPath, "utf8");
  for (const phrase of ["ceo-daily-brief.md", "Slack-Ready Update", "Agent boundary", "Commercial audit", "cleanRow"]) {
    if (!ceoBriefSource.includes(phrase)) failures.push(`CEO brief script missing ${phrase}`);
  }
}

const realDataAuditPath = path.join(root, "src", "real-data-audit.js");
if (!fs.existsSync(realDataAuditPath)) {
  failures.push("Missing real data evidence audit script");
} else {
  const realDataAuditSource = fs.readFileSync(realDataAuditPath, "utf8");
  for (const phrase of ["real-data-evidence.md", "sample files", "NOT EVIDENCE", "real-loop-events.jsonl", "real-weekly-reconciliation.csv"]) {
    if (!realDataAuditSource.includes(phrase)) failures.push(`Real data audit script missing ${phrase}`);
  }
}

const intentSegmentsPath = path.join(root, "src", "intent-segments.js");
if (!fs.existsSync(intentSegmentsPath)) {
  failures.push("Missing intent segment brief script");
} else {
  const intentSegmentsSource = fs.readFileSync(intentSegmentsPath, "utf8");
  for (const phrase of ["intent-segment-brief.md", "paused-offer", "payload.intent", "not revenue proof", "post-approval launch targeting", "Do not buy ads"]) {
    if (!intentSegmentsSource.includes(phrase)) failures.push(`Intent segment script missing ${phrase}`);
  }
}

const packageJson = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
if (!packageJson.scripts || !packageJson.scripts["deploy:verify"]) failures.push("Missing npm deploy:verify script");
if (!packageJson.scripts || !packageJson.scripts.blockers) failures.push("Missing npm blockers script");
if (!packageJson.scripts || !packageJson.scripts["partner:packet"]) failures.push("Missing npm partner:packet script");
if (!packageJson.scripts || !packageJson.scripts["outreach:queue"]) failures.push("Missing npm outreach:queue script");
if (!packageJson.scripts || !packageJson.scripts["ceo:brief"]) failures.push("Missing npm ceo:brief script");
if (!packageJson.scripts || !packageJson.scripts["data:evidence"]) failures.push("Missing npm data:evidence script");
if (!packageJson.scripts || !packageJson.scripts["audit:loop"]) failures.push("Missing npm audit:loop script");
if (!packageJson.scripts || !packageJson.scripts["status:live"]) failures.push("Missing npm status:live script");
if (!packageJson.scripts || !packageJson.scripts["distribution:board"]) failures.push("Missing npm distribution:board script");
if (!packageJson.scripts || !packageJson.scripts["organic:board"]) failures.push("Missing npm organic:board script");
if (!packageJson.scripts || !packageJson.scripts["search:feedback"]) failures.push("Missing npm search:feedback script");
if (!packageJson.scripts || !packageJson.scripts["leads:queue"]) failures.push("Missing npm leads:queue script");
if (!packageJson.scripts || !packageJson.scripts["segments:brief"]) failures.push("Missing npm segments:brief script");
if (!packageJson.scripts || !packageJson.scripts["links:intake"]) failures.push("Missing npm links:intake script");
if (!packageJson.scripts || !packageJson.scripts["smoke:revenue"]) failures.push("Missing npm smoke:revenue script");
if (!packageJson.scripts || !packageJson.scripts["experiment:next"]) failures.push("Missing npm experiment:next script");

const blockersPath = path.join(root, "src", "blockers.js");
if (!fs.existsSync(blockersPath)) {
  failures.push("Missing blocker report script");
} else {
  const blockersSource = fs.readFileSync(blockersPath, "utf8");
  for (const phrase of ["partner-application-tracker.csv", "owner_input_required", "approved_link_env", "Revenue blockers mapped to owner action"]) {
    if (!blockersSource.includes(phrase)) failures.push(`Blocker report script missing ${phrase}`);
  }
}

const partnerPacketScriptPath = path.join(root, "src", "partner-packet.js");
if (!fs.existsSync(partnerPacketScriptPath)) {
  failures.push("Missing partner application packet script");
} else {
  const packetScript = fs.readFileSync(partnerPacketScriptPath, "utf8");
  for (const phrase of ["partner-application-tracker.csv", "partner-application-packet.md", "Owner-Owned Details To Complete", "CEO Approval Queue", "approvalRows", "Post-approval checklist"]) {
    if (!packetScript.includes(phrase)) failures.push(`Partner packet script missing ${phrase}`);
  }
}

const auditLoopScriptPath = path.join(root, "src", "audit-loop.js");
if (!fs.existsSync(auditLoopScriptPath)) {
  failures.push("Missing commercial loop audit script");
} else {
  const auditScript = fs.readFileSync(auditLoopScriptPath, "utf8");
  for (const phrase of ["commercial-loop-audit.md", "Completion rule", "conversion-evidence", "Status: commercial loop is not complete"]) {
    if (!auditScript.includes(phrase)) failures.push(`Commercial loop audit script missing ${phrase}`);
  }
}

for (const samplePath of ["data/sample-loop-events.jsonl", "data/sample-weekly-reconciliation.csv", "data/experiment-log.csv", "data/partner-application-tracker.csv"]) {
  if (!fs.existsSync(path.join(root, samplePath))) failures.push(`Missing sample report input ${samplePath}`);
}
if (!fs.existsSync(path.join(root, "data", "sample-approved-env"))) {
  failures.push("Missing sample approved env for affiliate link checker");
}
if (!fs.existsSync(path.join(root, "data", "sample-form-submissions.csv"))) {
  failures.push("Missing sample form submissions for lead queue");
}
if (!fs.existsSync(path.join(root, "data", "approved-link-intake.csv"))) {
  failures.push("Missing approved link intake CSV");
}
if (!fs.existsSync(path.join(root, "data", "sample-approved-link-intake.csv"))) {
  failures.push("Missing sample approved link intake CSV");
}

const csvTemplate = read("ops/weekly-reconciliation-template.csv");
for (const column of [
  "week_start",
  "landing_page",
  "event_source",
  "cta_placement",
  "offer_id",
  "outbound_clicks",
  "partner_conversions",
  "commission_amount"
]) {
  if (!csvTemplate.includes(column)) failures.push(`Reconciliation CSV missing ${column}`);
}

const contactHtml = read("contact/index.html");
if (!contactHtml.includes('name="contact"')) failures.push("Contact page missing Netlify contact form");
if (!contactHtml.includes('data-contact-source="contact-page"')) failures.push("Contact page missing tracking source");
if (!contactHtml.includes("/publisher-kit/")) failures.push("Contact page missing publisher kit link");

const publisherKitHtml = read("publisher-kit/index.html");
if (!publisherKitHtml.includes('name="robots" content="noindex"')) failures.push("Publisher kit must be noindex");
if (!publisherKitHtml.includes("Publisher profile")) failures.push("Publisher kit missing profile");
if (!publisherKitHtml.includes("Candidate offer map")) failures.push("Publisher kit missing offer map");

const productHtml = read("posture-reset-kit/index.html");
if (!productHtml.includes('name="product-waitlist"')) failures.push("Posture reset kit missing waitlist form");
if (!productHtml.includes("No payment is collected")) failures.push("Posture reset kit must state no payment is collected");
if (!productHtml.includes("Dance Posture Reset Kit")) failures.push("Posture reset kit missing product name");
if (!productHtml.includes("/posture-reset-kit/sample/")) failures.push("Posture reset kit missing sample link");

const productSampleHtml = read("posture-reset-kit/sample/index.html");
if (!productSampleHtml.includes("Dance Posture Reset Kit sample page")) failures.push("Posture reset kit sample missing title");
if (!productSampleHtml.includes('data-track="product-sample-download"')) failures.push("Posture reset kit sample missing sample download tracking");
if (!productSampleHtml.includes("No payment is collected")) failures.push("Posture reset kit sample must state no payment is collected");

const applicationKitPath = path.join(root, "docs", "affiliate-application-kit.md");
if (!fs.existsSync(applicationKitPath)) {
  failures.push("Missing affiliate application kit");
} else {
  const kit = fs.readFileSync(applicationKitPath, "utf8");
  for (const phrase of [
    "Publisher Description",
    "Sample Application Answers",
    "User-Owned Details That Must Not Be Invented",
    "Partner-Specific Queue",
    "Impact Profile Draft",
    "STEEZY Partnership Outreach Draft"
  ]) {
    if (!kit.includes(phrase)) failures.push(`Affiliate application kit missing ${phrase}`);
  }
}

const partnerPacketPath = path.join(root, "docs", "partner-application-packet.md");
if (!fs.existsSync(partnerPacketPath)) {
  failures.push("Missing generated partner application packet");
} else {
  const packet = fs.readFileSync(partnerPacketPath, "utf8");
  for (const phrase of ["Generated by `npm run partner:packet`", "Owner-Owned Details To Complete", "CEO Approval Queue", "Approval requested", "Approved-link env vars", "Udemy", "Skillshare", "STEEZY", "DancePlug", "direct_outreach", "Post-approval checklist"]) {
    if (!packet.includes(phrase)) failures.push(`Partner application packet missing ${phrase}`);
  }
}

const outreachQueuePath = path.join(root, "docs", "outreach-approval-queue.md");
if (!fs.existsSync(outreachQueuePath)) {
  failures.push("Missing generated outreach approval queue");
} else {
  const outreachQueue = fs.readFileSync(outreachQueuePath, "utf8");
  for (const phrase of ["Generated by `npm run outreach:queue`", "Owner input still required", "Can agent send now?", "Skillshare", "Udemy", "STEEZY", "DancePlug", "No: requires owner"]) {
    if (!outreachQueue.includes(phrase)) failures.push(`Outreach approval queue missing ${phrase}`);
  }
}

const ceoBriefPath = path.join(root, "docs", "ceo-daily-brief.md");
if (!fs.existsSync(ceoBriefPath)) {
  failures.push("Missing generated CEO daily brief");
} else {
  const ceoBrief = fs.readFileSync(ceoBriefPath, "utf8");
  for (const phrase of ["Generated by `npm run ceo:brief`", "Current State", "CEO Priority", "Slack-Ready Update", "Agent boundary", "Approved affiliate links", "Real revenue evidence", "Organic search feedback", "organic search tasks"]) {
    if (!ceoBrief.includes(phrase)) failures.push(`CEO daily brief missing ${phrase}`);
  }
}

const realDataEvidencePath = path.join(root, "docs", "real-data-evidence.md");
if (!fs.existsSync(realDataEvidencePath)) {
  failures.push("Missing generated real data evidence report");
} else {
  const realDataEvidence = fs.readFileSync(realDataEvidencePath, "utf8");
  for (const phrase of ["Generated by `npm run data:evidence`", "No real click", "Sample event files", "NOT EVIDENCE", "Feedback Rule"]) {
    if (!realDataEvidence.includes(phrase)) failures.push(`Real data evidence report missing ${phrase}`);
  }
}

const commercialAuditPath = path.join(root, "docs", "commercial-loop-audit.md");
if (!fs.existsSync(commercialAuditPath)) {
  failures.push("Missing generated commercial loop audit");
} else {
  const audit = fs.readFileSync(commercialAuditPath, "utf8");
  for (const phrase of ["Generated by `npm run audit:loop`", "Completion rule", "conversion-evidence", "Commercial loop completion is not proven"]) {
    if (!audit.includes(phrase)) failures.push(`Commercial loop audit missing ${phrase}`);
  }
}

const deploymentVerificationPath = path.join(root, "docs", "deployment-verification.md");
if (!fs.existsSync(deploymentVerificationPath)) {
  failures.push("Missing deployment verification report");
} else {
  const deploymentVerification = fs.readFileSync(deploymentVerificationPath, "utf8");
  for (const phrase of ["npm run deploy:verify", "--write-report", "Status:", "/api/events", "production deployment evidence"]) {
    if (!deploymentVerification.includes(phrase)) failures.push(`Deployment verification report missing ${phrase}`);
  }
}

const ownerActionPath = path.join(root, "docs", "owner-action-checklist.md");
if (!fs.existsSync(ownerActionPath)) {
  failures.push("Missing owner action checklist");
} else {
  const ownerAction = fs.readFileSync(ownerActionPath, "utf8");
  for (const phrase of ["Keep Production Deploy Verified", "Submit Affiliate Applications", "outreach:queue", "Configure Approved Affiliate Links", "approved-link-intake.csv", "links:intake", "Prove Real Revenue", "Status: PASS"]) {
    if (!ownerAction.includes(phrase)) failures.push(`Owner action checklist missing ${phrase}`);
  }
}

const leadQueuePath = path.join(root, "docs", "lead-follow-up-queue.md");
if (!fs.existsSync(leadQueuePath)) {
  failures.push("Missing generated lead follow-up queue");
} else {
  const leadQueue = fs.readFileSync(leadQueuePath, "utf8");
  for (const phrase of ["Generated by `npm run leads:queue`", "Privacy rule", "newsletter-revenue-sequence.md", "product-waitlist", "Owner gate"]) {
    if (!leadQueue.includes(phrase)) failures.push(`Lead follow-up queue missing ${phrase}`);
  }
  if (leadQueue.includes("reader-one@example.test") || leadQueue.includes("reader-two@example.test")) {
    failures.push("Lead follow-up queue should not include raw sample email addresses");
  }
}

const intentBriefPath = path.join(root, "docs", "intent-segment-brief.md");
if (!fs.existsSync(intentBriefPath)) {
  failures.push("Missing generated intent segment brief");
} else {
  const intentBrief = fs.readFileSync(intentBriefPath, "utf8");
  for (const phrase of ["Generated by `npm run segments:brief`", "Priority Segments", "paused-offer", "not revenue proof", "Do not buy ads"]) {
    if (!intentBrief.includes(phrase)) failures.push(`Intent segment brief missing ${phrase}`);
  }
}

const liveStatusPath = path.join(root, "src", "live-status.js");
if (!fs.existsSync(liveStatusPath)) {
  failures.push("Missing live signal status script");
} else {
  const liveStatus = fs.readFileSync(liveStatusPath, "utf8");
  for (const phrase of ["live-netlify-forms-snapshot.json", "live-signal-snapshot.md", "Current form submissions", "Approved affiliate links"]) {
    if (!liveStatus.includes(phrase)) failures.push(`Live status script missing ${phrase}`);
  }
}

const liveFormsPath = path.join(root, "data", "live-netlify-forms-snapshot.json");
if (!fs.existsSync(liveFormsPath)) {
  failures.push("Missing live Netlify forms snapshot");
} else {
  const liveForms = fs.readFileSync(liveFormsPath, "utf8");
  for (const phrase of ["newsletter", "contact", "product-waitlist", "submission_count"]) {
    if (!liveForms.includes(phrase)) failures.push(`Live Netlify forms snapshot missing ${phrase}`);
  }
}

const liveSignalPath = path.join(root, "docs", "live-signal-snapshot.md");
if (!fs.existsSync(liveSignalPath)) {
  failures.push("Missing generated live signal snapshot");
} else {
  const liveSignal = fs.readFileSync(liveSignalPath, "utf8");
  for (const phrase of ["Generated by `npm run status:live`", "Current Netlify Forms", "Approved affiliate links", "Real conversion evidence"]) {
    if (!liveSignal.includes(phrase)) failures.push(`Live signal snapshot missing ${phrase}`);
  }
}

const distributionScriptPath = path.join(root, "src", "distribution-board.js");
if (!fs.existsSync(distributionScriptPath)) {
  failures.push("Missing distribution task board script");
} else {
  const distributionScript = fs.readFileSync(distributionScriptPath, "utf8");
  for (const phrase of ["distribution-task-board.csv", "distribution-task-board.md", "Target event", "Ready Copy", "no-cost acquisition"]) {
    if (!distributionScript.includes(phrase)) failures.push(`Distribution board script missing ${phrase}`);
  }
}

const distributionCsvPath = path.join(root, "data", "distribution-task-board.csv");
if (!fs.existsSync(distributionCsvPath)) {
  failures.push("Missing distribution task board CSV");
} else {
  const distributionCsv = fs.readFileSync(distributionCsvPath, "utf8");
  for (const phrase of ["task_id", "utm_source", "target_event", "copy_title", "copy_body", "product_sample_download", "newsletter_signup"]) {
    if (!distributionCsv.includes(phrase)) failures.push(`Distribution task board CSV missing ${phrase}`);
  }
}

const distributionBoardPath = path.join(root, "docs", "distribution-task-board.md");
if (!fs.existsSync(distributionBoardPath)) {
  failures.push("Missing generated distribution task board");
} else {
  const distributionBoard = fs.readFileSync(distributionBoardPath, "utf8");
  for (const phrase of ["Generated by `npm run distribution:board`", "Current form", "Target event", "Ready Copy", "Review Rule"]) {
    if (!distributionBoard.includes(phrase)) failures.push(`Distribution task board missing ${phrase}`);
  }
}

const organicBoardScriptPath = path.join(root, "src", "organic-search-board.js");
if (!fs.existsSync(organicBoardScriptPath)) {
  failures.push("Missing organic search task board script");
} else {
  const organicBoardScript = fs.readFileSync(organicBoardScriptPath, "utf8");
  for (const phrase of ["organic-search-task-board.csv", "organic-search-task-board.md", "SEO-only", "Google Search Console"]) {
    if (!organicBoardScript.includes(phrase)) failures.push(`Organic search board script missing ${phrase}`);
  }
}

const organicBoardCsvPath = path.join(root, "data", "organic-search-task-board.csv");
if (!fs.existsSync(organicBoardCsvPath)) {
  failures.push("Missing organic search task board CSV");
} else {
  const organicBoardCsv = fs.readFileSync(organicBoardCsvPath, "utf8");
  for (const phrase of ["task_id", "google-search-console", "sitemap", "url-inspection", "search-feedback"]) {
    if (!organicBoardCsv.includes(phrase)) failures.push(`Organic search task board CSV missing ${phrase}`);
  }
}

const organicBoardPath = path.join(root, "docs", "organic-search-task-board.md");
if (!fs.existsSync(organicBoardPath)) {
  failures.push("Missing generated organic search task board");
} else {
  const organicBoard = fs.readFileSync(organicBoardPath, "utf8");
  for (const phrase of ["Generated by `npm run organic:board`", "SEO-only acquisition loop", "Google Search Console", "Search Console exports", "No Social Rule"]) {
    if (!organicBoard.includes(phrase)) failures.push(`Organic search task board missing ${phrase}`);
  }
}

const searchFeedbackScriptPath = path.join(root, "src", "search-feedback.js");
if (!fs.existsSync(searchFeedbackScriptPath)) {
  failures.push("Missing organic search feedback script");
} else {
  const searchFeedbackScript = fs.readFileSync(searchFeedbackScriptPath, "utf8");
  for (const phrase of ["real-search-console-performance.csv", "organic-search-feedback.md", "sample exports", "Decision Rule"]) {
    if (!searchFeedbackScript.includes(phrase)) failures.push(`Organic search feedback script missing ${phrase}`);
  }
}

const organicFeedbackPath = path.join(root, "docs", "organic-search-feedback.md");
if (!fs.existsSync(organicFeedbackPath)) {
  failures.push("Missing generated organic search feedback");
} else {
  const organicFeedback = fs.readFileSync(organicFeedbackPath, "utf8");
  for (const phrase of ["Generated by `npm run search:feedback`", "Current Answer", "Opportunity Rows", "Decision Rule", "No real Search Console export"]) {
    if (!organicFeedback.includes(phrase)) failures.push(`Organic search feedback missing ${phrase}`);
  }
}

if (!fs.existsSync(path.join(root, "data", "sample-search-console-performance.csv"))) {
  failures.push("Missing sample Search Console export");
}

const sampleFormSubmissions = fs.existsSync(path.join(root, "data", "sample-form-submissions.csv"))
  ? fs.readFileSync(path.join(root, "data", "sample-form-submissions.csv"), "utf8")
  : "";
for (const phrase of ["form-name,email,source,offer,platform,intent", "newsletter", "rhythm-confidence", "Skillshare", "product-waitlist", "affiliate-partnership"]) {
  if (!sampleFormSubmissions.includes(phrase)) failures.push(`Sample form submissions missing ${phrase}`);
}

const partnerTracker = fs.existsSync(path.join(root, "data", "partner-application-tracker.csv"))
  ? fs.readFileSync(path.join(root, "data", "partner-application-tracker.csv"), "utf8")
  : "";
for (const phrase of ["partner,program_url,network,status", "Udemy", "Skillshare", "STEEZY", "DancePlug", "danceplug.zendesk.com", "approved_link_env"]) {
  if (!partnerTracker.includes(phrase)) failures.push(`Partner application tracker missing ${phrase}`);
}

const approvedLinkIntake = fs.existsSync(path.join(root, "data", "approved-link-intake.csv"))
  ? fs.readFileSync(path.join(root, "data", "approved-link-intake.csv"), "utf8")
  : "";
for (const phrase of ["env_name,offer_id,partner,status,approved_url,notes", "waiting_approval", "DPC_OFFER_BEGINNER_FOUNDATIONS_URL", "DPC_OFFER_RHYTHM_CONFIDENCE_URL"]) {
  if (!approvedLinkIntake.includes(phrase)) failures.push(`Approved link intake CSV missing ${phrase}`);
}

const sampleApprovedLinkIntake = fs.existsSync(path.join(root, "data", "sample-approved-link-intake.csv"))
  ? fs.readFileSync(path.join(root, "data", "sample-approved-link-intake.csv"), "utf8")
  : "";
for (const phrase of ["approved", "affiliate.test", "subid=beginner-foundations", "subid=rhythm-confidence"]) {
  if (!sampleApprovedLinkIntake.includes(phrase)) failures.push(`Sample approved link intake CSV missing ${phrase}`);
}

const newsletterSequencePath = path.join(root, "docs", "newsletter-revenue-sequence.md");
if (!fs.existsSync(newsletterSequencePath)) {
  failures.push("Missing newsletter revenue sequence");
} else {
  const sequence = fs.readFileSync(newsletterSequencePath, "utf8");
  for (const phrase of ["Email 1", "Email 2", "Email 3", "Affiliate disclosure"]) {
    if (!sequence.includes(phrase)) failures.push(`Newsletter sequence missing ${phrase}`);
  }
}

const directProductPath = path.join(root, "docs", "direct-product-experiment.md");
if (!fs.existsSync(directProductPath)) {
  failures.push("Missing direct product experiment doc");
} else {
  const directProduct = fs.readFileSync(directProductPath, "utf8");
  for (const phrase of ["Dance Posture Reset Kit", "No payment is collected", "Ask the user before", "product_sample_download", "product_waitlist_signup"]) {
    if (!directProduct.includes(phrase)) failures.push(`Direct product experiment doc missing ${phrase}`);
  }
}

const caseStudyPath = path.join(root, "docs", "case-study-closed-loop.md");
if (!fs.existsSync(caseStudyPath)) {
  failures.push("Missing case study closed-loop notes");
} else {
  const caseStudy = fs.readFileSync(caseStudyPath, "utf8");
  for (const phrase of ["OpenExamPrep", "Closed Loop Before Efficiency", "search intent -> free self-check", "Human-in-the-loop"]) {
    if (!caseStudy.includes(phrase)) failures.push(`Case study notes missing ${phrase}`);
  }
}

const growthPlanPath = path.join(root, "docs", "first-week-growth-plan.md");
if (!fs.existsSync(growthPlanPath)) {
  failures.push("Missing first-week growth plan");
} else {
  const growthPlan = fs.readFileSync(growthPlanPath, "utf8");
  for (const phrase of ["Day 1", "Day 7", "community", "weekly-reconciliation-template.csv"]) {
    if (!growthPlan.includes(phrase)) failures.push(`Growth plan missing ${phrase}`);
  }
}

const growthKitPath = path.join(root, "docs", "growth-distribution-kit.md");
if (!fs.existsSync(growthKitPath)) {
  failures.push("Missing growth distribution kit");
} else {
  const growthKit = fs.readFileSync(growthKitPath, "utf8");
  for (const phrase of ["SEO and Internal-Link Opportunities", "Pinterest Pin Copy Drafts", "Reddit and Community Post Angles", "Weekly Distribution Checklist"]) {
    if (!growthKit.includes(phrase)) failures.push(`Growth distribution kit missing ${phrase}`);
  }
}

const experimentPlaybookPath = path.join(root, "docs", "experiment-playbook.md");
if (!fs.existsSync(experimentPlaybookPath)) {
  failures.push("Missing experiment playbook");
} else {
  const experimentPlaybook = fs.readFileSync(experimentPlaybookPath, "utf8");
  for (const phrase of ["Experiment Log", "Decision Rules", "Weekly Review Flow", "data/experiment-log.csv"]) {
    if (!experimentPlaybook.includes(phrase)) failures.push(`Experiment playbook missing ${phrase}`);
  }
}

const launchRunbookPath = path.join(root, "docs", "netlify-launch-runbook.md");
if (!fs.existsSync(launchRunbookPath)) {
  failures.push("Missing Netlify launch runbook");
} else {
  const runbook = fs.readFileSync(launchRunbookPath, "utf8");
  for (const phrase of ["DPC_SITE_ORIGIN", "/api/events", "Netlify Forms", "affiliate_outbound", "npm run report", "npm run deploy:verify"]) {
    if (!runbook.includes(phrase)) failures.push(`Netlify launch runbook missing ${phrase}`);
  }
}

const envExamplePath = path.join(root, ".env.example");
if (!fs.existsSync(envExamplePath)) {
  failures.push("Missing .env.example");
} else {
  const envExample = fs.readFileSync(envExamplePath, "utf8");
  if (!envExample.includes(".invalid")) failures.push(".env.example should use clearly invalid placeholder URLs");
  for (const offer of offers) {
    if (!envExample.includes(offer.envName)) failures.push(`.env.example missing ${offer.envName}`);
  }
}

const rss = read("rss.xml");
if (!rss.includes("<rss version=\"2.0\">")) failures.push("RSS feed missing rss root");
for (const article of articles) {
  if (!rss.includes(`/articles/${article.slug}/`)) failures.push(`RSS feed missing ${article.slug}`);
}

for (const samplePath of ["data/sample-loop-events.jsonl", "data/sample-weekly-reconciliation.csv"]) {
  if (!fs.existsSync(path.join(root, samplePath))) failures.push(`Missing report sample ${samplePath}`);
}

if (articles.length < 10) failures.push("Need at least 10 articles");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Validated ${articles.length} articles, ${offers.length} redirects, ${practicePlans.length} practice plans, business loop, SEO pages, and affiliate disclosures.`);
