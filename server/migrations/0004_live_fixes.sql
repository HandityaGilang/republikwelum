-- The Instagram access token in use. seed_hash is the SHA-256 of the IG_ACCESS_TOKEN secret it came
-- from; expires_at is NULL while unknown; tried_at is when the secret was first seen or last refreshed.
CREATE TABLE ig_token (
  id INTEGER PRIMARY KEY CHECK (id = 1), token TEXT NOT NULL, seed_hash TEXT NOT NULL,
  refreshed_at INTEGER, expires_at INTEGER, tried_at INTEGER NOT NULL);

-- placements again, with AUTOINCREMENT: an open page keeps posting events for a deleted placement, so
-- its id must never pass to another one. The rows return under the same name, which satisfies ad_events.
PRAGMA defer_foreign_keys = on;
CREATE TABLE placements_copy AS SELECT * FROM placements;
DROP TABLE placements;
CREATE TABLE placements (
  id INTEGER PRIMARY KEY AUTOINCREMENT, campaign_id INTEGER NOT NULL REFERENCES campaigns(id),
  creative_id INTEGER NOT NULL REFERENCES creatives(id), slot TEXT NOT NULL,
  starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL CHECK (ends_at > starts_at));
INSERT INTO placements (id,campaign_id,creative_id,slot,starts_at,ends_at)
  SELECT id,campaign_id,creative_id,slot,starts_at,ends_at FROM placements_copy;
DROP TABLE placements_copy;

-- The two triggers of 0002, which went with the old table.
CREATE TRIGGER placements_insert BEFORE INSERT ON placements
BEGIN
  SELECT RAISE(ABORT,'creative_not_approved') WHERE NOT EXISTS (
    SELECT 1 FROM creatives WHERE id = NEW.creative_id AND approved_at IS NOT NULL);
  SELECT RAISE(ABORT,'slot_taken') WHERE EXISTS (
    SELECT 1 FROM placements WHERE slot = NEW.slot AND starts_at < NEW.ends_at AND ends_at > NEW.starts_at);
END;
CREATE TRIGGER placements_update BEFORE UPDATE ON placements
BEGIN
  SELECT RAISE(ABORT,'creative_not_approved') WHERE NOT EXISTS (
    SELECT 1 FROM creatives WHERE id = NEW.creative_id AND approved_at IS NOT NULL);
  SELECT RAISE(ABORT,'slot_taken') WHERE EXISTS (
    SELECT 1 FROM placements WHERE id <> OLD.id AND slot = NEW.slot AND starts_at < NEW.ends_at AND ends_at > NEW.starts_at);
END;
