import { useCallback, useEffect, useRef, useState } from 'react';
import * as roomsApi from '../api/rooms';
import type {
  RoomDetail,
  RoomEvent,
  RoomMap,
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
export type RoomLive = 'connecting' | 'open' | 'offline';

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
  const [live, setLive] = useState<RoomLive>('offline');
  const [map, setMap] = useState<RoomMap | null>(null);
  const [mapSaving, setMapSaving] = useState(false);
  const mapVersionRef = useRef(-1);

  const versionRef = useRef(-1);
  const afterRef = useRef(0);
  const tickRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!code || !account) {
      setDetail(null);
      setSnapshot(null);
      setEvents([]);
      setLoading(false);
      setLive('offline');
      setMap(null);
      return;
    }

    let cancelled = false;
    let ticks = 0;
    versionRef.current = -1;
    afterRef.current = 0;
    mapVersionRef.current = -1;
    setMap(null);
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

    let socket: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let reconnectAttempts = 0;
    let lastPollAt = 0;

    const tick = async () => {
      if (cancelled || document.hidden) return;
      if (socket?.readyState === WebSocket.OPEN) {
        const now = Date.now();
        if (now - lastPollAt < 25_000) return;
        lastPollAt = now;
      }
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
        try {
          const nextMap = await roomsApi.getRoomMap(code, mapVersionRef.current);
          if (cancelled) return;
          if (nextMap) {
            mapVersionRef.current = nextMap.version;
            setMap(nextMap.map);
          }
        } catch {
          // o mapa também cai no fallback silencioso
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

    const applyEvent = (incoming: RoomEvent) => {
      afterRef.current = Math.max(afterRef.current, incoming.seq);
      setEvents((previous) => {
        const byId = new Map(previous.map((event) => [event.seq, event]));
        byId.set(incoming.seq, incoming);
        return [...byId.values()]
          .sort((a, b) => a.seq - b.seq)
          .slice(-MAX_EVENTS);
      });
    };

    const scheduleReconnect = () => {
      if (cancelled || reconnectTimer !== null) return;
      const delay =
        Math.min(30_000, 1_000 * 2 ** reconnectAttempts) +
        Math.floor(Math.random() * 400);
      reconnectAttempts += 1;
      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null;
        connect();
      }, delay);
    };

    const connect = () => {
      if (cancelled) return;
      setLive('connecting');
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      let next: WebSocket;
      try {
        next = new WebSocket(
          `${protocol}//${window.location.host}/api/rooms/${code}/socket`
        );
      } catch {
        setLive('offline');
        scheduleReconnect();
        return;
      }

      socket = next;

      next.onopen = () => {
        if (cancelled) return;
        reconnectAttempts = 0;
        lastPollAt = Date.now();
        setLive('open');
        void tick();
      };

      next.onmessage = (event) => {
        if (cancelled) return;
        let message: {
          type?: string;
          event?: RoomEvent;
          online?: string[];
          map?: RoomMap;
          version?: number;
        };
        try {
          message = JSON.parse(String(event.data));
        } catch {
          return;
        }

        if (message.type === 'event' && message.event) {
          applyEvent(message.event);
          if (message.event.kind !== 'roll' && message.event.kind !== 'chat') {
            void tick();
          }
        } else if (message.type === 'presence' && Array.isArray(message.online)) {
          const online = message.online;
          setSnapshot((previous) =>
            previous ? { ...previous, online } : previous
          );
          setDetail((previous) =>
            previous
              ? {
                  ...previous,
                  online,
                  members: previous.members.map((member) => ({
                    ...member,
                    online: online.includes(member.accountId),
                  })),
                }
              : previous
          );
        } else if (message.type === 'map' && message.map) {
          mapVersionRef.current = Number(message.version) || mapVersionRef.current;
          setMap(message.map);
        } else if (message.type === 'refresh') {
          void tick();
        }
      };

      next.onerror = () => {
        if (!cancelled) setLive('offline');
      };

      next.onclose = () => {
        if (cancelled) return;
        socket = null;
        setLive('offline');
        scheduleReconnect();
      };
    };

    void loadDetail();
    void tick();
    connect();

    const interval = window.setInterval(tick, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      socket?.close(1000, 'component unmount');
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

  const saveMap = useCallback(
    async (next: RoomMap) => {
      if (!code) return;
      setMapSaving(true);
      try {
        const saved = await roomsApi.saveRoomMap(
          code,
          mapVersionRef.current,
          next
        );
        mapVersionRef.current = saved.version;
        setMap(saved.map);
        setError(null);
      } catch (saveError) {
        setError(messageOf(saveError));
        try {
          const latest = await roomsApi.getRoomMap(code, -1);
          if (latest) {
            mapVersionRef.current = latest.version;
            setMap(latest.map);
          }
        } catch {
          // mantém o mapa local; o polling tenta de novo
        }
      } finally {
        setMapSaving(false);
      }
    },
    [code]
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
    live,
    map,
    mapSaving,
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
    saveMap,
    close,
  };
}
