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
      console.log(`local loop event ${body}`);
      res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, local: true }));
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
