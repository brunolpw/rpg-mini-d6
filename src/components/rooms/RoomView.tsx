import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Dices,
  Loader2,
  LogOut,
  Send,
  ShieldAlert,
  ShoppingBag,
  Store,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import type { Account } from '../../api/types';
import { ApiError } from '../../api/http';
import { joinRoom, leaveRoom, type RoomEvent } from '../../api/rooms';
import { useRoom } from '../../hooks/useRoom';
import { readSheets } from '../../utils/sheetStorage';
import { copyTextToClipboard } from '../../utils/clipboard';
import { PartyPanel } from './PartyPanel';
import { InitiativeTracker } from './InitiativeTracker';
import { RollLog } from './RollLog';
import { RoomMap } from './RoomMap';
import { CharacterSheetPreview } from './CharacterSheetPreview';
import { NpcShopsModal } from './NpcShopsModal';
import { ShopModal } from './ShopModal';
import type { DiceStageRoll } from './RoomDiceStage';

const RoomDiceStage = lazy(() => import('./RoomDiceStage'));

function toDiceStage(event: RoomEvent): DiceStageRoll | null {
  const payload = event.payload ?? {};
  const dice = Array.isArray(payload.dice)
    ? payload.dice.filter((value): value is number => typeof value === 'number')
    : [];
  if (dice.length === 0) return null;

  const kept = Array.isArray(payload.kept)
    ? payload.kept.filter((value): value is number => typeof value === 'number')
    : dice;

  return {
    id: String(event.seq),
    actor: typeof payload.actor === 'string' ? payload.actor : 'Alguém',
    mode: typeof payload.mode === 'string' ? payload.mode : '3d6',
    dice,
    kept,
    dropped:
      typeof payload.dropped === 'number' ? payload.dropped : undefined,
    total: Number(payload.total) || 0,
    tag: typeof payload.tag === 'string' ? payload.tag : null,
    tagKind: typeof payload.tagKind === 'string' ? payload.tagKind : null,
  };
}

interface RoomViewProps {
  code: string;
  account: Account;
  onExit: () => void;
}

const MODES = [
  { id: '3d6', label: '3d6' },
  { id: 'adv', label: 'Vantagem' },
  { id: 'dis', label: 'Desvantagem' },
  { id: '1d6', label: '1d6' },
  { id: '1d3', label: '1d3' },
] as const;

type Mode = (typeof MODES)[number]['id'];

function JoinPrompt({ code, onExit }: { code: string; onExit: () => void }) {
  const [password, setPassword] = useState('');
  const [asSpectator, setAsSpectator] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await joinRoom(code, password || undefined, asSpectator);
      window.location.assign(`/?room=${code}`);
    } catch (joinError) {
      setError(
        joinError instanceof ApiError
          ? joinError.message
          : 'Não foi possível entrar na mesa.'
      );
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <form
        onSubmit={submit}
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-indigo-400" />
          <h2 className="text-lg font-bold text-slate-100">Entrar na mesa</h2>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Você foi convidado para a mesa{' '}
          <span className="font-mono tracking-wider text-slate-200">{code}</span>
          .
        </p>

        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Senha da sala (se houver)"
          className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
        />

        <label className="mt-3 flex items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={asSpectator}
            onChange={(event) => setAsSpectator(event.target.checked)}
            className="h-4 w-4 rounded border-slate-600 bg-slate-800"
          />
          Entrar só para assistir
        </label>

        {error && (
          <p className="mt-3 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
            {error}
          </p>
        )}

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onExit}
            className="flex-1 rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800"
          >
            Voltar
          </button>
          <button
            type="submit"
            disabled={busy}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            Entrar
          </button>
        </div>
      </form>
    </div>
  );
}

export function RoomView({ code, account, onExit }: RoomViewProps) {
  const [nonce, setNonce] = useState(0);
  const room = useRoom(code, account, nonce);
  const [mode, setMode] = useState<Mode>('3d6');
  const [modifier, setModifier] = useState(0);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [closing, setClosing] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [shareFull, setShareFull] = useState(false);
  const [preview, setPreview] = useState<{ id: string; name: string } | null>(
    null
  );
  const [shopOpen, setShopOpen] = useState(false);
  const [npcShopsOpen, setNpcShopsOpen] = useState(false);
  const [diceStage, setDiceStage] = useState<DiceStageRoll | null>(null);
  const lastRollSeqRef = useRef<number | null>(null);
  const bootstrappedRollRef = useRef(false);

  useEffect(() => {
    bootstrappedRollRef.current = false;
    lastRollSeqRef.current = null;
  }, [code]);

  useEffect(() => {
    if (!room.room) return;
    const rolls = room.events.filter((event) => event.kind === 'roll');
    const latest = rolls[rolls.length - 1];
    const latestSeq = latest?.seq ?? 0;

    if (!bootstrappedRollRef.current) {
      bootstrappedRollRef.current = true;
      lastRollSeqRef.current = latestSeq;
      return;
    }
    if (latestSeq === lastRollSeqRef.current) return;
    lastRollSeqRef.current = latestSeq;
    if (!latest) return;
    const stage = toDiceStage(latest);
    if (stage) setDiceStage(stage);
  }, [room.room, room.events]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void import('./RoomDiceStage');
    }, 800);
    return () => window.clearTimeout(timer);
  }, []);

  const sheets = useMemo(() => readSheets(), []);
  const [sheetId, setSheetId] = useState(() => sheets[0]?.id ?? '');

  const state = room.state;
  const roster = state?.roster ?? {};
  const combat =
    state?.combat ?? { active: false, round: 1, turnIndex: 0, order: [] };
  const myEntry = Object.entries(roster).find(
    ([, entry]) => entry.accountId === account.id
  );
  const role = room.room?.role;
  const isGm = role === 'gm';
  const canPlay = role === 'player' || role === 'gm';
  const npcShopRefreshKey = useMemo(
    () =>
      room.events.reduce(
        (latest, event) =>
          event.kind === 'npc-shop' ? Math.max(latest, event.seq) : latest,
        0
      ),
    [room.events]
  );

  const shareModeRef = useRef(false);
  const refreshedRef = useRef<string | null>(null);

  useEffect(() => {
    if (myEntry) shareModeRef.current = myEntry[1].shareMode === 'full';
  }, [myEntry]);

  // Ao entrar na mesa, republica o personagem para trazer a ficha atual.
  useEffect(() => {
    if (!myEntry || !canPlay) return;
    if (refreshedRef.current === myEntry[0]) return;
    refreshedRef.current = myEntry[0];
    void room.publish(myEntry[0], myEntry[1].shareMode === 'full');
  }, [myEntry?.[0], canPlay, room.publish]);

  // Edições na ficha enquanto está na mesa sobem para o roster.
  useEffect(() => {
    const characterId = myEntry?.[0];
    if (!characterId) return;
    let timer: number | undefined;

    const handler = (event: Event) => {
      const detail = (
        event as CustomEvent<{ sheets?: Array<{ id: string }> }>
      ).detail;
      if (!detail?.sheets?.some((sheet) => sheet.id === characterId)) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        void room.publish(characterId, shareModeRef.current);
      }, 1500);
    };

    window.addEventListener('mini-d6:sheets-changed', handler);
    return () => {
      window.removeEventListener('mini-d6:sheets-changed', handler);
      window.clearTimeout(timer);
    };
  }, [myEntry?.[0], room.publish]);

  const switchRoom = async () => {
    if (switching) return;
    setSwitching(true);
    try {
      if (room.activeRoom) await leaveRoom(room.activeRoom.code);
      setNonce((value) => value + 1);
    } finally {
      setSwitching(false);
    }
  };

  if (!room.room && room.errorCode === 'not_a_member') {
    return <JoinPrompt code={code} onExit={onExit} />;
  }

  if (!room.room && room.errorCode === 'active_elsewhere') {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-amber-500/40 bg-amber-950/20 p-6 text-center">
          <h2 className="text-lg font-bold text-amber-100">
            Você já está em uma mesa
          </h2>
          <p className="mt-2 text-sm text-amber-100/90">{room.error}</p>
          {room.activeRoom && (
            <p className="mt-2 text-xs text-amber-200/80">
              Mesa ativa:{' '}
              <strong className="text-amber-100">{room.activeRoom.name}</strong>{' '}
              <span className="font-mono">({room.activeRoom.code})</span>
            </p>
          )}
          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => void switchRoom()}
              disabled={switching}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-700 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-60"
            >
              {switching && <Loader2 className="h-4 w-4 animate-spin" />}
              Trocar para esta mesa
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800"
            >
              Voltar para as mesas
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (room.loading && !room.room) {
    return (
      <p className="mx-auto max-w-md px-4 py-16 text-center text-sm text-slate-400">
        Entrando na mesa…
      </p>
    );
  }

  if (!room.room) {
    const closed = room.errorCode === 'room_closed';
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
          {room.error ?? 'Mesa não encontrada.'}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {closed && (
            <button
              type="button"
              onClick={() =>
                window.location.assign(
                  `${window.location.origin}/?archive=${code}`
                )
              }
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Ver histórico da mesa
            </button>
          )}
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para as mesas
          </button>
        </div>
      </div>
    );
  }

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(
      `${window.location.origin}/?room=${code}`
    );
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = async () => {
    if (!window.confirm('Encerrar a mesa para todos os participantes?')) return;
    setClosing(true);
    try {
      await room.close();
      onExit();
    } finally {
      setClosing(false);
    }
  };

  const handleChat = async (event: React.FormEvent) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    setMessage('');
    await room.chat(text);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-lg font-bold text-slate-100">
              {room.room.name}
            </h2>
            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs tracking-[0.2em] text-slate-300">
              {room.room.code}
            </span>
            <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-300">
              {role === 'gm'
                ? 'mestre'
                : role === 'spectator'
                  ? 'assistindo'
                  : 'jogador'}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                room.live === 'open'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : room.live === 'connecting'
                    ? 'bg-amber-500/15 text-amber-300'
                    : 'bg-slate-800 text-slate-400'
              }`}
              title={
                room.live === 'open'
                  ? 'Atualizações em tempo real'
                  : room.live === 'connecting'
                    ? 'Conectando ao tempo real'
                    : 'Usando polling (atualiza a cada 4 s)'
              }
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  room.live === 'open'
                    ? 'bg-emerald-400'
                    : room.live === 'connecting'
                      ? 'animate-pulse bg-amber-400'
                      : 'bg-slate-500'
                }`}
              />
              {room.live === 'open'
                ? 'ao vivo'
                : room.live === 'connecting'
                  ? 'conectando'
                  : 'polling'}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-2 text-xs text-slate-400">
            <Users className="h-3.5 w-3.5" />
            {room.online.length} online · {room.members.length} na mesa
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Link copiado' : 'Copiar convite'}
          </button>
          {isGm && (
            <button
              type="button"
              onClick={handleClose}
              disabled={closing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/30 px-2.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-950/60 disabled:opacity-60"
            >
              {closing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              Encerrar
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              void leaveRoom(code).finally(onExit);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </div>
      </div>

      {room.error && (
        <p className="mt-3 rounded-lg border border-amber-500/40 bg-amber-950/30 px-3 py-2 text-xs text-amber-200">
          {room.error}
        </p>
      )}

      {!canPlay && (
        <p className="mt-3 flex items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-950/30 px-3 py-2 text-xs text-sky-200">
          <ShieldAlert className="h-3.5 w-3.5" />
          Você está assistindo. Só jogadores e o mestre podem rolar dados e
          alterar fichas.
        </p>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <RoomMap
            map={room.map}
            isGm={isGm}
            saving={room.mapSaving}
            roster={roster}
            onSave={room.saveMap}
          />

          <section>
            <h3 className="mb-2 text-sm font-bold text-slate-100">Grupo</h3>
            <PartyPanel
              roster={roster}
              combat={combat}
              accountId={account.id}
              isGm={isGm}
              onDamage={(characterId, payload) =>
                void room.damage({ characterId, ...payload })
              }
              onOpenSheet={(characterId) =>
                setPreview({
                  id: characterId,
                  name: roster[characterId]?.name ?? 'Ficha',
                })
              }
            />
          </section>

          <section>
            <h3 className="mb-2 text-sm font-bold text-slate-100">
              Rolagens e conversa
            </h3>
            <RollLog
              events={room.events}
              roster={roster}
              onReplay={(event) => {
                const stage = toDiceStage(event);
                if (stage) setDiceStage(stage);
              }}
            />
            <form onSubmit={handleChat} className="mt-3 flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={500}
                disabled={!canPlay}
                placeholder={
                  canPlay ? 'Mensagem para a mesa…' : 'Convidados não podem falar'
                }
                className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!canPlay || !message.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                Enviar
              </button>
            </form>
          </section>
        </div>

        <div className="space-y-4">
          <InitiativeTracker
            combat={combat}
            roster={roster}
            isGm={isGm}
            onAction={(action) => void room.initiative(action)}
          />

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
              <Dices className="h-4 w-4 text-indigo-400" />
              Rolar na mesa
            </h3>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {MODES.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMode(option.id)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                    mode === option.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <label className="text-xs text-slate-400" htmlFor="room-modifier">
                Modificador
              </label>
              <input
                id="room-modifier"
                type="number"
                min={-50}
                max={50}
                value={modifier}
                onChange={(event) =>
                  setModifier(
                    Math.max(-50, Math.min(50, Number(event.target.value) || 0))
                  )
                }
                className="w-20 rounded-md border border-slate-700 bg-slate-950/60 px-2 py-1 text-sm text-slate-100 outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="button"
              disabled={!canPlay}
              onClick={() => void room.roll(mode, modifier, myEntry?.[0])}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Dices className="h-4 w-4" />
              Rolar {mode}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
              <Store className="h-4 w-4 text-amber-400" />
              Lojas dos NPCs
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {isGm
                ? 'Crie lojas, escolha itens, preços, estoque e publique para os jogadores.'
                : 'Lojas liberadas pelo mestre, com estoque, compra e venda.'}
            </p>
            <button
              type="button"
              onClick={() => setNpcShopsOpen(true)}
              className="mt-3 w-full rounded-lg bg-amber-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-500"
            >
              {isGm ? 'Gerenciar lojas' : 'Abrir lojas'}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
              <ShoppingBag className="h-4 w-4 text-amber-400" />
              Loja da campanha
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Itens e monstros públicos criados por outros aventureiros.
            </p>
            <button
              type="button"
              onClick={() => setShopOpen(true)}
              className="mt-3 w-full rounded-lg bg-amber-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-500"
            >
              Abrir loja
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="text-sm font-bold text-slate-100">Minha ficha</h3>
            {myEntry ? (
              <>
                <p className="mt-2 text-sm text-slate-200">{myEntry[1].name}</p>
                <label className="mt-2 flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={myEntry[1].shareMode === 'full'}
                    disabled={!canPlay}
                    onChange={(event) =>
                      void room.publish(myEntry[0], event.target.checked)
                    }
                    className="h-4 w-4 rounded border-slate-600 bg-slate-800"
                  />
                  Compartilhar ficha completa
                </label>
                <p className="mt-1 text-[11px] text-slate-500">
                  Sem isso, a mesa vê apenas o resumo.
                </p>
                <button
                  type="button"
                  onClick={() => void room.unpublish()}
                  className="mt-2 w-full rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Remover da mesa
                </button>
              </>
            ) : sheets.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">
                Você ainda não tem fichas. Crie uma na aba “Ficha de
                Personagem”.
              </p>
            ) : (
              <>
                <select
                  value={sheetId}
                  onChange={(event) => setSheetId(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950/60 px-2 py-1.5 text-sm text-slate-100 outline-none focus:border-indigo-500"
                >
                  {sheets.map((sheet) => (
                    <option key={sheet.id} value={sheet.id}>
                      {sheet.name}
                    </option>
                  ))}
                </select>
                <label className="mt-2 flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={shareFull}
                    onChange={(event) => setShareFull(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-600 bg-slate-800"
                  />
                  Compartilhar ficha completa
                </label>
                <button
                  type="button"
                  disabled={!canPlay || !sheetId}
                  onClick={() => void room.publish(sheetId, shareFull)}
                  className="mt-2 w-full rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Publicar na mesa
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {shopOpen && (
        <ShopModal
          code={code}
          isGm={isGm}
          canPlay={canPlay}
          myCharacterId={myEntry?.[0] ?? null}
          myCharacterName={myEntry?.[1].name ?? null}
          onClose={() => setShopOpen(false)}
        />
      )}

      {npcShopsOpen && (
        <NpcShopsModal
          code={code}
          isGm={isGm}
          canPlay={canPlay}
          myCharacterId={myEntry?.[0] ?? null}
          myCharacterName={myEntry?.[1].name ?? null}
          refreshKey={npcShopRefreshKey}
          onClose={() => setNpcShopsOpen(false)}
        />
      )}

      {preview && (
        <CharacterSheetPreview
          code={code}
          characterId={preview.id}
          fallbackName={preview.name}
          onClose={() => setPreview(null)}
        />
      )}

      {diceStage && (
        <Suspense fallback={null}>
          <RoomDiceStage
            roll={diceStage}
            onClose={() => setDiceStage(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
