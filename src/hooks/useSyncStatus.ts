import { useEffect, useState } from 'react';
import type { SyncStatusPayload } from '../api/types';
import { getSyncStatus, subscribeSync } from '../utils/sheetSync';

export function useSyncStatus(): SyncStatusPayload {
  const [snapshot, setSnapshot] = useState<SyncStatusPayload>(getSyncStatus());

  useEffect(() => subscribeSync(setSnapshot), []);

  return snapshot;
}
