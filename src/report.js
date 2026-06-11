const fs = require("fs");
const path = require("path");
const { offers } = require("./site-data");

const inputPath = process.argv[2] || path.join(__dirname, "..", "data", "loop-events.jsonl");
const commissionPath = process.argv[3] || "";

function readOptional(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return "";
  return fs.readFileSync(filePath, "utf8");
}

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
    at: record.at || "",
    payload: record.payload || {}
  };
}

function parseLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const direct = parseJsonMaybe(trimmed);
  if (Array.isArray(direct)) return direct.map(normalizeEvent).filter(Boolean);
  if (direct) {
    if (direct.type === "danceposturecheck.loop_event") return normalizeEvent(direct.record);
    return normalizeEvent(direct);
  }

  const marker = "danceposturecheck.loop_event";
  const markerIndex = trimmed.indexOf(marker);
  if (markerIndex === -1) return null;

  const jsonStart = trimmed.indexOf("{", markerIndex);
  if (jsonStart === -1) return null;
  const embedded = parseJsonMaybe(trimmed.slice(jsonStart));
  if (!embedded) return null;
  return embedded.record ? normalizeEvent(embedded.record) : normalizeEvent(embedded);
}

function parseEvents(text) {
  const events = [];
  for (const line of text.split(/\r?\n/)) {
    const parsed = parseLine(line);
    if (Array.isArray(parsed)) events.push(...parsed);
    else if (parsed) events.push(parsed);
  }
  return events;
}

function parseCommissionCsv(text) {
  const rows = {};
  if (!text.trim()) return rows;
  const [headerLine, ...lines] = text.trim().split(/\r?\n/);
  const headers = headerLine.split(",").map((item) => item.trim());
  const offerIndex = headers.indexOf("offer_id");
  const conversionIndex = headers.indexOf("partner_conversions");
  const commissionIndex = headers.indexOf("commission_amount");
  if (offerIndex === -1) return rows;

  for (const line of lines) {
    const cells = line.split(",").map((item) => item.trim());
    const offerId = cells[offerIndex];
    if (!offerId) continue;
    rows[offerId] = rows[offerId] || { conversions: 0, commission: 0 };
    rows[offerId].conversions += Number(cells[conversionIndex] || 0);
    rows[offerId].commission += Number(cells[commissionIndex] || 0);
  }
  return rows;
}

function keyFor(event) {
  const payload = event.payload || {};
  return [
    payload.offer || "none",
    payload.source || event.path || "unknown",
    payload.placement || "none"
  ].join("|");
}

function productKeyFor(event) {
  const payload = event.payload || {};
  return [
    payload.source || event.path || "unknown",
    payload.placement || "none"
  ].join("|");
}

function summarize(events, commissions) {
  const byRoute = new Map();
  const byProductRoute = new Map();
  const totals = {
    page_view: 0,
    assessment_result: 0,
    practice_plan_click: 0,
    newsletter_signup: 0,
    contact_submit: 0,
    product_interest_click: 0,
    product_sample_download: 0,
    product_waitlist_signup: 0,
    affiliate_click: 0,
    affiliate_outbound: 0
  };

  for (const event of events) {
    if (Object.prototype.hasOwnProperty.call(totals, event.event)) totals[event.event] += 1;
    if (["product_interest_click", "product_sample_download", "product_waitlist_signup"].includes(event.event)) {
      const key = productKeyFor(event);
      const existing = byProductRoute.get(key) || {
        source: event.payload.source || event.path || "unknown",
        placement: event.payload.placement || "none",
        product_sample_downloads: 0,
        product_interest_clicks: 0,
        product_waitlist_signups: 0,
        interest_to_waitlist_rate: "0.00%",
        waitlist_rate: "0.00%"
      };
      if (event.event === "product_sample_download") existing.product_sample_downloads += 1;
      if (event.event === "product_interest_click") existing.product_interest_clicks += 1;
      if (event.event === "product_waitlist_signup") existing.product_waitlist_signups += 1;
      byProductRoute.set(key, existing);
    }
    if (!["affiliate_click", "affiliate_outbound"].includes(event.event)) continue;
    const key = keyFor(event);
    const existing = byRoute.get(key) || {
      offer: event.payload.offer || "none",
      source: event.payload.source || event.path || "unknown",
      placement: event.payload.placement || "none",
      affiliate_clicks: 0,
      affiliate_outbound: 0
    };
    existing[event.event === "affiliate_click" ? "affiliate_clicks" : "affiliate_outbound"] += 1;
    byRoute.set(key, existing);
  }

  const routes = Array.from(byRoute.values()).sort((a, b) => {
    if (b.affiliate_outbound !== a.affiliate_outbound) return b.affiliate_outbound - a.affiliate_outbound;
    return b.affiliate_clicks - a.affiliate_clicks;
  });
  const productRoutes = Array.from(byProductRoute.values())
    .map((route) => ({
      ...route,
      interest_to_waitlist_rate: route.product_interest_clicks > 0
        ? `${((route.product_waitlist_signups / route.product_interest_clicks) * 100).toFixed(2)}%`
        : "0.00%",
      waitlist_rate: route.product_sample_downloads > 0
        ? `${((route.product_waitlist_signups / route.product_sample_downloads) * 100).toFixed(2)}%`
        : "0.00%"
    }))
    .sort((a, b) => {
      if (b.product_waitlist_signups !== a.product_waitlist_signups) return b.product_waitlist_signups - a.product_waitlist_signups;
      if (b.product_interest_clicks !== a.product_interest_clicks) return b.product_interest_clicks - a.product_interest_clicks;
      return b.product_sample_downloads - a.product_sample_downloads;
    });

  const byOffer = offers.map((offer) => {
    const offerRoutes = routes.filter((route) => route.offer === offer.id);
    const outbound = offerRoutes.reduce((sum, route) => sum + route.affiliate_outbound, 0);
    const clicks = offerRoutes.reduce((sum, route) => sum + route.affiliate_clicks, 0);
    const commission = commissions[offer.id] || { conversions: 0, commission: 0 };
    return {
      offer: offer.id,
      name: offer.name,
      clicks,
      outbound,
      conversions: commission.conversions,
      commission: commission.commission,
      epc: outbound > 0 ? commission.commission / outbound : 0
    };
  });

  const recommendedRoute = routes.find((route) => route.affiliate_outbound > 0) || routes[0] || null;
  const recommendedOffer = byOffer
    .filter((row) => row.outbound > 0 || row.clicks > 0)
    .sort((a, b) => {
      if (b.epc !== a.epc) return b.epc - a.epc;
      return b.outbound - a.outbound;
    })[0] || null;

  return { totals, routes, productRoutes, byOffer, recommendedRoute, recommendedOffer };
}

function printTable(rows, headers) {
  console.log(headers.join("\t"));
  for (const row of rows) {
    console.log(headers.map((header) => row[header]).join("\t"));
  }
}

const input = readOptional(inputPath);
if (!input) {
  console.error(`No event export found at ${inputPath}`);
  console.error("Usage: npm run report -- path/to/netlify-events.jsonl [path/to/weekly-reconciliation.csv]");
  process.exit(1);
}

const events = parseEvents(input);
const commissions = parseCommissionCsv(readOptional(commissionPath));
const report = summarize(events, commissions);

console.log("DancePostureCheck revenue report");
console.log(`Events parsed: ${events.length}`);
console.log("");
printTable([report.totals], Object.keys(report.totals));
console.log("");
printTable(report.byOffer.map((row) => ({
  offer: row.offer,
  name: row.name,
  clicks: row.clicks,
  outbound: row.outbound,
  conversions: row.conversions,
  commission: row.commission.toFixed(2),
  epc: row.epc.toFixed(2)
})), ["offer", "name", "clicks", "outbound", "conversions", "commission", "epc"]);
console.log("");
printTable(report.routes, ["offer", "source", "placement", "affiliate_clicks", "affiliate_outbound"]);

console.log("");
console.log("Direct product funnel");
printTable(report.productRoutes, ["source", "placement", "product_sample_downloads", "product_interest_clicks", "product_waitlist_signups", "interest_to_waitlist_rate", "waitlist_rate"]);

console.log("");
console.log("Affiliate route prompt");
if (report.recommendedOffer && report.recommendedRoute) {
  console.log(`Prioritize offer=${report.recommendedOffer.offer}, source=${report.recommendedRoute.source}, placement=${report.recommendedRoute.placement}.`);
  console.log("Run npm run experiment:next -- path/to/events.jsonl path/to/reconciliation.csv for the formal weekly experiment suggestion.");
} else {
  console.log("No outbound route yet. Use experiment:next to choose an assessment, practice-plan, or product-waitlist experiment.");
}
