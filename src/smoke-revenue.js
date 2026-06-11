const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const envFile = process.argv[2];

if (!envFile) {
  console.error("Usage: npm run smoke:revenue -- path/to/.env.production");
  process.exit(1);
}

if (!fs.existsSync(envFile)) {
  console.error(`Env file not found: ${envFile}`);
  process.exit(1);
}

function parseEnvFile(filePath) {
  const values = {};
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

function run(label, command, args, env) {
  console.log(`\n${label}`);
  const result = spawnSync(command, args, {
    cwd: path.resolve(__dirname, ".."),
    env,
    stdio: "inherit"
  });
  if (result.status !== 0) process.exit(result.status || 1);
}

const mergedEnv = { ...process.env, ...parseEnvFile(envFile) };

run("Checking affiliate link configuration", "node", ["src/check-links.js", envFile], mergedEnv);
run("Building production candidate", "node", ["src/build.js"], mergedEnv);
run("Validating production candidate", "node", ["src/validate.js"], mergedEnv);
run("Checking revenue readiness", "node", ["src/readiness.js"], mergedEnv);

console.log("\nRevenue smoke passed. This build has non-placeholder affiliate URLs and passed site validation.");
