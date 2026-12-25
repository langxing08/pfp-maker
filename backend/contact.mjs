// The contact form's endpoint: POST /api/_site/contact.
//
// Stores the message in D1 (table shipsite_contact_messages, the platform
// Studio-inbox shape from owner-accounts.md: id "msg_" + 16 lowercase hex,
// path = the page it was sent from, payload = JSON with email/message,
// created_at = ISO time) and rate-limits per visitor at 5 per hour, keyed on
// the x-shipsite-qa-visit header when a preview sends one, never on the
// address alone. Free use is untouched; nothing here is reader-facing.

const HEX = "0123456789abcdef";
function hex(len) {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const byte of bytes) out += HEX[byte & 15];
  return out;
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

// One rate-limit key per visitor: the preview's visit id when present, else
// the connecting IP. Only plain key characters survive, so the LIKE lookup
// below can never be shaped by a crafted header or address.
function rateKeyOf(request) {
  const visit = (request.headers.get("x-shipsite-qa-visit") || "").trim();
  const ip = (request.headers.get("cf-connecting-ip") || (request.headers.get("x-forwarded-for") || "").split(",")[0] || "").trim();
  const raw = visit ? `v:${visit}` : ip ? `ip:${ip}` : "unknown";
  return `x:${raw.toLowerCase().replace(/[^a-z0-9._:\-]/g, "-").slice(0, 90)}`;
}

function pathFrom(request) {
  try {
    const referer = (() => {
      try { return new URL(request.headers.get("referer") ?? "").pathname; } catch { return ""; }
    })();
    if (referer.pathname.startsWith("/") && referer.pathname.length <= 300) return referer.pathname;
  } catch { /* no referer: the default path stands */ }
  return "/contact/";
}

export async function handleContactPost(request, env) {
  const url = new URL(request.url);
  if (!/^\/api\/_site\/contact\/?$/.test(url.pathname)) return null;
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 320) : "";
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, 10000) : "";
  if (!message) return json({ error: "bad_request" }, 400);
  if (!env.DB) return json({ error: "store_unavailable" }, 503);

  const rate = rateKeyOf(request);
  try {
    const hourAgo = new Date(Date.now() - 3600_000).toISOString();
    const recent = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM shipsite_contact_messages WHERE created_at > ?1 AND payload LIKE ?2"
    )
      .bind(hourAgo, `%"${rate}"%`)
      .first();
    if (Number(recent?.n ?? 0) >= 5) return json({ error: "rate_limited" }, 429);
    const payload = JSON.stringify({ ...(email ? { email } : {}), message, rate });
    await env.DB.prepare(
      "INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?1, ?2, ?3, ?4)"
    ).bind(`msg_${hex(16)}`, pathFrom(request), payload, new Date().toISOString()).run();
  } catch {
    // A storage failure never leaks a partial row; the form shows its error.
    return json({ error: "store_unavailable" }, 503);
  }
  return json({ ok: true });
}
