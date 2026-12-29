-- Visitor counter: one total per country, plus today's hashed IPs so each is counted once a day
CREATE TABLE IF NOT EXISTS visit_countries (country TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS visit_seen (day TEXT NOT NULL, ip_hash TEXT NOT NULL, PRIMARY KEY (day, ip_hash));
