// Sighting submissions (HTTP side). Hardened version.
// Optional secret: TURNSTILE_SECRET (if set, "turnstile_token" is required).
// Optional binding: RATE_LIMITER (Workers Rate Limiting).

const ALLOWED_ORIGINS = ["https://jimothytracker.org", "https://www.jimothytracker.org"];
const MAX_BODY_BYTES = 4096;
const MAX_NOTE = 500;
const MAX_AGE_MS = 7 * 24 * 3600 * 1000;      // reject timestamps older than 7 days
const MAX_FUTURE_MS = 10 * 60 * 1000;         // allow 10 min of clock drift
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;

function cors(request) {
  const origin = request.headers.get("Origin");
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  };
}
function json(request, obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...cors(request) }
  });
}

// Returns { ok:true, clean } where clean is a NEW object holding only the four stored fields.
export function validateSighting(body, now = Date.now()) {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return { ok: false, error: "Body must be a JSON object" };
  const allowed = ["lat", "lng", "timestamp", "note", "turnstile_token"];
  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) return { ok: false, error: `Unknown key '${key}'` };
  }
  if (typeof body.lat !== "number" || !Number.isFinite(body.lat) || body.lat < -90 || body.lat > 90) return { ok: false, error: "lat must be a number from -90 to 90" };
  if (typeof body.lng !== "number" || !Number.isFinite(body.lng) || body.lng < -180 || body.lng > 180) return { ok: false, error: "lng must be a number from -180 to 180" };
  if (typeof body.timestamp !== "string" || !ISO_RE.test(body.timestamp)) return { ok: false, error: "timestamp must be an ISO date string" };
  const t = Date.parse(body.timestamp);
  if (Number.isNaN(t)) return { ok: false, error: "timestamp must be a valid date" };
  if (t > now + MAX_FUTURE_MS) return { ok: false, error: "timestamp is in the future" };
  if (t < now - MAX_AGE_MS) return { ok: false, error: "timestamp is too old" };
  if (typeof body.note !== "string") return { ok: false, error: "note must be a string" };
  if (body.turnstile_token !== undefined && typeof body.turnstile_token !== "string") return { ok: false, error: "bad token" };

  // Notes are one line of plain text: remove control characters/line breaks, collapse spaces.
  const note = body.note.replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim();
  if (note.length > MAX_NOTE) return { ok: false, error: `note must be at most ${MAX_NOTE} characters` };

  return {
    ok: true,
    clean: {
      // Privacy: 4 decimals is about 11 m, enough for a street or park but not a doorstep.
      lat: Math.round(body.lat * 1e4) / 1e4,
      lng: Math.round(body.lng * 1e4) / 1e4,
      timestamp: new Date(t).toISOString(),
      note
    }
  };
}

async function turnstileOk(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token) return false;
  try {
    const fd = new FormData();
    fd.append("secret", env.TURNSTILE_SECRET);
    fd.append("response", token);
    if (ip) fd.append("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: fd });
    return !!(await r.json()).success;
  } catch (_) { return false; }
}

export default {
  async fetch(request, env) {
    if (request.method === "GET") return json(request, { status: "403", description: "Not Allowed" });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(request) });
    if (request.method !== "POST") return json(request, { error: "Only POST allowed" }, 405);

    const origin = request.headers.get("Origin");
    if (!ALLOWED_ORIGINS.includes(origin)) return json(request, { error: "Forbidden" }, 403);

    const ip = request.headers.get("CF-Connecting-IP") || "";
    if (env.RATE_LIMITER) {
      const { success } = await env.RATE_LIMITER.limit({ key: ip || "unknown" });
      if (!success) return json(request, { error: "Too many requests" }, 429);
    }

    if (Number(request.headers.get("Content-Length") || 0) > MAX_BODY_BYTES) return json(request, { error: "Too large" }, 413);

    let text;
    try { text = await request.text(); } catch (_) { return json(request, { error: "Invalid body" }, 400); }
    if (text.length > MAX_BODY_BYTES) return json(request, { error: "Too large" }, 413);
    let body;
    try { body = JSON.parse(text); } catch (_) { return json(request, { error: "Invalid JSON body" }, 400); }

    const v = validateSighting(body);
    if (!v.ok) return json(request, { error: v.error }, 400);

    if (!(await turnstileOk(env, body.turnstile_token, ip))) return json(request, { error: "Spam check failed" }, 403);

    try {
      await env.DELAYED_PUBLISH_SIGHTING.send({ event_type: "jimothy_sighting", client_payload: v.clean });
    } catch (err) {
      console.error("Queue send failed:", err && err.message);
      return json(request, { error: "Could not save right now" }, 500);
    }
    return json(request, { success: true });
  }
};
