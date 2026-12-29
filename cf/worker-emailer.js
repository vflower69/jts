// Contact form -> email. Hardened version.
//
// Variables to set in Cloudflare (Workers > this worker > Settings > Variables):
//   MAIL_FROM  sender address on your domain (the same "from" you used before)
//   MAIL_TO    where messages go
//   MAIL_CC    optional, comma-separated
//   MAIL_BCC   optional, comma-separated
//   TURNSTILE_SECRET   optional secret; if set, a valid "cf-turnstile-response" field is required
// Optional binding: RATE_LIMITER (Workers Rate Limiting).

const ALLOWED_ORIGINS = ["https://jimothytracker.org", "https://www.jimothytracker.org"];
const MAX = { name: 100, email: 254, subject: 150, message: 2000 };
const MAX_BODY_BYTES = 20000;

function cors(request) {
  const origin = request.headers.get("Origin");
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}
function json(request, obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...cors(request) }
  });
}
// One-line fields: drop control characters and line breaks (blocks email header injection).
function oneLine(v, max) {
  return String(v ?? "").replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}
// Message: keep line breaks, drop other control characters.
function multiLine(v, max) {
  return String(v ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}
const list = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
const EMAIL_RE = /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]+$/;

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
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(request) });
    if (request.method !== "POST") return json(request, { error: "Method not allowed" }, 405);

    // Browsers always send Origin on cross-site POST. (Scripts can fake it, so this is only a first filter.)
    const origin = request.headers.get("Origin");
    if (!ALLOWED_ORIGINS.includes(origin)) return json(request, { error: "Forbidden" }, 403);

    if (!env.MAIL_FROM || !env.MAIL_TO) {
      console.error("MAIL_FROM / MAIL_TO variables are not set");
      return json(request, { error: "Server is not configured" }, 500);
    }

    const ip = request.headers.get("CF-Connecting-IP") || "";
    if (env.RATE_LIMITER) {
      const { success } = await env.RATE_LIMITER.limit({ key: ip || "unknown" });
      if (!success) return json(request, { error: "Too many requests" }, 429);
    }

    if (Number(request.headers.get("Content-Length") || 0) > MAX_BODY_BYTES) return json(request, { error: "Too large" }, 413);

    let formData;
    try { formData = await request.formData(); }
    catch (_) { return json(request, { error: "Invalid form data" }, 400); }

    // Honeypot: pretend success so bots learn nothing.
    if (formData.get("nickname")) return json(request, { success: true });

    if (!(await turnstileOk(env, formData.get("cf-turnstile-response"), ip))) {
      return json(request, { error: "Spam check failed" }, 403);
    }

    const name = oneLine(formData.get("sender_name"), MAX.name) || "No name";
    const email = oneLine(formData.get("sender_email"), MAX.email);
    const subject = oneLine(formData.get("subject"), MAX.subject) || "No subject";
    const message = multiLine(formData.get("message"), MAX.message);

    if (!message) return json(request, { error: "Message is required" }, 400);
    if (email && !EMAIL_RE.test(email)) return json(request, { error: "Email address looks invalid" }, 400);

    const textBody = `Contact Form Submission

Name: ${name}
Email: ${email || "No email"}
Subject: ${subject}

Message:
${message}`;

    const msg = { from: env.MAIL_FROM, to: env.MAIL_TO, subject: `Contact Form: ${subject}`, text: textBody };
    const cc = list(env.MAIL_CC), bcc = list(env.MAIL_BCC);
    if (cc.length) msg.cc = cc;
    if (bcc.length) msg.bcc = bcc;

    try {
      await env.SEND_EMAIL.send(msg);
    } catch (err) {
      console.error("Email send failed:", err && err.message);   // visitor data is not logged
      return json(request, { error: "Could not send right now" }, 502);
    }
    return json(request, { success: true });
  }
};
