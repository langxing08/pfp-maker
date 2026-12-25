// POST /api/_site/events — the measurement kit's sink. Accepts the kit's
// single event {name, path, props, sid} (sid may be empty in aggregate mode)
// and stores the aggregate row in D1 (shipsite_events). Aggregate mode: sid
// and attempt ids are never stored; probe traffic (x-shipsite-probe: 1 or an
// x-shipsite-qa-visit header) is marked props.probe = 1 so QA runs never
// count as visitors.

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

const isProbe = (request) =>
  request.headers.get("x-shipsite-probe") === "1" || (request.headers.get("x-shipsite-qa-visit") || "").length > 0;

export async function handleEventsPost(request, env) {
  const url = new URL(request.url);
  if (!/^\/api\/_site\/events\/?$/.test(url.pathname)) return null;
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.slice(0, 80) : "";
  if (!name || !env.DB) return json({ ok: false }, body && !name ? 400 : 204);

  // Aggregate props: the funnel tags, never a session id or attempt id.
  const props = body && typeof body.props === "object" && body.props !== null ? { ...body.props } : {};
  delete props.sid;
  delete props.attempt_id;
  for (const key of Object.keys(props)) {
    if (typeof props[key] === "string" && props[key].length > 300) props[key] = props[key].slice(0, 300);
  }
  if (isProbe(request)) props.probe = 1;

  let path = typeof body.path === "string" ? body.path.slice(0, 300) : "";
  if (!path.startsWith("/")) path = "/";

  try {
    await env.DB.prepare("INSERT INTO shipsite_events (name, path, props, created_at) VALUES (?1, ?2, ?3, ?4)")
      .bind(name, path, JSON.stringify(props).slice(0, 4096), new Date().toISOString())
      .run();
  } catch { /* measurement never breaks the site */ }
  return json({ ok: true });
}
