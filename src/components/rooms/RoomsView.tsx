import { useEffect, useState } from 'react';
import { LogIn, Users } from 'lucide-react';
import type { Account } from '../../api/types';
import { RoomLobby } from './RoomLobby';
import { RoomView } from './RoomView';
import { RoomArchiveView } from './RoomArchiveView';

interface RoomsViewProps {
  account: Account | null;
  loading: boolean;
  onRequireLogin: () => void;
}

function paramFromUrl(key: string): string | null {
  const value = new URLSearchParams(window.location.search).get(key);
  return value ? value.toUpperCase() : null;
}

export function RoomsView({ account, loading, onRequireLogin }: RoomsViewProps) {
  const [code, setCode] = useState<string | null>(() => paramFromUrl('room'));
  const [archiveCode, setArchiveCode] = useState<string | null>(() =>
    paramFromUrl('archive')
  );

  useEffect(() => {
    const onPopState = () => {
      setCode(paramFromUrl('room'));
      setArchiveCode(paramFromUrl('archive'));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openRoom = (nextCode: string) => {
    const normalized = nextCode.toUpperCase();
    const url = new URL(window.location.href);
    url.searchParams.set('room', normalized);
    url.searchParams.delete('archive');
    window.history.replaceState({}, '', url);
    setCode(normalized);
    setArchiveCode(null);
  };

  const openArchive = (nextCode: string) => {
    const normalized = nextCode.toUpperCase();
    const url = new URL(window.location.href);
    url.searchParams.set('archive', normalized);
    url.searchParams.delete('room');
    window.history.replaceState({}, '', url);
    setArchiveCode(normalized);
    setCode(null);
  };

  const exitRoom = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    url.searchParams.delete('archive');
    window.history.replaceState({}, '', url);
    setCode(null);
    setArchiveCode(null);
  };

  if (loading) {
    return (
      <p className="mx-auto max-w-md px-4 py-16 text-center text-sm text-slate-400">
        Carregando sua conta…
      </p>
    );
  }

  if (!account) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center">
          <Users className="mx-auto h-10 w-10 text-indigo-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-100">
            Mesas de jogo
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Entre na sua conta para criar uma mesa, convidar o grupo e rolar
            dados junto.
          </p>
          <button
            type="button"
            onClick={onRequireLogin}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
          >
            <LogIn className="h-4 w-4" />
            Entrar ou criar conta
          </button>
        </div>
      </div>
    );
  }

  if (archiveCode) {
    return <RoomArchiveView code={archiveCode} onExit={exitRoom} />;
  }

  if (code) {
    return <RoomView code={code} account={account} onExit={exitRoom} />;
  }

  return <RoomLobby onOpen={openRoom} onOpenArchive={openArchive} />;
}
