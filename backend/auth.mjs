// The five /api/auth/* routes when the platform's sign-in bridge is not
// bound (no SHIPSITE_SIGN_IN_* secrets yet). handleShipsiteAuth is mounted
// first in worker.mjs and owns every auth route the moment the platform
// binds the bridge pair; these handlers only keep the contract's shapes so
// the pages and QA probes never meet a missing route. Google sign-in is the
// purchase gate; nothing on the free-first site needs an account.

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export async function handleAuthFallback(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (!path.startsWith("/api/auth")) return null;
  if (path === "/api/auth/config" && request.method === "GET") return json({ error: "auth_not_configured" }, 503);
  if (path === "/api/auth/google/start" && request.method === "GET") return json({ error: "auth_not_configured" }, 503);
  if (path === "/api/auth/google/callback" && request.method === "GET") return json({ error: "invalid_state" }, 400);
  if (path === "/api/auth/me" && request.method === "GET") {
    return json({ user: null, plan: { tier: "free", hd_exports_remaining: 0 } });
  }
  if (path === "/api/auth/logout" && request.method === "POST") return json({ ok: true });
  return null;
}
