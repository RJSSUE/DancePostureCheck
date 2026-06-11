const fs = require("fs");
const path = require("path");
const { site, offers } = require("./site-data");

const root = path.resolve(__dirname, "..");
const trackerPath = path.join(root, "data", "partner-application-tracker.csv");

function parseCsv(input) {
  const rows = [];
  let row = [];
  let value = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    const next = input[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      value += '"';
      i += 1;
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
      if (char === "\r" && next === "\n") i += 1;
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      value = "";
      continue;
    }

    value += char;
  }

  if (value || row.length) {
    row.push(value);
    if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  }

  if (!rows.length) return [];
  const headers = rows[0].map((header) => header.trim());
  return rows.slice(1).map((cells) =>
    Object.fromEntries(headers.map((header, index) => [header, (cells[index] || "").trim()]))
  );
}

function isPlaceholderUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname === "example.com" || parsed.hostname.endsWith(".example.com");
  } catch {
    return true;
  }
}

function splitEnvList(value) {
  return value
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean);
}

function trackerRowsForEnv(rows, envName) {
  return rows.filter((row) => splitEnvList(row.approved_link_env || "").includes(envName));
}

function formatRow(row) {
  return [
    `partner=${row.partner || "unknown"}`,
    `status=${row.status || "unknown"}`,
    `network=${row.network || "unknown"}`
  ].join(", ");
}

const trackerRows = fs.existsSync(trackerPath)
  ? parseCsv(fs.readFileSync(trackerPath, "utf8"))
  : [];

const blockers = [];
const warnings = [];

if (!trackerRows.length) {
  blockers.push({
    title: "Partner tracker is missing or empty",
    detail: "Create data/partner-application-tracker.csv before trying to unblock affiliate revenue.",
    nextAction: "Add one row per partner with status, owner_input_required, next_action, and approved_link_env."
  });
}

if (site.origin.includes("netlify.app")) {
  warnings.push({
    title: "Production domain is still the default Netlify subdomain",
    detail: `Current DPC_SITE_ORIGIN resolves to ${site.origin}.`,
    nextAction: "Use a custom production domain before serious partner outreach if available."
  });
}

for (const offer of offers) {
  if (!isPlaceholderUrl(offer.url)) continue;

  const matches = trackerRowsForEnv(trackerRows, offer.envName);
  if (!matches.length) {
    blockers.push({
      title: `${offer.id} has no tracker owner`,
      detail: `${offer.envName} is still a placeholder, but no partner tracker row maps to this env var.`,
      nextAction: "Add approved_link_env mapping to data/partner-application-tracker.csv."
    });
    continue;
  }

  for (const row of matches) {
    blockers.push({
      title: `${offer.id} needs an approved affiliate URL`,
      detail: `${offer.name} uses ${offer.envName}, but the current URL is still ${offer.url}.`,
      tracker: formatRow(row),
      ownerInput: row.owner_input_required || "none recorded",
      nextAction: row.next_action || "record next action in partner tracker",
      programUrl: row.program_url || "not recorded"
    });
  }
}

console.log("DancePostureCheck blocker report");
console.log(`Site origin: ${site.origin}`);
console.log(`Offers checked: ${offers.length}`);
console.log(`Tracker rows: ${trackerRows.length}`);

if (warnings.length) {
  console.log("\nWarnings:");
  for (const warning of warnings) {
    console.log(`- ${warning.title}`);
    console.log(`  Detail: ${warning.detail}`);
    console.log(`  Next action: ${warning.nextAction}`);
  }
}

if (blockers.length) {
  console.log("\nRevenue blockers mapped to owner action:");
  for (const blocker of blockers) {
    console.log(`- ${blocker.title}`);
    console.log(`  Detail: ${blocker.detail}`);
    if (blocker.tracker) console.log(`  Tracker: ${blocker.tracker}`);
    if (blocker.ownerInput) console.log(`  Owner input required: ${blocker.ownerInput}`);
    console.log(`  Next action: ${blocker.nextAction}`);
    if (blocker.programUrl) console.log(`  Program URL: ${blocker.programUrl}`);
  }
  console.log("\nStatus: BLOCKED on external approval or owner-supplied account details.");
  process.exit(1);
}

console.log("\nStatus: no mapped revenue blockers remain. Run npm run readiness next.");
