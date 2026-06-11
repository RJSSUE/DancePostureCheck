const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const inputPath = path.resolve(root, process.argv[2] || "data/sample-form-submissions.csv");
const outputPath = path.resolve(root, process.argv[3] || "docs/lead-follow-up-queue.md");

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
    Object.fromEntries(headers.map((header, index) => [header, (cells[index] || "").trim()]))
  );
}

function parseInput(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`Missing lead export: ${path.relative(root, filePath)}`);
    process.exit(1);
  }
  const text = fs.readFileSync(filePath, "utf8");
  if (!text.trim()) return [];
  if (filePath.endsWith(".json")) {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : parsed.submissions || parsed.forms || [];
  }
  return parseCsv(text);
}

function clean(value, fallback = "") {
  return String(value == null ? fallback : value).trim();
}

function field(row, names, fallback = "") {
  for (const name of names) {
    if (row[name] != null && String(row[name]).trim()) return clean(row[name]);
  }
  return fallback;
}

function redactEmail(email) {
  const cleaned = clean(email).toLowerCase();
  if (!cleaned) return "no-email";
  const domain = cleaned.includes("@") ? cleaned.split("@").pop() : "unknown";
  const hash = crypto.createHash("sha256").update(cleaned).digest("hex").slice(0, 10);
  return `${hash}@${domain}`;
}

function formName(row) {
  return field(row, ["form-name", "form_name", "form", "name"], "unknown");
}

function routeForFocus(focus) {
  const value = clean(focus).toLowerCase();
  if (value.includes("balance")) return "/articles/dance-balance-drills-for-adults/";
  if (value.includes("rhythm") || value.includes("coordination")) return "/articles/find-rhythm-when-learning-dance-online/";
  if (value.includes("mobility") || value.includes("stiff")) return "/articles/dance-flexibility-vs-mobility/";
  if (value.includes("ballet") || value.includes("alignment") || value.includes("posture")) return "/articles/ballet-posture-for-adult-beginners/";
  return "/assessment/";
}

function decide(row) {
  const form = formName(row);
  const source = field(row, ["source", "data-source", "utm_source"], "unknown");
  const offer = field(row, ["offer", "offer_id"], "");
  const platform = field(row, ["platform"], "");
  const intent = field(row, ["intent"], "");
  const topic = field(row, ["topic"], "");
  const blocker = field(row, ["blocker", "main_blocker", "focus"], "");
  const priceComfort = field(row, ["price-comfort", "price_comfort"], "");

  if (form === "newsletter") {
    const pausedOffer = offer || (source.startsWith("paused-offer-") ? source.replace("paused-offer-", "") : "");
    return {
      segment: pausedOffer ? `paused offer intent: ${pausedOffer}${platform ? ` (${platform})` : ""}` : `newsletter: ${source}`,
      nextAction: "Send Email 1 from docs/newsletter-revenue-sequence.md within 24 hours.",
      revenuePath: pausedOffer
        ? `After approved links exist, route this segment toward /go/${pausedOffer}/ through editorial context.${intent ? ` Reader intent: ${intent}` : ""}`
        : "Nurture toward /assessment/, /practice-plans/, then /courses/ after approved links exist.",
      ownerGate: "Do not send revenue CTA until approved affiliate links are configured."
    };
  }

  if (form === "product-waitlist") {
    return {
      segment: `reset kit waitlist: ${blocker || "unknown blocker"}`,
      nextAction: "Send no-payment waitlist acknowledgement and ask one clarifying practice blocker question.",
      revenuePath: `Route to ${routeForFocus(blocker)} now; consider paid reset kit only after demand threshold and owner approval.`,
      ownerGate: `No checkout, pre-order, or price promise without owner approval. Price comfort: ${priceComfort || "not provided"}.`
    };
  }

  if (form === "contact") {
    if (topic === "affiliate-partnership") {
      return {
        segment: "partner inquiry",
        nextAction: "Reply with /publisher-kit/ and ask for program terms, approved linking rules, and reporting fields.",
        revenuePath: "Potential direct partner; add to data/partner-application-tracker.csv only after verifying terms.",
        ownerGate: "No commercial commitment, contract, payout detail, or exclusivity without owner approval."
      };
    }
    if (topic === "correction") {
      return {
        segment: "trust/correction",
        nextAction: "Verify the correction, update content if accurate, and thank the reader.",
        revenuePath: "Trust repair; no selling in the first reply.",
        ownerGate: "Escalate legal, medical, or rights claims before changing policy-level copy."
      };
    }
    return {
      segment: `contact: ${topic || "general"}`,
      nextAction: "Reply only if a clear response is needed; keep the message educational and non-medical.",
      revenuePath: "If course intent is explicit, point to /assessment/ or /courses/ rather than a direct affiliate URL.",
      ownerGate: "No partner commitment or paid recommendation promise without approval."
    };
  }

  return {
    segment: `unmapped form: ${form}`,
    nextAction: "Inspect the raw Netlify submission, classify the form, and update src/lead-followup.js if this is a real recurring lead type.",
    revenuePath: "Unknown until classified.",
    ownerGate: "Do not send automated commercial follow-up."
  };
}

function tableCell(value) {
  return clean(value, "-").replace(/\|/g, "\\|") || "-";
}

const rows = parseInput(inputPath);
const queue = rows.map((row, index) => {
  const decision = decide(row);
  return {
    id: field(row, ["id", "submission_id"], `lead-${String(index + 1).padStart(3, "0")}`),
    submittedAt: field(row, ["created_at", "submitted_at", "date"], "unknown"),
    form: formName(row),
    redactedEmail: redactEmail(field(row, ["email", "Email"], "")),
    source: field(row, ["source", "data-source", "utm_source"], "unknown"),
    ...decision
  };
});

const counts = queue.reduce((acc, item) => {
  acc[item.form] = (acc[item.form] || 0) + 1;
  return acc;
}, {});

const body = `# Lead Follow-Up Queue

Generated by \`npm run leads:queue\`.

Input: \`${path.relative(root, inputPath)}\`

Privacy rule: email addresses are redacted with a stable hash. Use the original Netlify Forms export only when sending a manual opt-in reply.

## Summary

| Form | Leads |
| --- | ---: |
${Object.entries(counts).map(([form, count]) => `| ${tableCell(form)} | ${count} |`).join("\n") || "| - | 0 |"}

## Queue

| Lead | Submitted | Form | Redacted email | Source | Segment | Next action | Revenue path | Owner gate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
${queue.map((item) => `| ${tableCell(item.id)} | ${tableCell(item.submittedAt)} | ${tableCell(item.form)} | ${tableCell(item.redactedEmail)} | ${tableCell(item.source)} | ${tableCell(item.segment)} | ${tableCell(item.nextAction)} | ${tableCell(item.revenuePath)} | ${tableCell(item.ownerGate)} |`).join("\n") || "| - | - | - | - | - | - | No leads in input. | Continue no-cost distribution. | Do not buy tooling yet. |"}

## Manual Follow-Up Rules

1. Send only to opted-in leads or direct contact submissions.
2. Use \`docs/newsletter-revenue-sequence.md\` for newsletter leads.
3. Use no-payment language for product-waitlist leads until the owner approves checkout or pre-orders.
4. Use editorial pages first; do not send direct affiliate links while approved \`DPC_OFFER_*\` URLs are missing.
5. Record any partner opportunity in \`data/partner-application-tracker.csv\` before treating it as a revenue channel.
`;

fs.writeFileSync(outputPath, body);

console.log("DancePostureCheck lead follow-up queue");
console.log(`Input leads: ${rows.length}`);
console.log(`Output: ${path.relative(root, outputPath)}`);
for (const [form, count] of Object.entries(counts)) console.log(`${form}: ${count}`);
