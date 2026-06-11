const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const eventsPath = process.argv[2] || path.join(root, "data", "sample-loop-events.jsonl");
const reconciliationPath = process.argv[3] || path.join(root, "data", "sample-weekly-reconciliation.csv");
const shouldAppend = process.argv.includes("--append");
const logPath = path.join(root, "data", "experiment-log.csv");

function readIfExists(filePath) {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
}

function parseJsonMaybe(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function normalizeEvent(raw) {
  const record = raw && (raw.record || raw);
  if (!record || !record.event) return null;
  return {
    event: String(record.event),
    path: String(record.path || ""),
    payload: record.payload || {}
  };
}

function parseEvents(text) {
  const events = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const direct = parseJsonMaybe(line);
    if (direct) {
      const event = direct.type === "danceposturecheck.loop_event" ? normalizeEvent(direct.record) : normalizeEvent(direct);
      if (event) events.push(event);
      continue;
    }
    const markerIndex = line.indexOf("danceposturecheck.loop_event");
    const jsonStart = markerIndex === -1 ? -1 : line.indexOf("{", markerIndex);
    if (jsonStart !== -1) {
      const embedded = parseJsonMaybe(line.slice(jsonStart));
      const event = embedded && (embedded.record ? normalizeEvent(embedded.record) : normalizeEvent(embedded));
      if (event) events.push(event);
    }
  }
  return events;
}

function parseCsv(text) {
  const rows = [];
  if (!text.trim()) return rows;
  const [headerLine, ...lines] = text.trim().split(/\r?\n/);
  const headers = headerLine.split(",").map((item) => item.trim());
  for (const line of lines) {
    if (!line.trim()) continue;
    const cells = line.split(",").map((item) => item.trim());
    const row = {};
    headers.forEach((header, index) => {
      row[header] = cells[index] || "";
    });
    rows.push(row);
  }
  return rows;
}

function countBy(events, eventName, keyFn) {
  const counts = new Map();
  for (const event of events) {
    if (event.event !== eventName) continue;
    const key = keyFn(event);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

function csvEscape(value) {
  const text = String(value == null ? "" : value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function nextExperimentId(rows) {
  let max = 0;
  for (const row of rows) {
    const match = /^exp-(\d+)$/.exec(row.experiment_id || "");
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `exp-${String(max + 1).padStart(3, "0")}`;
}

function weekStart(date = new Date()) {
  const copy = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = copy.getUTCDay() || 7;
  copy.setUTCDate(copy.getUTCDate() - day + 1);
  return copy.toISOString().slice(0, 10);
}

function suggest(events, reconciliationRows, existingRows) {
  const waitlistCount = events.filter((event) => event.event === "product_waitlist_signup").length;
  const interestCount = events.filter((event) => event.event === "product_interest_click").length;
  if (interestCount > 0 && waitlistCount > 0) {
    const existing = existingRows.find((row) =>
      ["planned", "active"].includes(row.status) &&
      row.page_or_source === "/practice-plans/" &&
      row.cta_placement === "product-waitlist-block" &&
      row.success_metric === "product_waitlist_signup"
    );
    if (existing) return existing;
    return {
      week_start: weekStart(),
      experiment_id: nextExperimentId(existingRows),
      hypothesis: "Adding reset kit CTA context to practice-plan pages will increase product waitlist signups.",
      page_or_source: "/practice-plans/",
      cta_placement: "product-waitlist-block",
      offer_id: "direct-product",
      change_made: "Test clearer no-payment reset kit positioning near free drills.",
      success_metric: "product_waitlist_signup",
      status: "planned",
      result: "",
      next_decision: "Review after 25 product interest clicks or 7 days."
    };
  }

  const outboundByRoute = countBy(events, "affiliate_outbound", (event) => {
    const payload = event.payload || {};
    return [payload.offer || "none", payload.source || event.path || "unknown", payload.placement || "none"].join("|");
  });
  const bestRoute = Array.from(outboundByRoute.entries()).sort((a, b) => b[1] - a[1])[0];
  if (bestRoute) {
    const [offerId, source, placement] = bestRoute[0].split("|");
    const existing = existingRows.find((row) =>
      row.status === "planned" &&
      row.page_or_source === source &&
      row.cta_placement === placement &&
      row.offer_id === offerId &&
      row.success_metric === "affiliate_outbound"
    );
    if (existing) return existing;
    return {
      week_start: weekStart(),
      experiment_id: nextExperimentId(existingRows),
      hypothesis: "Making the strongest outbound route more prominent will increase qualified affiliate outbound clicks.",
      page_or_source: source,
      cta_placement: placement,
      offer_id: offerId,
      change_made: "Move or clarify the current winning CTA without changing offer fit.",
      success_metric: "affiliate_outbound",
      status: "planned",
      result: "",
      next_decision: "Review after 25 outbound clicks or one weekly report."
    };
  }

  return {
    week_start: weekStart(),
    experiment_id: nextExperimentId(existingRows),
    hypothesis: "Routing more visitors from educational pages to the assessment will create more downstream recommendations.",
    page_or_source: "/articles/",
    cta_placement: "related-next-steps",
    offer_id: "none",
    change_made: "Add or clarify assessment links on pages with page views but no downstream events.",
    success_metric: "assessment_result",
    status: "planned",
    result: "",
    next_decision: "Review after 100 article page views."
  };
}

const eventText = readIfExists(eventsPath);
if (!eventText) {
  console.error(`Missing event input: ${eventsPath}`);
  process.exit(1);
}

const events = parseEvents(eventText);
const existingRows = parseCsv(readIfExists(logPath));
const reconciliationRows = parseCsv(readIfExists(reconciliationPath));
const suggestion = suggest(events, reconciliationRows, existingRows);
const headers = [
  "week_start",
  "experiment_id",
  "hypothesis",
  "page_or_source",
  "cta_placement",
  "offer_id",
  "change_made",
  "success_metric",
  "status",
  "result",
  "next_decision"
];

console.log("Next commercial experiment");
for (const header of headers) console.log(`${header}: ${suggestion[header]}`);

if (shouldAppend) {
  const alreadyExists = existingRows.some((row) => row.experiment_id === suggestion.experiment_id);
  if (alreadyExists) {
    console.log(`\n${suggestion.experiment_id} is already in ${path.relative(root, logPath)}; no duplicate appended.`);
    process.exit(0);
  }
  const existingText = readIfExists(logPath);
  const prefix = existingText.trim() ? "" : `${headers.join(",")}\n`;
  const row = headers.map((header) => csvEscape(suggestion[header])).join(",");
  fs.appendFileSync(logPath, `${prefix}${row}\n`);
  console.log(`\nAppended ${suggestion.experiment_id} to ${path.relative(root, logPath)}`);
}
