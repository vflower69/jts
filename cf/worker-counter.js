// Visit counter. Hardened version.
const ALLOWED_ORIGINS = ["https://jimothytracker.org", "https://www.jimothytracker.org"];
const KEY = "site_visits";

function cors(request) {
  const origin = request.headers.get("Origin");
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}
function json(request, obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(request) }
  });
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(request) });
    if (request.method !== "GET") return json(request, { error: "Method not allowed" }, 405);

    const url = new URL(request.url);
    if (url.pathname !== "/") return json(request, { error: "Not found" }, 404);

    // Only count real page loads from the site (browsers always send Origin on cross-site fetches).
    // Opening the URL directly, or a bot probing it, no longer adds to the count.
    const origin = request.headers.get("Origin");
    if (!ALLOWED_ORIGINS.includes(origin)) return json(request, { error: "Forbidden" }, 403);

    try {
      const raw = await env.JIMOTHYTRACKER_VISIT_COUNTER.get(KEY);
      const count = Number.parseInt(raw, 10);
      const newCount = (Number.isFinite(count) && count >= 0 ? count : 0) + 1;
      await env.JIMOTHYTRACKER_VISIT_COUNTER.put(KEY, String(newCount));
      return json(request, { value: newCount });
    } catch (err) {
      console.error("KV error:", err && err.message);
      return json(request, { error: "Counter unavailable" }, 500);   // no internal details sent out
    }
  }
};
