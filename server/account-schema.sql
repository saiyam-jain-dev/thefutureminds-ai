CREATE SCHEMA IF NOT EXISTS future_minds;
CREATE TABLE IF NOT EXISTS future_minds.users (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL UNIQUE CHECK (email=lower(email)),
  phone text NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS future_minds.sessions (
  token_hash text PRIMARY KEY,
  user_id text NOT NULL REFERENCES future_minds.users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_by_expiry ON future_minds.sessions(expires_at);
CREATE TABLE IF NOT EXISTS future_minds.drafts (
  user_id text NOT NULL REFERENCES future_minds.users(id) ON DELETE CASCADE,
  job_id text NOT NULL,
  job_title text NOT NULL,
  company text NOT NULL,
  content text NOT NULL CHECK(length(content) BETWEEN 1 AND 20000),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id,job_id)
);
CREATE TABLE IF NOT EXISTS future_minds.usage_limits (
  bucket text PRIMARY KEY,
  resets_at timestamptz NOT NULL,
  attempts int NOT NULL
);
CREATE INDEX IF NOT EXISTS limits_by_expiry ON future_minds.usage_limits(resets_at);
CREATE OR REPLACE VIEW future_minds.registration_report AS
  SELECT name,email,phone,created_at FROM future_minds.users;
