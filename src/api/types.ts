export interface Account {
  id: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
}

export interface RemoteCharacter {
  id: string;
  name: string;
  version: number;
  createdAt: number;
  updatedAt: number;
  data: unknown;
}

export interface SyncStatusPayload {
  accountId: string | null;
  phase: 'off' | 'idle' | 'syncing' | 'error' | 'offline';
  pending: number;
  lastSyncAt: number | null;
  conflicts: number;
  message: string | null;
}
