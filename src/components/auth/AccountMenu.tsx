import { useEffect, useRef, useState } from 'react';
import {
  CloudOff,
  Loader2,
  LogOut,
  RefreshCw,
  User,
  UserRound,
} from 'lucide-react';
import type { Account } from '../../api/types';
import { useSyncStatus } from '../../hooks/useSyncStatus';
import { syncNow } from '../../utils/sheetSync';

interface AccountMenuProps {
  account: Account | null;
  loading: boolean;
  onLogin: () => void;
  onRegister: () => void;
  onLogout: () => void;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? '').join('') || '?';
}

function syncLabel(
  phase: string,
  pending: number,
  lastSyncAt: number | null
): string {
  if (phase === 'syncing') return 'Sincronizando…';
  if (phase === 'offline') return 'Offline';
  if (pending > 0) return `${pending} alteração(ões) pendente(s)`;
  if (lastSyncAt) {
    return `Sincronizado às ${new Date(lastSyncAt).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }
  return 'Tudo sincronizado';
}

export function AccountMenu({
  account,
  loading,
  onLogin,
  onRegister,
  onLogout,
}: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sync = useSyncStatus();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  if (loading) {
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/60">
        <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onLogin}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800"
        >
          <User className="h-4 w-4 text-emerald-300" />
          <span className="hidden sm:inline">Entrar</span>
        </button>
        <button
          type="button"
          onClick={onRegister}
          className="hidden shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 md:flex"
        >
          <UserRound className="h-4 w-4" />
          <span>Criar conta</span>
        </button>
      </div>
    );
  }

  const busy = sync.phase === 'syncing';
  const hasProblem = sync.phase === 'error' || sync.phase === 'offline';

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/60 px-2 py-1.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
          {initials(account.displayName)}
        </span>
        <span className="hidden max-w-[9rem] truncate sm:inline">
          {account.displayName}
        </span>
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${
            hasProblem
              ? 'bg-amber-400'
              : busy
                ? 'animate-pulse bg-sky-400'
                : 'bg-emerald-400'
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-64 rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-2xl"
        >
          <div className="px-2 py-1.5">
            <p className="truncate text-sm font-semibold text-slate-100">
              {account.displayName}
            </p>
            <p className="truncate text-xs text-slate-400">{account.email}</p>
          </div>

          <div className="my-1 border-t border-slate-800" />

          <div className="flex items-center gap-2 px-2 py-1.5 text-xs text-slate-400">
            {hasProblem ? (
              <CloudOff className="h-3.5 w-3.5 text-amber-400" />
            ) : busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            )}
            <span className="truncate">
              {sync.message ?? syncLabel(sync.phase, sync.pending, sync.lastSyncAt)}
            </span>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              void syncNow();
              setOpen(false);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-300 transition-colors hover:bg-slate-800"
          >
            <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />
            Sincronizar agora
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-rose-300 transition-colors hover:bg-rose-950/40"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        </div>
      )}
    </div>
  );
}
