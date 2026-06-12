const fs = require("fs");
const path = require("path");
const {
  site,
  offers,
  articles,
  assessmentQuestions,
  practicePlans,
  comparisonRows,
  faqs,
  loopStages,
  caseStudyRules,
  launchChecklist,
  reconciliationColumns
} = require("./site-data");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const googleSiteVerification = "TsW6Lzj4W4FbvSC8vfRCfI_2NuNHN5SqPh-YYHjnJxM";
const googleVerificationFileName = "google23346d5a6e2caddb.html";

function cleanDist() {
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(path.join(dist, "articles"), { recursive: true });
  fs.mkdirSync(path.join(dist, "go"), { recursive: true });
  fs.mkdirSync(path.join(dist, "assets"), { recursive: true });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function scriptJson(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function slugToPath(slug) {
  return `/articles/${slug}/`;
}

function offerById(id) {
  const offer = offers.find((item) => item.id === id);
  if (!offer) throw new Error(`Unknown offer id: ${id}`);
  return offer;
}

function trackedOfferUrl(offer, source, placement) {
  const params = new URLSearchParams({
    offer: offer.id,
    source,
    placement
  });
  return `/go/${offer.id}/?${params.toString()}`;
}

function externalOfferUrl(offer, source, placement) {
  const url = new URL(offer.url);
  url.searchParams.set("utm_source", "danceposturecheck");
  url.searchParams.set("utm_medium", "affiliate");
  url.searchParams.set("utm_campaign", source);
  url.searchParams.set("utm_content", placement);
  return url.toString();
}

function isApprovedOfferUrl(offer) {
  try {
    const parsed = new URL(offer.url);
    return parsed.hostname !== "example.com" && !parsed.hostname.endsWith(".example.com");
  } catch {
    return false;
  }
}

function pageShell({ title, description, pathName, content, extraHead = "" }) {
  const canonical = `${site.origin}${pathName}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | ${escapeHtml(site.name)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="google-site-verification" content="${googleSiteVerification}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <link rel="alternate" type="application/rss+xml" title="${escapeHtml(site.name)} articles" href="${site.origin}/rss.xml">
  <link rel="stylesheet" href="/assets/style.css">
  ${extraHead}
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <a class="brand" href="/" aria-label="${escapeHtml(site.name)} home">
      <span class="brand-mark">DPC</span>
      <span>${escapeHtml(site.name)}</span>
    </a>
    <nav class="nav" aria-label="Primary navigation">
      <a href="/articles/">Articles</a>
      <a href="/assessment/">Assessment</a>
      <a href="/practice-plans/">Practice Plans</a>
      <a href="/posture-reset-kit/">Reset Kit</a>
      <a href="/courses/">Courses</a>
      <a href="/contact/">Contact</a>
      <a href="/affiliate-disclosure/">Disclosure</a>
    </nav>
  </header>
  <main id="main">
    ${content}
  </main>
  <footer class="site-footer">
    <div>
      <strong>${escapeHtml(site.name)}</strong>
      <p>Educational posture and dance-learning guidance for adults. Not medical advice.</p>
    </div>
    <nav aria-label="Footer navigation">
      <a href="/privacy/">Privacy</a>
      <a href="/affiliate-disclosure/">Affiliate disclosure</a>
      <a href="/contact/">Contact</a>
      <a href="/posture-reset-kit/">Posture reset kit</a>
      <a href="/business-loop/">Business loop</a>
      <a href="/sitemap.xml">Sitemap</a>
    </nav>
  </footer>
  <script src="/assets/app.js" defer></script>
</body>
</html>`;
}

function affiliateNotice() {
  return `<aside class="notice">
    <strong>Affiliate disclosure:</strong> Some course links may earn DancePostureCheck a commission at no extra cost to you. Recommendations are educational and should not replace professional medical guidance.
  </aside>`;
}

function offerCard(offer, source, placement = "card") {
  const beforeYouChoose = {
    "beginner-foundations": ["/articles/online-dance-course-comparison-for-adults/", "Read the adult course comparison first"],
    "ballet-alignment": ["/articles/ballet-posture-for-adult-beginners/", "Check ballet posture basics first"],
    "jazz-coordination": ["/articles/jazz-dance-arm-placement-mistakes/", "Review jazz arm placement first"],
    "latin-balance": ["/articles/latin-dance-weight-transfer-basics/", "Review Latin weight transfer first"],
    "mobility-posture": ["/articles/dance-flexibility-vs-mobility/", "Compare flexibility and mobility first"],
    "rhythm-confidence": ["/articles/find-rhythm-when-learning-dance-online/", "Check rhythm practice first"]
  }[offer.id];
  return `<article class="offer-card">
    <div>
      <p class="eyebrow">${escapeHtml(offer.category)}</p>
      <h3>${escapeHtml(offer.name)}</h3>
      <p>${escapeHtml(offer.description)}</p>
      <p class="muted">${escapeHtml(offer.intent)}</p>
      <p><strong>Candidate platform:</strong> ${escapeHtml(offer.platform || "TBD")}</p>
      <p><strong>Launch status:</strong> ${escapeHtml(offer.affiliateStatus || "Needs approved affiliate link before launch.")}</p>
      ${beforeYouChoose ? `<p class="before-link"><strong>Before you choose:</strong> <a href="${escapeHtml(beforeYouChoose[0])}">${escapeHtml(beforeYouChoose[1])}</a></p>` : ""}
    </div>
    <a class="button" data-track="affiliate-click" data-offer="${escapeHtml(offer.id)}" data-source="${escapeHtml(source)}" data-placement="${escapeHtml(placement)}" href="${trackedOfferUrl(offer, source, placement)}">${escapeHtml(offer.cta)}</a>
  </article>`;
}

function candidateComparisonTable(source) {
  const rows = offers
    .map((offer) => `<tr>
      <td>
        <strong>${escapeHtml(offer.name)}</strong>
        <span class="muted">${escapeHtml(offer.category)}</span>
      </td>
      <td>${escapeHtml(offer.intent)}</td>
      <td>${escapeHtml(offer.pricingNote || "Verify before publishing price copy.")}</td>
      <td>${escapeHtml(offer.affiliateStatus || "Needs approved affiliate link.")}</td>
      <td><a class="button compact" data-track="affiliate-click" data-offer="${escapeHtml(offer.id)}" data-source="${escapeHtml(source)}" data-placement="comparison-table" href="${trackedOfferUrl(offer, source, "comparison-table")}">${escapeHtml(offer.cta)}</a></td>
    </tr>`)
    .join("");
  return `<section class="comparison-section">
    <div class="section-heading">
      <p class="eyebrow">Revenue candidate shortlist</p>
      <h2>Named products, clear status, no fake approvals.</h2>
      <p>These are the current monetization candidates. The CTA routes are tracked now, but production revenue still requires approved affiliate links in the environment variables.</p>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Candidate</th>
            <th>Best for</th>
            <th>Price note</th>
            <th>Affiliate status</th>
            <th>Tracked route</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>`;
}

function sourceList() {
  const rows = offers
    .map((offer) => `<li><strong>${escapeHtml(offer.name)}:</strong> ${escapeHtml(offer.proof || "Candidate source pending verification.")}</li>`)
    .join("");
  return `<section class="operator-panel">
    <div>
      <p class="eyebrow">Source notes</p>
      <h2>Why these candidates are on the board</h2>
    </div>
    <ul>${rows}</ul>
  </section>`;
}

function newsletterBlock(source, options = {}) {
  const intentFields = Object.entries({
    offer: options.offer || "",
    platform: options.platform || "",
    intent: options.intent || "",
    env_name: options.env_name || ""
  })
    .map(([name, value]) => `      <input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(value)}">`)
    .join("\n");
  return `<section class="newsletter-block">
    <div>
      <p class="eyebrow">Free posture notes</p>
      <h2>Get one useful dance self-check each week.</h2>
      <p>Capture returning visitors before they are ready to buy. The static v1 stores the signup event locally and can be wired to an email provider later.</p>
    </div>
    <form class="newsletter-form" name="newsletter" method="POST" data-netlify="true" netlify-honeypot="bot-field" data-newsletter-source="${escapeHtml(source)}">
      <input type="hidden" name="form-name" value="newsletter">
      <input type="hidden" name="source" value="${escapeHtml(source)}">
${intentFields}
      <p class="hidden-field">
        <label>Do not fill this out: <input name="bot-field"></label>
      </p>
      <label>
        <span>Email</span>
        <input type="email" name="email" placeholder="you@example.com" required>
      </label>
      <button class="button" type="submit">Subscribe</button>
      <p class="form-status" aria-live="polite">No spam. Educational posture notes only. See the privacy policy for form and click tracking details.</p>
    </form>
  </section>`;
}

function productWaitlistBlock(source) {
  return `<section class="newsletter-block product-waitlist-block">
    <div>
      <p class="eyebrow">Product waitlist</p>
      <h2>Join the Dance Posture Reset Kit waitlist.</h2>
      <p>A future low-cost practice kit is the fastest way to test direct revenue without buying ads or adding payment tooling too early.</p>
    </div>
    <form class="newsletter-form product-waitlist-form" name="product-waitlist" method="POST" data-netlify="true" netlify-honeypot="bot-field" data-product-source="${escapeHtml(source)}">
      <input type="hidden" name="form-name" value="product-waitlist">
      <input type="hidden" name="source" value="${escapeHtml(source)}">
      <input type="hidden" name="product" value="dance-posture-reset-kit">
      <p class="hidden-field">
        <label>Do not fill this out: <input name="bot-field"></label>
      </p>
      <label>
        <span>Email</span>
        <input type="email" name="email" placeholder="you@example.com" required>
      </label>
      <label>
        <span>Main blocker</span>
        <select name="blocker" required>
          <option value="">Choose one</option>
          <option value="alignment">Posture or alignment</option>
          <option value="balance">Balance or weight transfer</option>
          <option value="rhythm">Rhythm or coordination</option>
          <option value="mobility">Mobility or stiffness</option>
        </select>
      </label>
      <label>
        <span>Likely price comfort</span>
        <select name="price-comfort" required>
          <option value="">Choose one</option>
          <option value="under-9">Under $9</option>
          <option value="9-19">$9-$19</option>
          <option value="20-39">$20-$39</option>
          <option value="not-sure">Not sure yet</option>
        </select>
      </label>
      <button class="button" type="submit">Join waitlist</button>
      <p class="form-status" aria-live="polite">No payment is collected. This only measures interest in a future educational practice kit.</p>
    </form>
  </section>`;
}

function practicePlanProductExperimentBlock() {
  return `<section class="operator-panel practice-product-experiment">
    <div>
      <p class="eyebrow">Next experiment</p>
      <h2>Want the printable version of these drills?</h2>
      <p>If a short loop helped, the planned Dance Posture Reset Kit would package the checklists, 7-day drill tracker, and course-choice worksheet in one low-cost practice bundle.</p>
      <div class="stacked-actions">
        <a class="button secondary" data-track="product-interest-click" data-source="practice-plans" data-placement="context-panel" href="/posture-reset-kit/?source=practice-plans">Preview the reset kit</a>
      </div>
    </div>
    <ul>
      <li>No payment is collected while demand is being validated.</li>
      <li>The waitlist asks for your main blocker so the first version can match real practice problems.</li>
      <li>Price comfort answers decide whether a paid kit is worth building later.</li>
    </ul>
  </section>`;
}

function faqBlock() {
  const items = faqs
    .map((item) => `<details>
      <summary>${escapeHtml(item.question)}</summary>
      <p>${escapeHtml(item.answer)}</p>
    </details>`)
    .join("");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer }
    }))
  };
  return {
    html: `<section class="faq-section">
      <div class="section-heading">
        <p class="eyebrow">Common questions</p>
        <h2>Clear boundaries build trust.</h2>
      </div>
      ${items}
    </section>`,
    jsonLd
  };
}

function comparisonTable() {
  const rows = comparisonRows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
    .join("");
  return `<section class="comparison-section">
    <div class="section-heading">
      <p class="eyebrow">How we compare</p>
      <h2>Free guidance first, paid course clicks only when useful.</h2>
      <p>Inspired by free-first education products, this table makes the value exchange explicit before affiliate conversion.</p>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Decision point</th>
            <th>DancePostureCheck</th>
            <th>Generic online course</th>
            <th>In-person private lesson</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>`;
}

function writePage(relativePath, html) {
  const filePath = path.join(dist, relativePath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, html);
}

function renderHome() {
  const featured = articles.slice(0, 3)
    .map((article) => `<article class="article-teaser">
      <p class="eyebrow">${escapeHtml(article.keyword)}</p>
      <h3><a href="${slugToPath(article.slug)}">${escapeHtml(article.title)}</a></h3>
      <p>${escapeHtml(article.description)}</p>
    </article>`)
    .join("");
  const content = `<section class="hero">
    <div class="hero-copy">
      <p class="eyebrow">Adult dance posture self-check</p>
      <h1>Check your dance posture before choosing your next online class.</h1>
      <p>${escapeHtml(site.description)}</p>
      <div class="hero-actions">
        <a class="button" href="/assessment/">Start posture assessment</a>
        <a class="button secondary" href="/practice-plans/">Get a free practice plan</a>
      </div>
    </div>
    <div class="hero-panel" aria-label="Assessment preview">
      <span class="score-label">Self-check route</span>
      <ol>
        <li>Spot the posture issue</li>
        <li>Match it to a practice focus</li>
        <li>Choose a course path</li>
      </ol>
    </div>
  </section>
  <section class="band">
    <div class="section-heading">
      <p class="eyebrow">Commercial loop</p>
      <h2>Traffic to trust to practice to trackable course clicks</h2>
      <p>Every guide is built around search intent, a practical self-check, a free practice step, and a relevant course recommendation.</p>
    </div>
    <div class="metrics-grid">
      <div><strong>${articles.length}</strong><span>SEO articles</span></div>
      <div><strong>6</strong><span>Course offers</span></div>
      <div><strong>5</strong><span>Loop stages</span></div>
    </div>
  </section>
  ${comparisonTable()}
  <section class="content-grid">
    <div class="section-heading">
      <p class="eyebrow">Start here</p>
      <h2>Popular posture guides</h2>
    </div>
    ${featured}
  </section>
  <section class="split-section">
    <div>
      <p class="eyebrow">Lightweight assessment</p>
      <h2>Get a course direction in under a minute</h2>
      <p>The v1 assessment avoids diagnosis and focuses on learner intent: posture, balance, rhythm, mobility, or beginner structure.</p>
    </div>
    <a class="button" href="/assessment/">Take the assessment</a>
  </section>
  <section class="split-section">
    <div>
      <p class="eyebrow">Direct revenue test</p>
      <h2>Would a short posture reset kit help?</h2>
      <p>Join the waitlist for a future low-cost practice kit with printable checks, drills, and progress notes. No payment is collected yet.</p>
    </div>
    <a class="button secondary" href="/posture-reset-kit/">Join the waitlist</a>
  </section>
  ${newsletterBlock("home")}`;
  return pageShell({
    title: "Dance posture checks for adult beginners",
    description: site.description,
    pathName: "/",
    content
  });
}

function renderDancePosture() {
  const offer = offerById("beginner-foundations");
  return pageShell({
    title: "Dance posture check",
    description: "Check common dance posture issues for adult beginners and choose a focused online class path.",
    pathName: "/dance-posture/",
    content: `<section class="page-intro">
      <p class="eyebrow">Dance posture check</p>
      <h1>Find the posture issue that is holding back your dancing.</h1>
      <p>Use this beginner-friendly route to check alignment, balance, core support, shoulder tension, and rhythm before choosing your next online dance class.</p>
    </section>
    ${affiliateNotice()}
    <section class="content-grid">
      <article class="article-teaser">
        <p class="eyebrow">Alignment</p>
        <h2>Stack ribs, pelvis, and feet</h2>
        <p>A clean posture base makes choreography easier to learn and easier to repeat.</p>
      </article>
      <article class="article-teaser">
        <p class="eyebrow">Balance</p>
        <h2>Transfer weight without rushing</h2>
        <p>Most beginner wobbles come from moving the upper body before the standing leg is ready.</p>
      </article>
      <article class="article-teaser">
        <p class="eyebrow">Rhythm</p>
        <h2>Let timing guide the shape</h2>
        <p>Counting and marking smaller can make posture feel calmer once music starts.</p>
      </article>
    </section>
    <section class="split-section">
      <div>
        <p class="eyebrow">Next step</p>
        <h2>Take the self-check or start with beginner foundations.</h2>
        <p>The fastest v1 path is to identify your main issue, then choose a course that matches it.</p>
      </div>
      <div class="stacked-actions">
        <a class="button" href="/assessment/">Start assessment</a>
        <a class="button secondary" href="/practice-plans/">Use a free practice plan</a>
        <a class="button secondary" data-track="affiliate-click" data-offer="${escapeHtml(offer.id)}" data-source="dance-posture" data-placement="landing-secondary" href="${trackedOfferUrl(offer, "dance-posture", "landing-secondary")}">${escapeHtml(offer.cta)}</a>
      </div>
    </section>`
  });
}

function renderPracticePlans() {
  const cards = practicePlans
    .map((plan) => {
      const offer = offerById(plan.offerId);
      return `<article class="plan-card" id="${escapeHtml(plan.id)}">
        <p class="eyebrow">${escapeHtml(plan.minutes)} minute practice</p>
        <h2>${escapeHtml(plan.name)}</h2>
        <p class="muted">${escapeHtml(plan.focus)}</p>
        <ol>${plan.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
        <a class="button" data-track="affiliate-click" data-offer="${escapeHtml(offer.id)}" data-source="practice-plans" data-placement="${escapeHtml(plan.id)}" href="${trackedOfferUrl(offer, "practice-plans", plan.id)}">${escapeHtml(offer.cta)}</a>
      </article>`;
    })
    .join("");
  return pageShell({
    title: "Free dance practice plans",
    description: "Short practice plans for adult dance beginners covering alignment, balance, rhythm, and mobility, each mapped to a course recommendation.",
    pathName: "/practice-plans/",
    content: `<section class="page-intro">
      <p class="eyebrow">Free practice plans</p>
      <h1>Choose one short practice loop before buying another course.</h1>
      <p>These plans turn a posture issue into a small action. If the plan matches your problem, the course CTA below it is more likely to be relevant.</p>
    </section>
    ${affiliateNotice()}
    <section class="plan-grid">${cards}</section>
    ${practicePlanProductExperimentBlock()}
    ${productWaitlistBlock("practice-plans")}
    ${newsletterBlock("practice-plans")}`
  });
}

function renderPostureResetKit() {
  return pageShell({
    title: "Dance Posture Reset Kit waitlist",
    description: "Join the Dance Posture Reset Kit waitlist for a future low-cost educational practice kit for adult dance learners.",
    pathName: "/posture-reset-kit/",
    content: `<section class="page-intro">
      <p class="eyebrow">Direct revenue experiment</p>
      <h1>Dance Posture Reset Kit waitlist</h1>
      <p>A future educational kit for adult dance learners who want a calmer way to practice posture, balance, rhythm, and mobility between online classes.</p>
      <div class="stacked-actions">
        <a class="button secondary" data-track="product-sample-download" data-source="posture-reset-kit" data-placement="hero" href="/posture-reset-kit/sample/?source=posture-reset-kit&placement=hero">Open the free sample</a>
      </div>
    </section>
    <section class="comparison-section">
      <div class="section-heading">
        <p class="eyebrow">What the kit may include</p>
        <h2>A compact practice product before payment tooling.</h2>
        <p>This page validates demand before we ask the user to buy checkout software, create a Stripe account, or collect payment. Start with the free sample to see whether the format is useful.</p>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Module</th><th>Reader outcome</th><th>Format</th></tr></thead>
          <tbody>
            <tr><td>Posture stack checklist</td><td>Find one alignment issue before practice</td><td>Printable PDF</td></tr>
            <tr><td>Balance and weight transfer loop</td><td>Reduce rushed steps and small hops</td><td>7-day drill plan</td></tr>
            <tr><td>Rhythm confidence tracker</td><td>Separate beat, weight shifts, and arms</td><td>Practice log</td></tr>
            <tr><td>Course choice worksheet</td><td>Pick the right course path after self-checking</td><td>Decision guide</td></tr>
          </tbody>
        </table>
      </div>
    </section>
    <section class="operator-panel">
      <div>
        <p class="eyebrow">No-payment validation</p>
        <h2>What counts as signal?</h2>
      </div>
      <ul>
        <li>Free sample opens or prints from /posture-reset-kit/sample/.</li>
        <li>Waitlist conversion rate from articles, practice plans, and assessment results.</li>
        <li>Most common blocker: alignment, balance, rhythm, or mobility.</li>
        <li>Price comfort distribution before any payment tool is purchased.</li>
        <li>Replies from subscribers asking for the kit, a sample page, or launch timing.</li>
      </ul>
    </section>
    ${productWaitlistBlock("posture-reset-kit")}
    ${affiliateNotice()}`
  });
}

function renderPostureResetKitSample() {
  return pageShell({
    title: "Dance Posture Reset Kit sample",
    description: "A free printable sample from the planned Dance Posture Reset Kit for adult dance learners.",
    pathName: "/posture-reset-kit/sample/",
    content: `<section class="page-intro">
      <p class="eyebrow">Free sample</p>
      <h1>Dance Posture Reset Kit sample page</h1>
      <p>Use this no-payment sample before joining the waitlist. It previews the format: one self-check, one tiny drill loop, and one practice note.</p>
      <div class="stacked-actions">
        <button class="button" data-track="product-sample-download" data-source="posture-reset-kit-sample" data-placement="print-button" type="button" onclick="window.print()">Print sample</button>
        <a class="button secondary" data-track="product-interest-click" data-source="posture-reset-kit-sample" data-placement="sample-end" href="/posture-reset-kit/?source=posture-reset-kit-sample&placement=sample-end">Join the waitlist</a>
      </div>
    </section>
    <section class="article-detail printable-sample">
      <header>
        <p class="eyebrow">Module sample</p>
        <h1>Posture Stack Check</h1>
        <p>Goal: find one alignment cue before practice without turning the session into a full technique class.</p>
      </header>
      <section>
        <h2>60-second self-check</h2>
        <ol>
          <li>Stand in parallel with soft knees and even weight through both feet.</li>
          <li>Let the ribs settle over the pelvis without squeezing the stomach.</li>
          <li>Lengthen through the crown of the head and release the shoulders down.</li>
          <li>Mark the one place that changes first when you start moving: ribs, hips, shoulders, or neck.</li>
        </ol>
      </section>
      <section>
        <h2>3-minute drill loop</h2>
        <ol>
          <li>Eight slow weight shifts while keeping ribs over pelvis.</li>
          <li>Eight small plies or knee bends without tucking the pelvis.</li>
          <li>Eight step-touches with relaxed shoulders and steady breath.</li>
          <li>Repeat once, then write the single cue that helped most.</li>
        </ol>
      </section>
      <section>
        <h2>Practice note</h2>
        <p>If the cue makes movement calmer, keep it for the next session. If it creates tension, choose a smaller cue and use the free practice plans first.</p>
      </section>
      <section class="recommendation">
        <p><strong>No payment is collected.</strong> This sample only tests whether the future kit format is worth building.</p>
        <a class="button" data-track="product-interest-click" data-source="posture-reset-kit-sample" data-placement="sample-footer" href="/posture-reset-kit/?source=posture-reset-kit-sample&placement=sample-footer">Join the reset kit waitlist</a>
      </section>
    </section>`
  });
}

function renderArticleIndex() {
  const cards = articles
    .map((article) => {
      const offer = offerById(article.offerId);
      return `<article class="article-card">
        <p class="eyebrow">${escapeHtml(article.keyword)}</p>
        <h2><a href="${slugToPath(article.slug)}">${escapeHtml(article.title)}</a></h2>
        <p>${escapeHtml(article.description)}</p>
        <span class="pill">Course match: ${escapeHtml(offer.name)}</span>
      </article>`;
    })
    .join("");
  return pageShell({
    title: "Dance posture articles",
    description: "SEO guides for adult dance beginners covering posture, balance, core engagement, rhythm, and online course selection.",
    pathName: "/articles/",
    content: `<section class="page-intro">
      <p class="eyebrow">SEO content library</p>
      <h1>Dance posture guides for adult learners</h1>
      <p>Each guide follows the same conversion structure: problem, common causes, self-check, improvement path, and a relevant course recommendation.</p>
    </section>
    <section class="article-list">${cards}</section>`
  });
}

function renderArticle(article) {
  const offer = offerById(article.offerId);
  const sections = article.sections
    .map(([heading, body]) => `<section>
      <h2>${escapeHtml(heading)}</h2>
      <p>${escapeHtml(body)}</p>
    </section>`)
    .join("");
  const relatedLinks = (article.relatedLinks || [])
    .map(([href, label]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`)
    .join("");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    author: { "@type": "Organization", name: site.name },
    publisher: { "@type": "Organization", name: site.name },
    mainEntityOfPage: `${site.origin}${slugToPath(article.slug)}`
  };
  return pageShell({
    title: article.title,
    description: article.description,
    pathName: slugToPath(article.slug),
    extraHead: `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
    content: `<article class="article-detail">
      <header>
        <p class="eyebrow">${escapeHtml(article.keyword)}</p>
        <h1>${escapeHtml(article.title)}</h1>
        <p>${escapeHtml(article.description)}</p>
      </header>
      ${affiliateNotice()}
      ${article.slug === "online-dance-course-comparison-for-adults" ? candidateComparisonTable(article.slug) : ""}
      ${sections}
      ${relatedLinks ? `<section class="related-links">
        <p class="eyebrow">Related next steps</p>
        <h2>Keep the practice route connected</h2>
        <ul>${relatedLinks}</ul>
      </section>` : ""}
      <section class="recommendation">
        <p class="eyebrow">Recommended next step</p>
        <h2>${escapeHtml(offer.name)} is the current candidate match.</h2>
        <p>${escapeHtml(offer.trustNote || offer.intent)}</p>
        ${offerCard(offer, article.slug, "article-end")}
      </section>
    </article>`
  });
}

function renderCourses() {
  const grouped = offers
    .map((offer) => offerCard(offer, "courses", "course-directory"))
    .join("");
  return pageShell({
    title: "Recommended online dance courses",
    description: "Online dance course recommendations grouped by beginner intent: foundations, ballet alignment, jazz coordination, Latin balance, mobility, and rhythm.",
    pathName: "/courses/",
    content: `<section class="page-intro">
      <p class="eyebrow">Course recommendations</p>
      <h1>Choose a course by the posture problem you want to solve.</h1>
      <p>These recommendations are now organized around named monetization candidates. Approved affiliate links still need to replace the placeholder URLs before paid traffic or launch claims.</p>
    </section>
    ${affiliateNotice()}
    ${candidateComparisonTable("courses")}
    ${sourceList()}
    <section class="offer-grid">${grouped}</section>`
  });
}

function renderAssessment() {
  const questionHtml = assessmentQuestions
    .map((question) => `<fieldset class="question">
      <legend>${escapeHtml(question.label)}</legend>
      ${question.options
        .map(([value, label]) => `<label><input type="radio" name="${escapeHtml(question.id)}" value="${escapeHtml(value)}" required> ${escapeHtml(label)}</label>`)
        .join("")}
    </fieldset>`)
    .join("");
  const offerData = offers.map((offer) => ({
    id: offer.id,
    name: offer.name,
    description: offer.description,
    platform: offer.platform,
    affiliateStatus: offer.affiliateStatus,
    trustNote: offer.trustNote,
    cta: offer.cta,
    href: trackedOfferUrl(offer, "assessment", "result")
  }));
  return pageShell({
    title: "Dance posture assessment",
    description: "A lightweight self-check for adult dance learners that maps posture, balance, rhythm, and mobility issues to online course paths.",
    pathName: "/assessment/",
    extraHead: `<script id="offer-data" type="application/json">${scriptJson(offerData)}</script>`,
    content: `<section class="page-intro">
      <p class="eyebrow">One-minute self-check</p>
      <h1>Find the course path that matches your dance posture issue.</h1>
      <p>This is an educational self-check, not a diagnosis. Use it to choose a focused practice route.</p>
    </section>
    <section class="assessment-layout">
      <form id="assessment-form" class="assessment-form">
        ${questionHtml}
        <button class="button" type="submit">Show my course direction</button>
      </form>
      <aside id="assessment-result" class="result-panel" aria-live="polite">
        <p class="eyebrow">Result</p>
        <h2>Your recommendation will appear here.</h2>
        <p>Answer the questions to get a learning focus, a free practice plan, and a trackable course CTA.</p>
      </aside>
    </section>
    ${newsletterBlock("assessment")}`
  });
}

function renderBusinessLoop() {
  const stages = loopStages
    .map(([name, body], index) => `<article class="loop-stage">
      <span>${index + 1}</span>
      <h2>${escapeHtml(name)}</h2>
      <p>${escapeHtml(body)}</p>
    </article>`)
    .join("");
  const rules = caseStudyRules
    .map(([name, body]) => `<article class="article-teaser">
      <p class="eyebrow">Case lesson</p>
      <h2>${escapeHtml(name)}</h2>
      <p>${escapeHtml(body)}</p>
    </article>`)
    .join("");
  const faq = faqBlock();
  return pageShell({
    title: "Commercial loop strategy",
    description: "The DancePostureCheck commercial loop: SEO acquisition, posture activation, affiliate conversion, retention, and learning metrics.",
    pathName: "/business-loop/",
    extraHead: `<script type="application/ld+json">${scriptJson(faq.jsonLd)}</script>`,
    content: `<section class="page-intro">
      <p class="eyebrow">Business loop</p>
      <h1>From adult dance search intent to attributable course revenue.</h1>
      <p>The model follows two reference lessons: free-first content/tools build broad intent capture, and the business only matters when the user can move from problem to completed action.</p>
    </section>
    <section class="loop-grid">${stages}</section>
    <section class="content-grid">
      <div class="section-heading">
        <p class="eyebrow">Case study translation</p>
        <h2>Use AI to close a small revenue loop, not to decorate the workflow.</h2>
        <p>These rules adapt OpenExamPrep's free-first education funnel and the closed-loop operating principle to DancePostureCheck.</p>
      </div>
      ${rules}
    </section>
    <section class="operator-panel">
      <div>
        <p class="eyebrow">Operator dashboard</p>
        <h2>Minimum metrics for the first revenue loop</h2>
      </div>
      <ul>
        <li>Indexed pages and organic landing pages</li>
        <li>Assessment starts and completed recommendation results</li>
        <li>Practice-plan views and newsletter signups</li>
        <li>Affiliate outbound clicks by source and placement</li>
        <li>Affiliate platform conversions reconciled weekly</li>
      </ul>
    </section>
    ${faq.html}`
  });
}

function renderOperations() {
  const checklist = launchChecklist
    .map(([name, body]) => `<li><strong>${escapeHtml(name)}:</strong> ${escapeHtml(body)}</li>`)
    .join("");
  const envRows = offers
    .map((offer) => `<tr>
      <td>${escapeHtml(offer.id)}</td>
      <td><code>${escapeHtml(offer.envName)}</code></td>
      <td>${offer.url.includes("example.com") ? "Needs real affiliate URL" : "Configured"}</td>
    </tr>`)
    .join("");
  const csvHeader = reconciliationColumns.join(",");
  return pageShell({
    title: "Commercial operations checklist",
    description: "Launch checklist, affiliate environment variables, and weekly reconciliation template for operating the DancePostureCheck commercial loop.",
    pathName: "/operations/",
    extraHead: `<meta name="robots" content="noindex">`,
    content: `<section class="page-intro">
      <p class="eyebrow">Operator workspace</p>
      <h1>Turn the site from a funnel into a weekly revenue loop.</h1>
      <p>This page is intentionally noindex. It documents the remaining operational steps needed before claiming the commercial loop is complete.</p>
    </section>
    <section class="operator-panel">
      <div>
        <p class="eyebrow">Closed-loop boundary</p>
        <h2>What can be automated, and what still needs the owner.</h2>
      </div>
      <ul>
        <li>Automate content generation, static publishing, tracked redirects, event logs, weekly reports, and blocker summaries.</li>
        <li>Keep human approval for affiliate applications, payout/tax details, paid tools, medical claims, and product payment collection.</li>
        <li>Do not call the loop complete until partner conversion evidence proves at least one attributable commission.</li>
      </ul>
    </section>
    <section class="operator-panel">
      <div>
        <p class="eyebrow">Launch checklist</p>
        <h2>Before production traffic</h2>
      </div>
      <ol>${checklist}</ol>
    </section>
    <section class="comparison-section">
      <div class="section-heading">
        <p class="eyebrow">Affiliate URL configuration</p>
        <h2>Set these Netlify environment variables before launch.</h2>
        <p>The build uses environment variables first and falls back to example.com placeholders only for local development.</p>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Offer</th><th>Environment variable</th><th>Status in this build</th></tr></thead>
          <tbody>${envRows}</tbody>
        </table>
      </div>
    </section>
    <section class="operator-panel">
      <div>
        <p class="eyebrow">Weekly reconciliation</p>
        <h2>Match function logs to partner payouts.</h2>
      </div>
      <div>
        <p>Use the CSV template to compare outbound events with affiliate-platform conversions by source, placement, and offer.</p>
        <p><a class="button" href="/ops/weekly-reconciliation-template.csv">Download CSV template</a></p>
        <p>Run <code>npm run report -- path/to/events.jsonl path/to/reconciliation.csv</code> to summarize clicks, outbound visits, conversions, commission, and EPC.</p>
        <p class="muted"><code>${escapeHtml(csvHeader)}</code></p>
      </div>
    </section>`
  });
}

function renderDisclosure() {
  return pageShell({
    title: "Affiliate disclosure",
    description: "DancePostureCheck affiliate disclosure and recommendation policy.",
    pathName: "/affiliate-disclosure/",
    content: `<section class="legal-page">
      <h1>Affiliate disclosure</h1>
      <p>DancePostureCheck may earn a commission when visitors click course links and make a purchase. This does not change the price you pay.</p>
      <p>Recommendations are based on learner intent, posture topic, course category, and fit for adult beginners. We avoid claims that a course can diagnose, treat, or guarantee a physical outcome.</p>
      <p>Affiliate links are tracked so we can understand which pages and calls to action send useful traffic to partner offers.</p>
    </section>`
  });
}

function renderPrivacy() {
  return pageShell({
    title: "Privacy policy",
    description: "DancePostureCheck privacy policy for analytics, affiliate click tracking, and contact information.",
    pathName: "/privacy/",
    content: `<section class="legal-page">
      <h1>Privacy policy</h1>
      <p>DancePostureCheck collects basic analytics events such as page views and outbound affiliate clicks. The static v1 site does not require accounts and does not store uploaded videos or images.</p>
      <p>Affiliate redirect pages may pass campaign parameters to partner websites. Partner sites are governed by their own privacy policies.</p>
      <p>If you contact us by email, we use your message only to respond to your request. Contact: <a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a>.</p>
    </section>`
  });
}

function renderContact() {
  return pageShell({
    title: "Contact",
    description: "Contact DancePostureCheck about course recommendations, affiliate partnerships, corrections, or reader feedback.",
    pathName: "/contact/",
    content: `<section class="page-intro">
      <p class="eyebrow">Contact</p>
      <h1>Reach DancePostureCheck.</h1>
      <p>Use this form for corrections, reader feedback, affiliate partnership questions, and course recommendation updates. Do not send medical information or urgent health questions.</p>
    </section>
    <section class="assessment-layout">
      <form class="newsletter-form contact-form" name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" data-contact-source="contact-page">
        <input type="hidden" name="form-name" value="contact">
        <p class="hidden-field">
          <label>Do not fill this out: <input name="bot-field"></label>
        </p>
        <label>
          <span>Name</span>
          <input type="text" name="name" autocomplete="name" required>
        </label>
        <label>
          <span>Email</span>
          <input type="email" name="email" autocomplete="email" required>
        </label>
        <label>
          <span>Topic</span>
          <select name="topic" required>
            <option value="">Choose one</option>
            <option value="reader-feedback">Reader feedback</option>
            <option value="correction">Correction or update</option>
            <option value="affiliate-partnership">Affiliate or partnership</option>
            <option value="course-suggestion">Course suggestion</option>
          </select>
        </label>
        <label>
          <span>Message</span>
          <textarea name="message" rows="6" required></textarea>
        </label>
        <button class="button" type="submit">Send message</button>
        <p class="form-status" aria-live="polite">We use contact details only to respond. Email: <a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a></p>
      </form>
      <aside class="result-panel">
        <p class="eyebrow">Partnerships</p>
        <h2>Publisher review notes</h2>
        <p>DancePostureCheck uses editorial recommendations, clear affiliate disclosure, tracked redirects, and no medical claims. Partner review materials are available in the publisher kit.</p>
        <a class="button secondary" href="/publisher-kit/">View publisher kit</a>
      </aside>
    </section>`
  });
}

function renderPublisherKit() {
  const offerRows = offers
    .map((offer) => `<tr>
      <td>${escapeHtml(offer.name)}</td>
      <td>${escapeHtml(offer.platform || "TBD")}</td>
      <td>${escapeHtml(offer.intent)}</td>
      <td>${escapeHtml(offer.affiliateStatus)}</td>
    </tr>`)
    .join("");
  return pageShell({
    title: "Publisher kit",
    description: "Noindex publisher kit for affiliate and partner review of DancePostureCheck.",
    pathName: "/publisher-kit/",
    extraHead: `<meta name="robots" content="noindex">`,
    content: `<section class="page-intro">
      <p class="eyebrow">Publisher kit</p>
      <h1>DancePostureCheck partner review profile.</h1>
      <p>This noindex page summarizes the site for affiliate and partnership review. It does not claim approved partnerships, traffic numbers, credentials, or endorsements that have not been verified.</p>
    </section>
    <section class="operator-panel">
      <div>
        <p class="eyebrow">Publisher profile</p>
        <h2>Adult dance learning, posture, and course-fit education.</h2>
      </div>
      <ul>
        <li>Audience: adult recreational dance learners, beginner-to-intermediate students, and movement-focused readers.</li>
        <li>Promotion method: SEO guides, self-check tools, opt-in email, discovery resource pages, and editorial comparison pages.</li>
        <li>Compliance: clear affiliate disclosure, no forced clicks, no cookie stuffing, no unsolicited messaging, no trademark bidding, and no medical diagnosis or treatment claims.</li>
        <li>Tracking: outbound routes preserve offer, source, placement, UTM campaign, and UTM content for weekly reconciliation.</li>
        <li>Contact: <a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a> or <a href="/contact/">contact form</a>.</li>
      </ul>
    </section>
    <section class="comparison-section">
      <div class="section-heading">
        <p class="eyebrow">Candidate offer map</p>
        <h2>Current monetization candidates and status.</h2>
        <p>Approved affiliate links must be configured before these routes are treated as revenue-ready.</p>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Candidate</th><th>Platform</th><th>Reader intent</th><th>Status</th></tr></thead>
          <tbody>${offerRows}</tbody>
        </table>
      </div>
    </section>
    <section class="operator-panel">
      <div>
        <p class="eyebrow">Review links</p>
        <h2>Pages most relevant to partner approval.</h2>
      </div>
      <ul>
        <li><a href="/courses/">Course candidate comparison</a></li>
        <li><a href="/articles/online-dance-course-comparison-for-adults/">Online dance course comparison for adults</a></li>
        <li><a href="/assessment/">Posture assessment funnel</a></li>
        <li><a href="/affiliate-disclosure/">Affiliate disclosure</a></li>
        <li><a href="/privacy/">Privacy policy</a></li>
      </ul>
    </section>`
  });
}

function renderRedirect(offer) {
  if (!isApprovedOfferUrl(offer)) {
    return pageShell({
      title: `${offer.name} candidate not active`,
      description: `${offer.name} is a monetization candidate, but its approved affiliate link is not configured yet.`,
      pathName: `/go/${offer.id}/`,
      extraHead: `<meta name="robots" content="noindex">`,
      content: `<section class="redirect-page">
        <p class="eyebrow">Candidate route paused</p>
        <h1>${escapeHtml(offer.name)} is not linked yet.</h1>
        <p>This recommendation route is tracked, but DancePostureCheck does not send readers to placeholder affiliate URLs. The approved partner link still needs to be configured before outbound redirects are enabled.</p>
        <ul>
          <li><strong>Current status:</strong> ${escapeHtml(offer.affiliateStatus)}</li>
          <li><strong>Required variable:</strong> <code>${escapeHtml(offer.envName)}</code></li>
          <li><strong>Reader fit:</strong> ${escapeHtml(offer.intent)}</li>
        </ul>
        <div class="stacked-actions">
          <a class="button" href="/practice-plans/">Use a free practice plan</a>
          <a class="button secondary" href="/courses/">Compare all candidates</a>
        </div>
      </section>
      ${newsletterBlock(`paused-offer-${offer.id}`, {
        offer: offer.id,
        platform: offer.platform,
        intent: offer.intent,
        env_name: offer.envName
      })}`
    });
  }

  return pageShell({
    title: `Redirecting to ${offer.name}`,
    description: `Trackable outbound redirect for ${offer.name}.`,
    pathName: `/go/${offer.id}/`,
    extraHead: `<meta name="robots" content="noindex">
  <script>
    window.DPC_REDIRECT = ${JSON.stringify({
      offerId: offer.id,
      target: externalOfferUrl(offer, "redirect", "fallback")
    })};
  </script>`,
    content: `<section class="redirect-page">
      <p class="eyebrow">Affiliate redirect</p>
      <h1>Opening ${escapeHtml(offer.name)}</h1>
      <p>You are leaving DancePostureCheck for a partner course page. The link may earn us a commission.</p>
      <a class="button" data-redirect-fallback href="${escapeHtml(externalOfferUrl(offer, "manual", "redirect-page"))}">Continue to course</a>
    </section>`
  });
}

function renderSitemap() {
  const urls = [
    "/",
    "/dance-posture/",
    "/articles/",
    "/assessment/",
    "/practice-plans/",
    "/posture-reset-kit/",
    "/posture-reset-kit/sample/",
    "/courses/",
    "/contact/",
    "/business-loop/",
    "/affiliate-disclosure/",
    "/privacy/",
    ...articles.map((article) => slugToPath(article.slug))
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${site.origin}${url}</loc></url>`).join("\n")}
</urlset>
`;
}

function renderRss() {
  const items = articles
    .map((article) => `<item>
      <title>${escapeHtml(article.title)}</title>
      <link>${site.origin}${slugToPath(article.slug)}</link>
      <guid>${site.origin}${slugToPath(article.slug)}</guid>
      <description>${escapeHtml(article.description)}</description>
    </item>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeHtml(site.name)} Articles</title>
    <link>${site.origin}/articles/</link>
    <description>${escapeHtml(site.description)}</description>
    ${items}
  </channel>
</rss>
`;
}

function copyAssets() {
  for (const file of ["style.css", "app.js"]) {
    fs.copyFileSync(path.join(root, "src", "assets", file), path.join(dist, "assets", file));
  }
}

function build() {
  cleanDist();
  copyAssets();
  writePage("index.html", renderHome());
  writePage("dance-posture/index.html", renderDancePosture());
  writePage("articles/index.html", renderArticleIndex());
  for (const article of articles) {
    writePage(`articles/${article.slug}/index.html`, renderArticle(article));
  }
  writePage("assessment/index.html", renderAssessment());
  writePage("practice-plans/index.html", renderPracticePlans());
  writePage("posture-reset-kit/index.html", renderPostureResetKit());
  writePage("posture-reset-kit/sample/index.html", renderPostureResetKitSample());
  writePage("courses/index.html", renderCourses());
  writePage("business-loop/index.html", renderBusinessLoop());
  writePage("operations/index.html", renderOperations());
  writePage("contact/index.html", renderContact());
  writePage("publisher-kit/index.html", renderPublisherKit());
  writePage("affiliate-disclosure/index.html", renderDisclosure());
  writePage("privacy/index.html", renderPrivacy());
  for (const offer of offers) {
    writePage(`go/${offer.id}/index.html`, renderRedirect(offer));
  }
  writePage("robots.txt", `User-agent: *
Allow: /

Sitemap: ${site.origin}/sitemap.xml
`);
  writePage(googleVerificationFileName, `google-site-verification: ${googleVerificationFileName}`);
  writePage("sitemap.xml", renderSitemap());
  writePage("rss.xml", renderRss());
  writePage("ops/weekly-reconciliation-template.csv", `${reconciliationColumns.join(",")}
2026-06-10,/dance-posture/,dance-posture,landing-secondary,beginner-foundations,0,0,0,0,replace this sample row
`);
}

build();
console.log(`Built ${articles.length} articles and ${offers.length} offer redirects in dist/`);
