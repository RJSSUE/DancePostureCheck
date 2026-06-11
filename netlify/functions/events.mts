import type { Config, Context } from "@netlify/functions";

type LoopEvent = {
  event?: string;
  path?: string;
  at?: string;
  payload?: Record<string, unknown>;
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

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

export default async (req: Request, context: Context) => {
  if (req.method !== "POST") {
    return json({ ok: false, error: "Method not allowed" }, 405);
  }

  let event: LoopEvent;
  try {
    event = await req.json();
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
    requestId: context.requestId,
    country: context.geo?.country?.code || null,
    deploy: context.deploy?.id || null
  };

  console.log(JSON.stringify({ type: "danceposturecheck.loop_event", record }));

  return json({ ok: true });
};

export const config: Config = {
  path: "/api/events",
  method: ["POST"]
};
