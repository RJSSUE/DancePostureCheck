const http = require("http");
const fs = require("fs");
const path = require("path");

const dist = path.resolve(__dirname, "..", "dist");
const port = Number(process.env.PORT || 4173);

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

const allowedEvents = new Set([
  "page_view",
  "affiliate_click",
  "affiliate_outbound",
  "assessment_result",
  "newsletter_signup",
  "practice_plan_click",
  "contact_submit",
  "product_interest_click",
  "product_sample_download",
  "product_waitlist_signup"
]);

function json(res, body, status = 200) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(JSON.stringify(body));
}

function resolveFile(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const requested = path.join(dist, cleanPath);
  if (!requested.startsWith(dist)) return null;
  if (fs.existsSync(requested) && fs.statSync(requested).isFile()) return requested;
  const indexPath = path.join(requested, "index.html");
  if (fs.existsSync(indexPath)) return indexPath;
  return null;
}

const server = http.createServer((req, res) => {
  if (req.url === "/api/events" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      let event;
      try {
        event = JSON.parse(body || "{}");
      } catch {
        json(res, { ok: false, error: "Invalid JSON" }, 400);
        return;
      }

      if (!event.event || !allowedEvents.has(event.event)) {
        json(res, { ok: false, error: "Unsupported event" }, 422);
        return;
      }

      const record = {
        event: event.event,
        path: String(event.path || ""),
        at: event.at || new Date().toISOString(),
        payload: event.payload || {},
        host: req.headers.host || null,
        userAgent: req.headers["user-agent"] || null,
        forwardedFor: req.headers["x-forwarded-for"] || null
      };

      console.log(JSON.stringify({ type: "danceposturecheck.loop_event", record }));
      json(res, { ok: true });
    });
    return;
  }

  const file = resolveFile(req.url || "/");
  if (!file) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  res.writeHead(200, {
    "content-type": contentTypes[path.extname(file)] || "application/octet-stream"
  });
  fs.createReadStream(file).pipe(res);
});

server.listen(port, () => {
  console.log(`DancePostureCheck dev server: http://localhost:${port}`);
});
