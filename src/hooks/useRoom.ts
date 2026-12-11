import { useCallback, useEffect, useRef, useState } from 'react';
import * as roomsApi from '../api/rooms';
import type {
  RoomDetail,
  RoomEvent,
  RoomSnapshot,
  RoomState,
} from '../api/rooms';
import { ApiError } from '../api/http';
import type { Account } from '../api/types';

function messageOf(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return 'Não foi possível falar com a mesa agora.';
}

function codeOf(error: unknown): string | null {
  return error instanceof ApiError ? error.code : null;
}

function activeRoomOf(
  error: unknown
): { code: string; name: string } | null {
  if (!(error instanceof ApiError)) return null;
  const details = error.details as {
    activeRoom?: { code: string; name: string } | null;
  } | null;
  return details?.activeRoom ?? null;
}

const POLL_MS = 4000;
const MAX_EVENTS = 120;

export function useRoom(
  code: string | null,
  account: Account | null,
  nonce = 0
) {
  const [detail, setDetail] = useState<RoomDetail | null>(null);
  const [snapshot, setSnapshot] = useState<RoomSnapshot | null>(null);
  const [events, setEvents] = useState<RoomEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<{
    code: string;
    name: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const versionRef = useRef(-1);
  const afterRef = useRef(0);
  const tickRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!code || !account) {
      setDetail(null);
      setSnapshot(null);
      setEvents([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    let ticks = 0;
    versionRef.current = -1;
    afterRef.current = 0;
    setEvents([]);
    setError(null);
    setErrorCode(null);
    setActiveRoom(null);
    setLoading(true);

    const loadDetail = async () => {
      try {
        const response = await roomsApi.getRoom(code);
        if (cancelled) return;
        setDetail(response);
        setLoading(false);
      } catch (loadError) {
        if (cancelled) return;
        setError(messageOf(loadError));
        setErrorCode(codeOf(loadError));
        setActiveRoom(activeRoomOf(loadError));
        setLoading(false);
      }
    };

    const tick = async () => {
      if (cancelled || document.hidden) return;
      ticks += 1;
      if (ticks % 5 === 0) void loadDetail();
      try {
        const next = await roomsApi.getRoomState(
          code,
          versionRef.current,
          afterRef.current
        );
        if (cancelled) return;

        if (next) {
          versionRef.current = next.version;
          setSnapshot(next);
          if (next.events.length > 0) {
            afterRef.current = Math.max(
              afterRef.current,
              next.events[next.events.length - 1].seq
            );
            setEvents((previous) => {
              const byId = new Map(previous.map((event) => [event.seq, event]));
              for (const event of next.events) byId.set(event.seq, event);
              return [...byId.values()]
                .sort((a, b) => a.seq - b.seq)
                .slice(-MAX_EVENTS);
            });
          }
        }
        setError(null);
        setErrorCode(null);
        setActiveRoom(null);
      } catch (pollError) {
        if (cancelled) return;
        setError(messageOf(pollError));
        setErrorCode(codeOf(pollError));
        setActiveRoom(activeRoomOf(pollError));
      }
    };

    tickRef.current = () => {
      void tick();
    };

    void loadDetail();
    void tick();

    const interval = window.setInterval(tick, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [code, account?.id, nonce]);

  const run = useCallback(async (action: () => Promise<unknown>) => {
    try {
      await action();
      setError(null);
      setErrorCode(null);
      tickRef.current();
    } catch (actionError) {
      setError(messageOf(actionError));
      setErrorCode(codeOf(actionError));
    }
  }, []);

  const roll = useCallback(
    (mode: string, modifier: number, characterId?: string) =>
      run(() => roomsApi.rollInRoom(code!, mode, modifier, characterId)),
    [code, run]
  );

  const chat = useCallback(
    (text: string) => run(() => roomsApi.sendChat(code!, text)),
    [code, run]
  );

  const publish = useCallback(
    (characterId: string, shareFull = false) =>
      run(() => roomsApi.publishCharacter(code!, characterId, shareFull)),
    [code, run]
  );

  const unpublish = useCallback(
    () => run(() => roomsApi.unpublishCharacter(code!)),
    [code, run]
  );

  const initiative = useCallback(
    (action: 'start' | 'next' | 'prev' | 'end') =>
      run(() => roomsApi.controlInitiative(code!, action)),
    [code, run]
  );

  const damage = useCallback(
    (payload: Parameters<typeof roomsApi.applyDamage>[1]) =>
      run(() => roomsApi.applyDamage(code!, payload)),
    [code, run]
  );

  const close = useCallback(async () => {
    await roomsApi.closeRoom(code!);
  }, [code]);

  const state: RoomState | null = snapshot?.state ?? null;
  const online = snapshot?.online ?? detail?.online ?? [];

  return {
    detail,
    room: detail?.room ?? null,
    members: detail?.members ?? [],
    state,
    events,
    online,
    version: snapshot?.version ?? 0,
    loading,
    error,
    errorCode,
    activeRoom,
    refresh: () => tickRef.current(),
    roll,
    chat,
    publish,
    unpublish,
    initiative,
    damage,
    close,
  };
}
