export interface CharacterRow {
  id: string;
  name: string;
  data_json: string;
  version: number;
  created_at: number;
  updated_at: number;
}

function parseData(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function toRemoteCharacter(row: CharacterRow) {
  return {
    id: row.id,
    name: row.name,
    version: row.version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    data: parseData(row.data_json),
  };
}
