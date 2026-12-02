export const BACKUP_VERSION = 1;

export const STORAGE_KEYS = {
  sheets: 'mini-d6-sheets-v1',
  monsters: 'mini-d6-monsters-v1',
  customItems: 'mini-d6-custom-items-v1',
} as const;

export interface BackupData {
  v: 1;
  exportedAt: string;
  sheets: unknown[];
  monsters: unknown[];
  customItems: unknown[];
}

export interface BackupCounts {
  sheets: number;
  monsters: number;
  customItems: number;
}

const MAX_ENTRIES = 5_000;

function readArray(key: string): unknown[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getCurrentBackupCounts(): BackupCounts {
  return {
    sheets: readArray(STORAGE_KEYS.sheets).length,
    monsters: readArray(STORAGE_KEYS.monsters).length,
    customItems: readArray(STORAGE_KEYS.customItems).length,
  };
}

export function buildBackup(): BackupData {
  return {
    v: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    sheets: readArray(STORAGE_KEYS.sheets),
    monsters: readArray(STORAGE_KEYS.monsters),
    customItems: readArray(STORAGE_KEYS.customItems),
  };
}

function validateArray(value: unknown, label: string): unknown[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    throw new Error(`O campo "${label}" do backup não é uma lista.`);
  }
  if (value.length > MAX_ENTRIES) {
    throw new Error(`O backup tem entradas demais em "${label}".`);
  }
  return value;
}

function filterNamedEntries(entries: unknown[]): unknown[] {
  return entries.filter((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      return false;
    }
    const name = (entry as Record<string, unknown>).name;
    return typeof name === 'string' && name.trim().length > 0;
  });
}

export function validateBackup(raw: unknown): BackupData {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Arquivo de backup inválido.');
  }
  const data = raw as Record<string, unknown>;
  if (data.v !== BACKUP_VERSION) {
    throw new Error('Versão de backup desconhecida. Atualize o app.');
  }

  return {
    v: BACKUP_VERSION,
    exportedAt:
      typeof data.exportedAt === 'string'
        ? data.exportedAt
        : new Date().toISOString(),
    sheets: filterNamedEntries(validateArray(data.sheets, 'fichas')),
    monsters: filterNamedEntries(validateArray(data.monsters, 'monstros')),
    customItems: filterNamedEntries(
      validateArray(data.customItems, 'itens customizados')
    ),
  };
}

export function backupCounts(backup: BackupData): BackupCounts {
  return {
    sheets: backup.sheets.length,
    monsters: backup.monsters.length,
    customItems: backup.customItems.length,
  };
}

export function importBackup(backup: BackupData): BackupCounts {
  const counts = backupCounts(backup);
  localStorage.setItem(STORAGE_KEYS.sheets, JSON.stringify(backup.sheets));
  localStorage.setItem(STORAGE_KEYS.monsters, JSON.stringify(backup.monsters));
  localStorage.setItem(
    STORAGE_KEYS.customItems,
    JSON.stringify(backup.customItems)
  );
  return counts;
}

export function downloadBackup(backup: BackupData): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `mini-d6-backup-${backup.exportedAt.slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
