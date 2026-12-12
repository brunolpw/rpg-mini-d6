import { useEffect, useState } from 'react';
import { DoorOpen, Loader2, Plus, ShieldCheck, Users } from 'lucide-react';
import * as roomsApi from '../../api/rooms';
import type { ArchivedRoom, RoomSummary } from '../../api/rooms';
import { ApiError } from '../../api/http';

interface RoomLobbyProps {
  onOpen: (code: string) => void;
  onOpenArchive: (code: string) => void;
}

function messageOf(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return 'Não foi possível concluir. Tente novamente.';
}

export function RoomLobby({ onOpen, onOpenArchive }: RoomLobbyProps) {
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [archived, setArchived] = useState<ArchivedRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [newName, setNewName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [joinCode, setJoinCode] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [spectator, setSpectator] = useState(false);

  const refresh = async () => {
    try {
      const [active, closed] = await Promise.all([
        roomsApi.listRooms(),
        roomsApi.listArchivedRooms(),
      ]);
      setRooms(active.rooms);
      setArchived(closed.rooms);
      setError(null);
    } catch (loadError) {
      setError(messageOf(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await roomsApi.createRoom(
        newName.trim(),
        showPassword ? newPassword : undefined
      );
      onOpen(response.room.code);
    } catch (createError) {
      setError(messageOf(createError));
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await roomsApi.joinRoom(
        joinCode.trim().toUpperCase(),
        joinPassword || undefined,
        spectator
      );
      onOpen(response.room.code);
    } catch (joinError) {
      setError(messageOf(joinError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex items-center gap-2">
        <Users className="h-5 w-5 text-indigo-400" />
        <h2 className="text-lg font-bold text-slate-100">Mesas de jogo</h2>
      </div>
      <p className="mt-1 text-sm text-slate-400">
        Crie uma mesa, compartilhe o código com o grupo e acompanhe as fichas em
        tempo real.
      </p>

      {error && (
        <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-sm text-rose-200">
          {error}
        </p>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
            <Plus className="h-4 w-4 text-emerald-400" />
            Criar mesa
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Você entra como mestre e recebe um código de convite.
          </p>

          <label className="mt-4 block">
            <span className="mb-1 block text-xs font-medium text-slate-300">
              Nome da mesa
            </span>
            <input
              type="text"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              required
              minLength={2}
              maxLength={60}
              placeholder="A Cripta de Valdora"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
            />
          </label>

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {showPassword ? 'Remover senha da sala' : 'Proteger com senha'}
          </button>

          {showPassword && (
            <input
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              minLength={4}
              maxLength={64}
              placeholder="Senha da sala (opcional)"
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
            />
          )}

          <button
            type="submit"
            disabled={busy || newName.trim().length < 2}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Criar mesa
          </button>
        </form>

        <form
          onSubmit={handleJoin}
          className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
            <DoorOpen className="h-4 w-4 text-sky-400" />
            Entrar com código
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Recebeu um código de 6 caracteres do mestre? Use aqui.
          </p>

          <label className="mt-4 block">
            <span className="mb-1 block text-xs font-medium text-slate-300">
              Código da mesa
            </span>
            <input
              type="text"
              value={joinCode}
              onChange={(event) =>
                setJoinCode(
                  event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
                )
              }
              required
              maxLength={6}
              placeholder="ABC123"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 font-mono text-base tracking-[0.25em] text-slate-100 uppercase outline-none placeholder:text-slate-600 focus:border-indigo-500"
            />
          </label>

          <input
            type="password"
            value={joinPassword}
            onChange={(event) => setJoinPassword(event.target.value)}
            placeholder="Senha da sala (se houver)"
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
          />

          <label className="mt-3 flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={spectator}
              onChange={(event) => setSpectator(event.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-800"
            />
            Entrar só para assistir
          </label>

          <button
            type="submit"
            disabled={busy || joinCode.length !== 6}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <DoorOpen className="h-4 w-4" />}
            Entrar na mesa
          </button>
        </form>
      </div>

      <h3 className="mt-8 text-sm font-bold text-slate-100">Minhas mesas</h3>
      {loading ? (
        <p className="mt-3 text-sm text-slate-400">Carregando…</p>
      ) : rooms.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-slate-800 px-4 py-6 text-center text-sm text-slate-500">
          Você ainda não participa de nenhuma mesa.
        </p>
      ) : (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {rooms.map((room) => (
            <li key={room.id}>
              <button
                type="button"
                onClick={() => onOpen(room.code)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-left transition-colors hover:border-indigo-600/60 hover:bg-slate-900"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-100">
                    {room.name}
                  </span>
                  <span className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono tracking-wider">{room.code}</span>
                    <span>·</span>
                    <span>{room.onlineCount} online</span>
                    <span>·</span>
                    <span>
                      {room.role === 'gm'
                        ? 'mestre'
                        : room.role === 'spectator'
                          ? 'assistindo'
                          : 'jogador'}
                    </span>
                    {room.isActive && (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                        ativa
                      </span>
                    )}
                  </span>
                </span>
                <DoorOpen className="h-4 w-4 shrink-0 text-slate-500" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {archived.length > 0 && (
        <>
          <h3 className="mt-8 text-sm font-bold text-slate-100">
            Mesas encerradas
          </h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {archived.map((room) => (
              <li key={room.code}>
                <button
                  type="button"
                  onClick={() => onOpenArchive(room.code)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3 text-left transition-colors hover:border-slate-700 hover:bg-slate-900"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-300">
                      {room.name}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tracking-wider">
                        {room.code}
                      </span>
                      <span>·</span>
                      <span>
                        encerrada em{' '}
                        {new Date(room.closedAt).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                        })}
                      </span>
                      {room.roster.length > 0 && (
                        <>
                          <span>·</span>
                          <span>{room.roster.length} ficha(s)</span>
                        </>
                      )}
                    </span>
                  </span>
                  <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    histórico
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
