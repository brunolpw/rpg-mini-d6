CREATE TABLE IF NOT EXISTS rooms (
  id             TEXT PRIMARY KEY,
  code           TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  password_hash  TEXT,
  gm_account_id  TEXT NOT NULL REFERENCES accounts(id),
  status         TEXT NOT NULL DEFAULT 'open',
  settings_json  TEXT NOT NULL DEFAULT '{}',
  created_at     INTEGER NOT NULL,
  last_active_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rooms_gm ON rooms(gm_account_id);

CREATE TABLE IF NOT EXISTS room_members (
  room_id    TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  role       TEXT NOT NULL,
  joined_at  INTEGER NOT NULL,
  PRIMARY KEY (room_id, account_id)
);

CREATE INDEX IF NOT EXISTS idx_room_members_account ON room_members(account_id);

CREATE TABLE IF NOT EXISTS room_state (
  room_id    TEXT PRIMARY KEY REFERENCES rooms(id) ON DELETE CASCADE,
  version    INTEGER NOT NULL DEFAULT 0,
  state_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS room_presence (
  room_id    TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  last_seen  INTEGER NOT NULL,
  PRIMARY KEY (room_id, account_id)
);

CREATE TABLE IF NOT EXISTS room_events (
  seq          INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id      TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  kind         TEXT NOT NULL,
  account_id   TEXT,
  payload_json TEXT NOT NULL,
  created_at   INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_room_events ON room_events(room_id, seq);

CREATE TABLE IF NOT EXISTS room_archive (
  room_id       TEXT PRIMARY KEY REFERENCES rooms(id) ON DELETE CASCADE,
  snapshot_json TEXT NOT NULL,
  closed_at     INTEGER NOT NULL
);
