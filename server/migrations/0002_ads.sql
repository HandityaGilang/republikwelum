CREATE TABLE advertisers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, contact TEXT, created_at INTEGER NOT NULL);
CREATE TABLE campaigns (
  id INTEGER PRIMARY KEY, advertiser_id INTEGER NOT NULL REFERENCES advertisers(id),
  name TEXT NOT NULL, starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL CHECK (ends_at > starts_at),
  status TEXT NOT NULL CHECK (status IN ('draft','active','paused','ended')),
  report_token TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL);
CREATE TABLE creative_files (id INTEGER PRIMARY KEY, mime TEXT NOT NULL, bytes BLOB NOT NULL);
CREATE TABLE creatives (
  id INTEGER PRIMARY KEY, campaign_id INTEGER NOT NULL REFERENCES campaigns(id),
  kind TEXT NOT NULL CHECK (kind IN ('billboard','venue','radio')),
  brand TEXT NOT NULL, headline TEXT, body TEXT, click_url TEXT,
  color_a TEXT, color_b TEXT, file_id INTEGER NOT NULL REFERENCES creative_files(id),
  approved_at INTEGER, approved_by TEXT);
CREATE TABLE placements (
  id INTEGER PRIMARY KEY, campaign_id INTEGER NOT NULL REFERENCES campaigns(id),
  creative_id INTEGER NOT NULL REFERENCES creatives(id), slot TEXT NOT NULL,
  starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL CHECK (ends_at > starts_at));

-- A slot holds one placement at a time over [starts_at, ends_at).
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

CREATE TABLE ad_events (
  at INTEGER NOT NULL, placement_id INTEGER NOT NULL REFERENCES placements(id), session TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('rendered','viewable','unmeasured','click','played','completed','muted')),
  UNIQUE (placement_id, session, kind));
-- kind also takes 'sessions'.
CREATE TABLE ad_daily (day TEXT NOT NULL, placement_id INTEGER NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL,
  PRIMARY KEY (day, placement_id, kind));
