CREATE TABLE IF NOT EXISTS creations (
  id          TEXT PRIMARY KEY,
  author_id   TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL,
  name        TEXT NOT NULL,
  data_json   TEXT NOT NULL,
  visibility  TEXT NOT NULL DEFAULT 'private',
  version     INTEGER NOT NULL DEFAULT 1,
  deleted_at  INTEGER,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_creations_author
  ON creations(author_id, kind, updated_at);

CREATE INDEX IF NOT EXISTS idx_creations_public
  ON creations(kind, visibility, updated_at);
