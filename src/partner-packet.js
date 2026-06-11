const fs = require("fs");
const path = require("path");
const { site, offers } = require("./site-data");

const root = path.resolve(__dirname, "..");
const trackerPath = path.join(root, "data", "partner-application-tracker.csv");
const outputPath = path.join(root, "docs", "partner-application-packet.md");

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

function splitEnvList(value) {
  return value
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean);
}

function tableCell(value) {
  return String(value || "")
    .replace(/\|/g, "\\|")
    .replace(/\s+/g, " ")
    .trim() || "not recorded";
}

function offersForRow(row) {
  const envs = splitEnvList(row.approved_link_env || "");
  return offers.filter((offer) => envs.includes(offer.envName));
}

function partnerInstructions(row) {
  if (row.network === "Impact") {
    return [
      "Open the partner program URL and apply through Impact.",
      "Paste the Impact profile draft below after replacing owner-owned fields.",
      "Do not invent traffic, payout, tax, publisher ID, or legal entity details.",
      "After approval, create deep links for the mapped offer routes and store them in the listed environment variables."
    ];
  }

  if (row.network === "direct_outreach") {
    return [
      "Use the outreach email below to ask whether an affiliate, creator, or referral program exists.",
      "Do not claim affiliate approval or use partner assets before written permission.",
      "If a program exists, request allowed tracking parameters, deep-link rules, brand guidelines, and payout terms.",
      "Record the decision date and approved URL environment variables in the tracker."
    ];
  }

  return [
    "Verify the official partner route before sending any application.",
    "Record the source, owner-required fields, and approved link environment variable before launch.",
    "Do not publish claims, links, or logos until the program terms are confirmed."
  ];
}

function impactProfile(row) {
  const mappedOffers = offersForRow(row)
    .map((offer) => `${offer.name} (${offer.category})`)
    .join(", ") || "relevant dance and movement courses";

  return `DancePostureCheck is an educational content site for adult recreational dance learners. It helps readers identify common posture, balance, mobility, and rhythm issues through self-check guides, short practice plans, and transparent course recommendations.

The site is built for organic search, opt-in email, and editorial comparison pages. Planned recommendations for ${row.partner} would focus on ${mappedOffers}. We use clear affiliate disclosure, track outbound clicks by source and placement, and avoid medical claims, forced clicks, cookie stuffing, unsolicited messaging, trademark bidding, misleading discount language, and unapproved brand assets.

Promotion methods: educational articles, course roundups, comparison pages, opt-in newsletter recommendations, and search/discovery resource pages that route readers back to DancePostureCheck editorial pages.

Audience: adult recreational dancers, beginner-to-intermediate dance students, instructors, and movement-focused learners interested in posture, alignment, balance, mobility, rhythm, and at-home dance practice.

Owner-owned details still required: ${row.owner_input_required || "publisher identity, payout/tax ownership, contact details, and site URL confirmation"}.`;
}

function directOutreach(row) {
  const mappedOffers = offersForRow(row)
    .map((offer) => offer.name)
    .join(", ") || "dance learning recommendations";

  return `Subject: Partnership inquiry from DancePostureCheck

Hi ${row.partner} team,

I'm building DancePostureCheck, an educational site for adult dance learners who want practical posture, alignment, rhythm, and at-home practice guidance. The site recommends learning paths based on self-checks and short practice plans, with clear affiliate disclosure and no medical claims.

${row.partner} appears relevant for our readers, especially for ${mappedOffers}. I would like to ask whether ${row.partner} offers an affiliate, creator, or referral partnership program for editorial publishers.

If so, I can share the site URL, target audience, example recommendation pages, traffic plan, and compliance approach. We would only use approved links/assets and would not imply endorsement without written approval.

Thank you,

[Account owner name]
[Approved sender email]`;
}

function approvalAction(row) {
  if (row.network === "Impact") return `Approve account-owner application through Impact for ${row.partner}.`;
  if (row.network === "direct_outreach") return `Approve sending partnership inquiry to ${row.partner}.`;
  return `Approve partner-route research before any application is submitted.`;
}

function approvalRows(rows) {
  return rows
    .map((row) => {
      const envs = splitEnvList(row.approved_link_env || "").join(", ") || "none mapped yet";
      const mappedOffers = offersForRow(row).map((offer) => offer.id).join(", ") || "none mapped yet";
      return `| ${tableCell(row.partner)} | ${tableCell(row.status)} | ${tableCell(approvalAction(row))} | ${tableCell(row.owner_input_required)} | ${tableCell(mappedOffers)} | ${tableCell(envs)} |`;
    })
    .join("\n");
}

function rowSection(row) {
  const mappedOffers = offersForRow(row);
  const instructions = partnerInstructions(row).map((item) => `- ${item}`).join("\n");
  const envList = splitEnvList(row.approved_link_env || "")
    .map((env) => `- \`${env}\``)
    .join("\n") || "- No mapped environment variable yet.";
  const offerList = mappedOffers
    .map((offer) => `- ${offer.name}: ${offer.intent}`)
    .join("\n") || "- No offer mapping yet.";
  const draft = row.network === "direct_outreach" ? directOutreach(row) : impactProfile(row);

  return `## ${row.partner}

Status: ${row.status || "unknown"}

Program URL: ${row.program_url || "not recorded"}

Network or route: ${row.network || "unknown"}

Owner input required: ${row.owner_input_required || "not recorded"}

Next action: ${row.next_action || "not recorded"}

Mapped environment variables:

${envList}

Mapped DancePostureCheck offers:

${offerList}

Submission steps:

${instructions}

Draft copy:

\`\`\`text
${draft}
\`\`\`

Post-approval checklist:

- Add the approved link to the matching Netlify environment variable.
- Run \`npm run check:links -- .env.production\`.
- Run \`npm run smoke:revenue -- .env.production\`.
- Rebuild and verify \`/go/{offer}\` routes before sending traffic.
- Update \`data/partner-application-tracker.csv\` with submitted and decision dates.
`;
}

if (!fs.existsSync(trackerPath)) {
  console.error("Missing data/partner-application-tracker.csv");
  process.exit(1);
}

const trackerRows = parseCsv(fs.readFileSync(trackerPath, "utf8"));
const activeRows = trackerRows.filter((row) => row.partner && row.status !== "approved");

const packet = `# Partner Application Packet

Generated by \`npm run partner:packet\`.

Site: ${site.name}

Current origin: ${site.origin}

Purpose: unblock the affiliate revenue loop by turning partner tracker rows into reviewable application and outreach drafts.

Important boundary: this packet is not permission to submit. The account owner must review all legal identity, payout, tax, contact, traffic, and program-term fields before any external submission.

## Owner-Owned Details To Complete

- Legal name or business entity name.
- Website URL and approved non-social discovery, referral, or partner resource URLs.
- Business address, country, state, and tax residency.
- Tax form and payout details.
- Contact name, role, phone, and approved sender email.
- Real traffic, email list, follower, conversion, or revenue metrics if requested.
- Authority to accept affiliate network terms.

## CEO Approval Queue

Use this table as the short approval packet. Approving a row means the account owner is ready to provide the listed owner-owned details and permits the next action for that partner. It does not authorize paid tools, ad spend, invented metrics, payout/tax substitutions, or unapproved partner claims.

| Partner | Status | Approval requested | Owner input required | Mapped offers | Approved-link env vars |
| --- | --- | --- | --- | --- | --- |
${approvalRows(activeRows)}

${activeRows.map(rowSection).join("\n")}
`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, packet);

console.log(`Partner application packet written to ${path.relative(root, outputPath)}`);
console.log(`Partners included: ${activeRows.map((row) => row.partner).join(", ")}`);
