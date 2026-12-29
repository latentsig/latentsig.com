-- Latentsig Pulse D1 Schema
-- Privacy-first, cookieless visit telemetry. Never stores raw IP addresses.

CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  session_id TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('pageview', 'cta_click', 'contact_submit')),
  path TEXT NOT NULL,
  target TEXT,
  referrer TEXT,
  ref_tag TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  country TEXT,
  city TEXT,
  region TEXT,
  asn INTEGER,
  org TEXT,
  signal_reason TEXT,
  alert_sent INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_visits_created_at ON visits(created_at);
CREATE INDEX IF NOT EXISTS idx_visits_session_id ON visits(session_id);
CREATE INDEX IF NOT EXISTS idx_visits_ref_tag ON visits(ref_tag);
CREATE INDEX IF NOT EXISTS idx_visits_country ON visits(country);

-- Deduplication table: max 1 initial alert + max 1 CTA/contact escalation per session.
CREATE TABLE IF NOT EXISTS alerted_sessions (
  session_id TEXT PRIMARY KEY,
  first_alerted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_reason TEXT NOT NULL,
  escalated INTEGER NOT NULL DEFAULT 0
);
