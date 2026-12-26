CREATE TABLE residents (
  id INTEGER PRIMARY KEY, igsid TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL, name_key TEXT NOT NULL UNIQUE,
  birth_year INTEGER NOT NULL, consent_at INTEGER NOT NULL, consent_version TEXT NOT NULL,
  ktw INTEGER UNIQUE, arrived_at INTEGER, created_at INTEGER NOT NULL);
CREATE TABLE tickets (
  resident_id INTEGER PRIMARY KEY REFERENCES residents(id) ON DELETE CASCADE,
  depart_at INTEGER NOT NULL, arrive_at INTEGER NOT NULL,
  vehicle TEXT NOT NULL CHECK (vehicle IN ('kereta','pesawat')),
  seat INTEGER NOT NULL CHECK (seat >= 1), UNIQUE (depart_at, seat));
CREATE TABLE login_links (
  token_hash TEXT PRIMARY KEY, igsid TEXT NOT NULL, resident_id INTEGER,
  created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL,
  used_at INTEGER, used_by TEXT,
  origin_at INTEGER);
CREATE INDEX login_links_igsid ON login_links (igsid, created_at);
CREATE TABLE sessions (
  id INTEGER PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE,
  resident_id INTEGER NOT NULL REFERENCES residents(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL, seen_at INTEGER NOT NULL, agent TEXT NOT NULL);
CREATE TABLE homes (
  address TEXT PRIMARY KEY,
  resident_id INTEGER NOT NULL UNIQUE REFERENCES residents(id) ON DELETE CASCADE,
  taken_at INTEGER NOT NULL);
CREATE TABLE looks (
  resident_id INTEGER PRIMARY KEY REFERENCES residents(id) ON DELETE CASCADE,
  look TEXT NOT NULL, saved_at INTEGER NOT NULL);
CREATE TABLE dm_seen (mid TEXT PRIMARY KEY, seen_at INTEGER NOT NULL);
CREATE TABLE news (id INTEGER PRIMARY KEY, at INTEGER NOT NULL, kind TEXT NOT NULL, text TEXT NOT NULL, district TEXT);
CREATE TABLE counters (key TEXT PRIMARY KEY, value INTEGER NOT NULL);
INSERT INTO counters (key, value) VALUES ('ktw', 0);
CREATE TABLE rate (key TEXT NOT NULL, bucket INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (key, bucket));
CREATE TABLE dev_outbox (id INTEGER PRIMARY KEY, igsid TEXT NOT NULL, payload TEXT NOT NULL, at INTEGER NOT NULL);
