const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const MAX_BODY_BYTES = 12_000;
const ALLOWED_FIELDS = ["name", "business", "email", "website", "volume", "package", "challenge"];

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...extra } });
}
function cors(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean);
  if (!origin || !allowed.includes(origin)) return null;
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400",
    "vary": "Origin"
  };
}
function clean(value, max) {
  return String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}
function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 120;
}
function classifyLead(data) {
  const text = (data.challenge || "").toLowerCase();
  const serviceWords = ["deep clean", "end of tenancy", "move out", "move in", "regular clean", "one-off", "office clean", "carpet", "window"];
  const service = serviceWords.find(word => text.includes(word)) || "needs clarification";
  const missing = [];
  if (!data.business) missing.push("business name");
  if (!data.website) missing.push("website or business profile");
  if (!data.challenge) missing.push("main challenge / workflow details");
  return {
    service_hint: service,
    qualification: missing.length ? "incomplete" : "ready_for_human_review",
    missing_fields: missing,
    next_action: "Human review: confirm fit, scope, pricing and availability before making any commitment."
  };
}
async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}
async function rateLimit(db, key, now) {
  const windowStart = Math.floor(now / 900) * 900;
  await db.prepare("DELETE FROM rate_limits WHERE window_start < ?").bind(windowStart - 900).run();
  const row = await db.prepare("SELECT request_count FROM rate_limits WHERE ip_hash = ? AND window_start = ?").bind(key, windowStart).first();
  if ((row?.request_count || 0) >= 5) return false;
  await db.prepare(`INSERT INTO rate_limits (ip_hash, window_start, request_count) VALUES (?, ?, 1)
    ON CONFLICT(ip_hash, window_start) DO UPDATE SET request_count = request_count + 1`).bind(key, windowStart).run();
  return true;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      try {
        await env.DB.prepare("SELECT 1").first();
        return json({ ok: true, service: "ai-enquiry-intake", storage: "available" });
      } catch {
        return json({ ok: false, error: "storage_unavailable" }, 503);
      }
    }
    if (url.pathname !== "/api/leads") return json({ error: "not_found" }, 404);

    const origin = request.headers.get("Origin");
    const corsHeaders = cors(origin, env);
    if (!corsHeaders) return json({ error: "origin_not_allowed" }, 403);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, corsHeaders);
    if (!request.headers.get("content-type")?.includes("application/json")) return json({ error: "json_required" }, 415, corsHeaders);

    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_BODY_BYTES) return json({ error: "payload_too_large" }, 413, corsHeaders);
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return json({ error: "payload_too_large" }, 413, corsHeaders);

    let input;
    try { input = JSON.parse(raw); } catch { return json({ error: "invalid_json" }, 400, corsHeaders); }
    // Honeypot: return a neutral success without storing bot submissions.
    if (clean(input._honey, 200)) return json({ ok: true, received: true }, 202, corsHeaders);

    const data = Object.fromEntries(ALLOWED_FIELDS.map(key => [key, clean(input[key], key === "challenge" ? 1200 : key === "website" ? 200 : 120)]));
    if (!data.name || !validEmail(data.email)) return json({ error: "name_and_valid_email_required" }, 422, corsHeaders);
    if (data.website && !/^https?:\/\//i.test(data.website)) data.website = "";
    if (!env.DB || !env.RATE_LIMIT_SALT) return json({ error: "service_not_configured" }, 503, corsHeaders);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const ipHash = await sha256(env.RATE_LIMIT_SALT + ":" + ip);
    try {
      const allowed = await rateLimit(env.DB, ipHash, Math.floor(Date.now() / 1000));
      if (!allowed) return json({ error: "rate_limit_exceeded" }, 429, corsHeaders);
      const id = crypto.randomUUID();
      const triage = classifyLead(data);
      await env.DB.prepare(`INSERT INTO leads
        (id, created_at, name, business, email, website, enquiry_volume, package_interest, challenge, status, triage_json, source)
        VALUES (?, datetime('now'), ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`)
        .bind(id, data.name, data.business, data.email, data.website, data.volume, data.package, data.challenge, JSON.stringify(triage), origin)
        .run();
      await env.DB.prepare("INSERT INTO lead_events (lead_id, event_type, event_json) VALUES (?, 'lead_received', ?)").bind(id, JSON.stringify({ source: origin, triage })).run();
      return json({ ok: true, received: true, lead_id: id, status: "new", triage }, 201, corsHeaders);
    } catch {
      return json({ error: "lead_storage_failed" }, 503, corsHeaders);
    }
  }
};
