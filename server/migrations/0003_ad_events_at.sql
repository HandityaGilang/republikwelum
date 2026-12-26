-- The roll-up reads ad_events by time every minute.
CREATE INDEX IF NOT EXISTS ad_events_at ON ad_events (at);
