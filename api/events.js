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

function sendJson(res, body, status = 200) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify(body));
}

module.exports = function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, { ok: false, error: "Method not allowed" }, 405);
  }

  let event;
  try {
    event = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  } catch {
    return sendJson(res, { ok: false, error: "Invalid JSON" }, 400);
  }
  if (!event.event || !allowedEvents.has(event.event)) {
    return sendJson(res, { ok: false, error: "Unsupported event" }, 422);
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
  return sendJson(res, { ok: true });
};
