const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const inputPath = process.argv[2] || "";
const outputPath = process.argv[3] || path.join(root, "data", "real-loop-events.jsonl");

const testPaths = new Set([
  "/deploy-verify",
  "/final-verification",
  "/verify"
]);

function readInput() {
  if (inputPath) return fs.readFileSync(inputPath, "utf8");
  return fs.readFileSync(0, "utf8");
}

function parseJson(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function extractEventFromMessage(message) {
  if (!message || !message.includes("danceposturecheck.loop_event")) return null;
  const jsonStart = message.indexOf("{");
  if (jsonStart === -1) return null;
  const parsed = parseJson(message.slice(jsonStart));
  return parsed?.type === "danceposturecheck.loop_event" ? parsed.record : null;
}

function normalizeRecord(record) {
  if (!record?.event) return null;
  return {
    event: String(record.event),
    path: String(record.path || ""),
    at: record.at || "",
    payload: record.payload || {}
  };
}

function isTestEvent(event) {
  if (!event) return true;
  if (testPaths.has(event.path)) return true;
  if (event.payload?.title === "Deploy verify") return true;
  if (String(event.payload?.source || "").includes("deploy-verify")) return true;
  return false;
}

function extractEvents(text) {
  const events = [];
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const parsed = parseJson(trimmed);
    if (!parsed) continue;

    const candidates = [];
    if (parsed.type === "danceposturecheck.loop_event") candidates.push(parsed.record);
    if (parsed.message) candidates.push(extractEventFromMessage(parsed.message));
    for (const log of parsed.logs || []) {
      candidates.push(extractEventFromMessage(log.message || ""));
    }

    for (const candidate of candidates) {
      const event = normalizeRecord(candidate);
      if (event && !isTestEvent(event)) events.push(event);
    }
  }
  return events;
}

const events = extractEvents(readInput());

console.log("DancePostureCheck Vercel event export");
console.log(`Real loop events: ${events.length}`);

if (events.length === 0) {
  console.log("No real user events found; refusing to create a real-loop-events file from empty or verification-only logs.");
  process.exitCode = 1;
} else {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${events.map((event) => JSON.stringify(event)).join("\n")}\n`);
  console.log(`Output: ${path.relative(root, outputPath)}`);
}
