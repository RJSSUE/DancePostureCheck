const fs = require("fs");
const path = require("path");
const { offers } = require("./site-data");

const envFile = process.argv[2] || "";
const failures = [];
const warnings = [];

function parseEnvFile(filePath) {
  const values = {};
  if (!filePath) return values;
  if (!fs.existsSync(filePath)) {
    failures.push(`Env file not found: ${filePath}`);
    return values;
  }

  const text = fs.readFileSync(filePath, "utf8");
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const equals = line.indexOf("=");
    if (equals === -1) continue;
    const key = line.slice(0, equals).trim();
    let value = line.slice(equals + 1).trim();
    value = value.replace(/^['"]|['"]$/g, "");
    values[key] = value;
  }
  return values;
}

function isPlaceholderHost(hostname) {
  return (
    hostname === "example.com" ||
    hostname.endsWith(".example.com") ||
    hostname === "example" ||
    hostname.endsWith(".invalid") ||
    hostname.includes("placeholder") ||
    hostname.includes("replace")
  );
}

function inspectUrl(label, value, options = {}) {
  if (!value) {
    failures.push(`${label}: missing value`);
    return null;
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    failures.push(`${label}: not a valid URL`);
    return null;
  }
  if (parsed.protocol !== "https:") failures.push(`${label}: must use https`);
  if (isPlaceholderHost(parsed.hostname) || /replace|placeholder|approved-affiliate-link/i.test(value)) {
    failures.push(`${label}: still looks like a placeholder (${value})`);
  }
  if (options.requireNoDancePosture && parsed.hostname.includes("dance-posture-check")) {
    failures.push(`${label}: offer URL points back to this site instead of an affiliate destination`);
  }
  return parsed;
}

const envValues = parseEnvFile(envFile);
const source = envFile ? `env file ${envFile}` : "current process environment";
const values = { ...process.env, ...envValues };

inspectUrl("DPC_SITE_ORIGIN", values.DPC_SITE_ORIGIN, {});

for (const offer of offers) {
  const parsed = inspectUrl(offer.envName, values[offer.envName], { requireNoDancePosture: true });
  if (!parsed) continue;
  if (!parsed.search && !/(impact|partner|affiliate|track|irclickid|utm_|u1=|subid|sid=)/i.test(parsed.href)) {
    warnings.push(`${offer.envName}: no obvious query/tracking marker; confirm the partner URL preserves attribution`);
  }
}

console.log("DancePostureCheck affiliate link check");
console.log(`Source: ${source}`);
console.log(`Offers checked: ${offers.length}`);

if (warnings.length) {
  console.log("\nWarnings:");
  for (const warning of warnings) console.log(`- ${warning}`);
}

if (failures.length) {
  console.error("\nFailures:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("\nStatus: affiliate link configuration looks ready for a production build.");
