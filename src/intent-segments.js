const fs = require("fs");
const path = require("path");
const { offers } = require("./site-data");

const root = path.resolve(__dirname, "..");
const eventsPath = path.resolve(root, process.argv[2] || "data/sample-loop-events.jsonl");
const formsPath = path.resolve(root, process.argv[3] || "data/sample-form-submissions.csv");
const outputPath = path.resolve(root, process.argv[4] || "docs/intent-segment-brief.md");

function parseJsonMaybe(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function normalizeEvent(raw) {
  if (!raw) return null;
  const record = raw.record || raw;
  if (!record.event) return null;
  return {
    event: String(record.event),
    path: String(record.path || ""),
    at: String(record.at || ""),
    payload: record.payload || {}
  };
}

function parseEventLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return [];
  const direct = parseJsonMaybe(trimmed);
  if (Array.isArray(direct)) return direct.map(normalizeEvent).filter(Boolean);
  if (direct) {
    if (direct.type === "danceposturecheck.loop_event") return [normalizeEvent(direct.record)].filter(Boolean);
    return [normalizeEvent(direct)].filter(Boolean);
  }
  const marker = "danceposturecheck.loop_event";
  const markerIndex = trimmed.indexOf(marker);
  if (markerIndex === -1) return [];
  const jsonStart = trimmed.indexOf("{", markerIndex);
  if (jsonStart === -1) return [];
  const embedded = parseJsonMaybe(trimmed.slice(jsonStart));
  return [embedded?.record ? normalizeEvent(embedded.record) : normalizeEvent(embedded)].filter(Boolean);
}

function parseEvents(filePath) {
  if (!fs.existsSync(filePath)) return [];
  return fs.readFileSync(filePath, "utf8").split(/\r?\n/).flatMap(parseEventLine);
}

function parseCsv(input) {
  const rows = [];
  let row = [];
  let value = "";
  let inQuotes = false;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    const next = input[index + 1];
    if (char === '"' && inQuotes && next === '"') {
      value += '"';
      index += 1;
      continue;
    }
    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (char === "," && !inQuotes) {
      row.push(value);
      value = "";
      continue;
    }
    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(value);
      if (row.some((cell) => cell.trim())) rows.push(row);
      row = [];
      value = "";
      continue;
    }
    value += char;
  }
  if (value || row.length) {
    row.push(value);
    if (row.some((cell) => cell.trim())) rows.push(row);
  }
  const headers = (rows.shift() || []).map((header) => header.trim());
  return rows.map((cells) =>
    Object.fromEntries(headers.map((header, index) => [header, String(cells[index] || "").trim()]))
  );
}

function parseForms(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const text = fs.readFileSync(filePath, "utf8");
  if (!text.trim()) return [];
  if (filePath.endsWith(".json")) {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : parsed.submissions || [];
  }
  return parseCsv(text);
}

function value(row, names, fallback = "") {
  for (const name of names) {
    if (row[name] != null && String(row[name]).trim()) return String(row[name]).trim();
  }
  return fallback;
}

function add(map, key, field, amount = 1) {
  const current = map.get(key) || {
    key,
    offer: "unknown",
    focus: "unknown",
    source: "unknown",
    assessment_results: 0,
    affiliate_clicks: 0,
    affiliate_outbound: 0,
    newsletter_signups: 0,
    paused_offer_signups: 0,
    product_waitlist_signups: 0,
    product_sample_downloads: 0
  };
  current[field] += amount;
  map.set(key, current);
  return current;
}

function offerFor(id) {
  return offers.find((offer) => offer.id === id);
}

function segmentFromPausedSource(source) {
  return source.startsWith("paused-offer-") ? source.replace("paused-offer-", "") : "";
}

function sourceForEvent(event) {
  return String(event.payload.source || event.path || "unknown");
}

const segments = new Map();
const events = parseEvents(eventsPath);
const forms = parseForms(formsPath);

for (const event of events) {
  const offer = String(event.payload.offer || "");
  const focus = String(event.payload.focus || event.payload.blocker || event.payload.intent || "");
  const source = sourceForEvent(event);
  const segmentOffer = offer || segmentFromPausedSource(source) || "unknown";
  const key = `${segmentOffer}|${focus || "unknown"}|${source}`;
  if (!["assessment_result", "affiliate_click", "affiliate_outbound", "newsletter_signup", "product_waitlist_signup", "product_sample_download"].includes(event.event)) continue;
  const segment = add(segments, key, event.event === "assessment_result" ? "assessment_results"
    : event.event === "affiliate_click" ? "affiliate_clicks"
      : event.event === "affiliate_outbound" ? "affiliate_outbound"
        : event.event === "newsletter_signup" ? "newsletter_signups"
          : event.event === "product_waitlist_signup" ? "product_waitlist_signups"
            : "product_sample_downloads");
  segment.offer = segmentOffer;
  segment.focus = focus || segment.focus;
  segment.source = source;
}

for (const form of forms) {
  const formName = value(form, ["form-name", "form_name", "form", "name"], "unknown");
  const source = value(form, ["source", "data-source", "utm_source"], "unknown");
  const pausedOffer = value(form, ["offer", "offer_id"], "") || segmentFromPausedSource(source);
  const focus = value(form, ["blocker", "focus", "intent"], "unknown");
  const key = `${pausedOffer || "unknown"}|${focus}|${source}`;
  if (formName === "newsletter") {
    const segment = add(segments, key, "newsletter_signups");
    segment.offer = pausedOffer || segment.offer;
    segment.focus = focus;
    segment.source = source;
    if (pausedOffer) segment.paused_offer_signups += 1;
  }
  if (formName === "product-waitlist") {
    const segment = add(segments, key, "product_waitlist_signups");
    segment.offer = pausedOffer || segment.offer;
    segment.focus = focus;
    segment.source = source;
  }
}

function md(value) {
  return String(value == null || value === "" ? "-" : value).replace(/\|/g, "\\|");
}

function score(segment) {
  return segment.affiliate_outbound * 5 +
    segment.product_waitlist_signups * 4 +
    segment.paused_offer_signups * 3 +
    segment.affiliate_clicks * 2 +
    segment.assessment_results +
    segment.newsletter_signups +
    segment.product_sample_downloads;
}

function nextMove(segment) {
  if (segment.offer !== "unknown" && offerFor(segment.offer)) {
    return `Keep warming this segment; after approval, route editorial follow-up to /go/${segment.offer}/.`;
  }
  if (segment.product_waitlist_signups > 0) {
    return "Use no-payment reset-kit follow-up and collect one more blocker detail before proposing any paid product.";
  }
  if (segment.assessment_results > 0) {
    return "Add a sharper practice-plan CTA for this focus and review next week's downstream actions.";
  }
  return "Continue no-cost distribution until this segment shows stronger downstream intent.";
}

const rows = Array.from(segments.values()).sort((a, b) => score(b) - score(a));
const topRows = rows.slice(0, 12);
const totals = rows.reduce((acc, row) => {
  for (const key of ["assessment_results", "affiliate_clicks", "affiliate_outbound", "newsletter_signups", "paused_offer_signups", "product_waitlist_signups", "product_sample_downloads"]) {
    acc[key] = (acc[key] || 0) + row[key];
  }
  return acc;
}, {});

const body = `# Intent Segment Brief

Generated by \`npm run segments:brief\`.

Inputs: \`${path.relative(root, eventsPath)}\`, \`${path.relative(root, formsPath)}\`

Purpose: preserve monetizable intent while approved affiliate links and real conversion evidence are still pending. This is not revenue proof; it is a prioritization brief for follow-up, partner applications, and post-approval launch targeting.

## Totals

| Assessment results | Affiliate clicks | Affiliate outbound | Newsletter signups | Paused-offer signups | Product waitlist | Product sample downloads |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ${totals.assessment_results || 0} | ${totals.affiliate_clicks || 0} | ${totals.affiliate_outbound || 0} | ${totals.newsletter_signups || 0} | ${totals.paused_offer_signups || 0} | ${totals.product_waitlist_signups || 0} | ${totals.product_sample_downloads || 0} |

## Priority Segments

| Segment | Offer | Focus | Source | Score | Evidence | Next move |
| --- | --- | --- | --- | ---: | --- | --- |
${topRows.map((row) => `| ${md(row.key)} | ${md(row.offer)} | ${md(row.focus)} | ${md(row.source)} | ${score(row)} | ${md(`assessment=${row.assessment_results}, click=${row.affiliate_clicks}, outbound=${row.affiliate_outbound}, newsletter=${row.newsletter_signups}, paused=${row.paused_offer_signups}, waitlist=${row.product_waitlist_signups}, sample=${row.product_sample_downloads}`)} | ${md(nextMove(row))} |`).join("\n") || "| - | - | - | - | 0 | No segment evidence yet. | Run no-cost distribution tasks first. |"}

## CEO Decisions

1. Use paused-offer signups as partner-application support, not as proof of commission.
2. When approved links arrive, launch the highest-scoring offer segment first and keep the paused-route newsletter capture for any still-unapproved offers.
3. If product waitlist intent beats affiliate outbound intent, keep validating the reset kit without checkout until the owner approves payment collection.
4. Do not buy ads, email software, checkout tooling, or domains from this brief alone.
`;

fs.writeFileSync(outputPath, body);

console.log("DancePostureCheck intent segment brief");
console.log(`Events parsed: ${events.length}`);
console.log(`Forms parsed: ${forms.length}`);
console.log(`Segments: ${rows.length}`);
console.log(`Output: ${path.relative(root, outputPath)}`);
