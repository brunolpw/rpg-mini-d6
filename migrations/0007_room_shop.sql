CREATE TABLE IF NOT EXISTS room_acquisitions (
  id           TEXT PRIMARY KEY,
  room_id      TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  creation_id  TEXT NOT NULL REFERENCES creations(id) ON DELETE CASCADE,
  acquired_by  TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  character_id TEXT,
  created_at   INTEGER NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_room_acquisitions_unique
  ON room_acquisitions(room_id, creation_id, acquired_by);

CREATE INDEX IF NOT EXISTS idx_room_acquisitions_room
  ON room_acquisitions(room_id, created_at);
