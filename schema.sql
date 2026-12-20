-- Run once against the D1 database (see the setup steps in the reply).
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  notes TEXT DEFAULT '',
  source TEXT
);

CREATE INDEX IF NOT EXISTS idx_leads_created ON leads (created_at);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads (status);

-- Gallery clients and their media. Clients are seeded; the admin renames them and adds media.
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tint TEXT NOT NULL DEFAULT '#5A0E25',
  position INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  role TEXT NOT NULL,        -- logo | before | after | work
  kind TEXT NOT NULL,        -- image | video
  r2_key TEXT NOT NULL,      -- object name in the R2 bucket
  content_type TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_media_client ON media (client_id);

INSERT OR IGNORE INTO clients (id, name, tint, position) VALUES
  ('client-01', 'Client 01', '#5A0E25', 1),
  ('client-02', 'Client 02', '#2A0712', 2),
  ('client-03', 'Client 03', '#7A5A2E', 3),
  ('client-04', 'Client 04', '#2A0712', 4),
  ('client-05', 'Client 05', '#8A3A55', 5),
  ('client-06', 'Client 06', '#2A0712', 6),
  ('client-07', 'Client 07', '#C9A56D', 7),
  ('client-08', 'Client 08', '#2A0712', 8);
