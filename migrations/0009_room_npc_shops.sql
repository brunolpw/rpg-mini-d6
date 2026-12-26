CREATE TABLE IF NOT EXISTS room_shops (
  id          TEXT PRIMARY KEY,
  room_id     TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  npc_name    TEXT NOT NULL,
  location    TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  visible     INTEGER NOT NULL DEFAULT 0,
  buys_items  INTEGER NOT NULL DEFAULT 1,
  data_json   TEXT NOT NULL DEFAULT '[]',
  version     INTEGER NOT NULL DEFAULT 1,
  position    INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_room_shops_room
  ON room_shops(room_id, position);

CREATE TABLE IF NOT EXISTS room_shop_trades (
  id             TEXT PRIMARY KEY,
  room_id        TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  shop_id        TEXT NOT NULL,
  shop_name      TEXT NOT NULL,
  kind           TEXT NOT NULL,
  item_id        TEXT NOT NULL,
  item_ref       TEXT NOT NULL,
  item_name      TEXT NOT NULL,
  qty            INTEGER NOT NULL,
  unit_price     INTEGER NOT NULL,
  total          INTEGER NOT NULL,
  account_id     TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  character_id   TEXT,
  character_name TEXT,
  created_at     INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_room_shop_trades_room
  ON room_shop_trades(room_id, created_at);
