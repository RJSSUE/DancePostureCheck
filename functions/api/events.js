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

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

export async function onRequestPost(context) {
  let event;
  try {
    event = await context.request.json();
  } catch {
    return json({ ok: false, error: "Invalid JSON" }, 400);
  }

  if (!event.event || !allowedEvents.has(event.event)) {
    return json({ ok: false, error: "Unsupported event" }, 422);
  }

  const record = {
    event: event.event,
    path: String(event.path || ""),
    at: event.at || new Date().toISOString(),
    payload: event.payload || {},
    colo: context.request.cf?.colo || null,
    country: context.request.cf?.country || null
  };

  console.log(JSON.stringify({ type: "danceposturecheck.loop_event", record }));
  return json({ ok: true });
}

export function onRequest(context) {
  if (context.request.method === "POST") return onRequestPost(context);
  return json({ ok: false, error: "Method not allowed" }, 405);
}
