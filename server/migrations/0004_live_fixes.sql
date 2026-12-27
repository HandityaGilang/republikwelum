-- The Instagram access token in use. seed_hash is the SHA-256 of the IG_ACCESS_TOKEN secret it came
-- from; expires_at is NULL while unknown; tried_at is when the secret was first seen or last refreshed.
CREATE TABLE ig_token (
  id INTEGER PRIMARY KEY CHECK (id = 1), token TEXT NOT NULL, seed_hash TEXT NOT NULL,
  refreshed_at INTEGER, expires_at INTEGER, tried_at INTEGER NOT NULL);
