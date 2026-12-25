-- 0001_init — the backend contract's tables (backend-contract.md), applied to
-- both D1 databases (pfp-maker-preview-db, pfp-maker-db) with
--   npx wrangler d1 migrations apply DB --env preview --remote
--   npx wrangler d1 migrations apply DB --env production --remote
-- shipsite_contact_messages deliberately uses the platform Studio-inbox shape
-- from owner-accounts.md (id TEXT msg_+hex, path, payload JSON, created_at
-- ISO): the Studio inbox and QA read that shape, and the contract's looser
-- data_stores description (message/ip columns) is carried inside payload.
CREATE TABLE sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, email TEXT NOT NULL, expires_at INTEGER NOT NULL);
CREATE TABLE plans (id TEXT PRIMARY KEY, price_usd INTEGER NOT NULL, hd_exports INTEGER NOT NULL, max_px INTEGER NOT NULL, active INTEGER NOT NULL DEFAULT 1);
INSERT INTO plans (id, price_usd, hd_exports, max_px) VALUES ('starter-pack', 4, 10, 1024), ('creator-pack', 9, 50, 2048);
CREATE TABLE orders (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, pack_id TEXT NOT NULL, status TEXT NOT NULL, hd_exports_remaining INTEGER NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX idx_orders_user ON orders (user_id);
CREATE TABLE shipsite_contact_messages (id TEXT PRIMARY KEY, path TEXT NOT NULL DEFAULT '/', payload TEXT NOT NULL, created_at TEXT NOT NULL);
-- Aggregate funnel events (lib/shipsite-events.ts -> POST /api/_site/events).
-- Aggregate mode: sid and attempt ids are never stored.
CREATE TABLE shipsite_events (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, path TEXT, props TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL);
