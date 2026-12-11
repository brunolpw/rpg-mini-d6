CREATE INDEX IF NOT EXISTS idx_rooms_status_active ON rooms(status, last_active_at);
CREATE INDEX IF NOT EXISTS idx_room_archive_room ON room_archive(room_id);
