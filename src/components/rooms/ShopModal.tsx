import { useEffect, useState } from 'react';
import {
  Check,
  Loader2,
  Package,
  ShoppingBag,
  Skull,
  X,
} from 'lucide-react';
import { ApiError } from '../../api/http';
import {
  acquireCreation,
  getShop,
  updateShop,
  type ShopCreation,
  type ShopPayload,
} from '../../api/shop';
import { addCreationToBackpack } from '../../utils/backpack';

interface ShopModalProps {
  code: string;
  isGm: boolean;
  canPlay: boolean;
  myCharacterId: string | null;
  myCharacterName: string | null;
  onClose: () => void;
}

function messageOf(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return 'Não foi possível falar com a loja agora.';
}

function detailOf(creation: ShopCreation): string {
  const data = (creation.data ?? {}) as Record<string, unknown>;
  if (creation.kind === 'monster') {
    const type = typeof data.type === 'string' ? data.type : 'Monstro';
    const level = Number(data.level) || 1;
    return `${type} · Nv ${level}`;
  }
  const effect = typeof data.effect === 'string' ? data.effect : 'Sem efeito';
  const price = Number(data.price) || 0;
  return `${price} PO · ${effect}`;
}

export function ShopModal({
  code,
  isGm,
  canPlay,
  myCharacterId,
  myCharacterName,
  onClose,
}: ShopModalProps) {
  const [payload, setPayload] = useState<ShopPayload | null>(null);
  const [tab, setTab] = useState<'item' | 'monster'>('item');
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const refresh = async () => {
    try {
      const response = await getShop(code);
      setPayload(response);
      setError(null);
    } catch (loadError) {
      setError(messageOf(loadError));
    }
  };

  useEffect(() => {
    void refresh();
  }, [code]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSettings = async (patch: {
    enabled?: boolean;
    allowMonsters?: boolean;
  }) => {
    if (!payload || savingSettings) return;
    setSavingSettings(true);
    try {
      await updateShop(code, { ...payload.settings, ...patch });
      await refresh();
    } catch (settingsError) {
      setError(messageOf(settingsError));
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAcquire = async (creation: ShopCreation) => {
    if (!canPlay) {
      setError('Convidados não podem adicionar itens à campanha.');
      return;
    }
    if (creation.kind === 'item' && !myCharacterId) {
      setError('Publique um personagem na mesa para receber o item.');
      return;
    }

    setBusyId(creation.id);
    setError(null);
    try {
      const result = await acquireCreation(
        code,
        creation.id,
        creation.kind === 'item' ? myCharacterId ?? undefined : undefined
      );

      if (creation.kind === 'item' && myCharacterId) {
        addCreationToBackpack(myCharacterId, result.creation);
      }

      await refresh();
    } catch (acquireError) {
      setError(messageOf(acquireError));
    } finally {
      setBusyId(null);
    }
  };

  const items = payload?.items ?? [];
  const monsters = payload?.monsters ?? [];
  const list = tab === 'item' ? items : monsters;
  const enabled = payload?.settings.enabled ?? true;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/85 px-3 py-8 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-100">
              <ShoppingBag className="h-5 w-5 text-amber-400" />
              Loja da campanha
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Criações públicas de outros aventureiros, com a assinatura do
              autor. Importar é gratuito e fica registrado na mesa.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isGm && payload && (
          <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2 text-xs text-slate-300">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={payload.settings.enabled}
                disabled={savingSettings}
                onChange={(event) =>
                  void handleSettings({ enabled: event.target.checked })
                }
                className="h-4 w-4 rounded border-slate-600 bg-slate-800"
              />
              Loja ativa
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={payload.settings.allowMonsters}
                disabled={savingSettings || !payload.settings.enabled}
                onChange={(event) =>
                  void handleSettings({ allowMonsters: event.target.checked })
                }
                className="h-4 w-4 rounded border-slate-600 bg-slate-800"
              />
              Permitir monstros
            </label>
            {savingSettings && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />
            )}
          </div>
        )}

        {error && (
          <p className="mt-3 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
            {error}
          </p>
        )}

        {!payload ? (
          <p className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando loja…
          </p>
        ) : !enabled ? (
          <p className="mt-6 rounded-xl border border-dashed border-slate-800 px-4 py-8 text-center text-sm text-slate-500">
            A loja está desligada nesta mesa.
          </p>
        ) : (
          <>
            <div className="mt-4 flex gap-1.5">
              <button
                type="button"
                onClick={() => setTab('item')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  tab === 'item'
                    ? 'bg-amber-700 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Package className="h-3.5 w-3.5" />
                Itens ({items.length})
              </button>
              {payload.settings.allowMonsters && (
                <button
                  type="button"
                  onClick={() => setTab('monster')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    tab === 'monster'
                      ? 'bg-rose-700 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Skull className="h-3.5 w-3.5" />
                  Monstros ({monsters.length})
                </button>
              )}
            </div>

            {tab === 'item' && !myCharacterId && canPlay && (
              <p className="mt-3 rounded-lg border border-sky-500/30 bg-sky-950/30 px-3 py-2 text-xs text-sky-200">
                Publique um personagem na mesa para que os itens importados
                entrem na mochila dele.
              </p>
            )}

            {tab === 'item' && myCharacterId && myCharacterName && (
              <p className="mt-3 text-[11px] text-slate-500">
                Itens importados entram na mochila de{' '}
                <strong className="text-slate-300">{myCharacterName}</strong>.
              </p>
            )}

            {list.length === 0 ? (
              <p className="mt-5 rounded-xl border border-dashed border-slate-800 px-4 py-6 text-center text-sm text-slate-500">
                Nenhuma criação pública por aqui ainda.
              </p>
            ) : (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {list.map((creation) => (
                  <div
                    key={creation.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/50 p-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-slate-100">
                          {creation.name}
                        </p>
                        <span className="rounded border border-slate-600/60 bg-slate-800/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                          {creation.authorSignature}
                        </span>
                        {creation.visibility === 'private' && (
                          <span className="rounded border border-slate-700 px-1.5 py-0.5 text-[10px] text-slate-400">
                            sua, privada
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {detailOf(creation)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={
                        busyId === creation.id ||
                        creation.acquiredByMe ||
                        !canPlay ||
                        (creation.kind === 'item' && !myCharacterId)
                      }
                      onClick={() => void handleAcquire(creation)}
                      className={`mt-3 flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        creation.acquiredByMe
                          ? 'bg-emerald-950/40 text-emerald-300'
                          : 'bg-indigo-600 text-white hover:bg-indigo-500'
                      }`}
                    >
                      {busyId === creation.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : creation.acquiredByMe ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <PlusIcon />
                      )}
                      {creation.acquiredByMe
                        ? 'Na campanha'
                        : creation.kind === 'item'
                          ? 'Adicionar à mochila'
                          : 'Adicionar à mesa'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {payload.acquisitions.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-bold text-slate-100">
                  Já na campanha
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {payload.acquisitions.map((acquisition) => (
                    <li
                      key={`${acquisition.creationId}-${acquisition.acquiredByName}`}
                      className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-slate-800 bg-slate-950/40 px-3 py-1.5 text-xs text-slate-400"
                    >
                      <span className="font-semibold text-slate-200">
                        {acquisition.name}
                      </span>
                      <span className="font-mono text-[10px]">
                        {acquisition.authorSignature}
                      </span>
                      <span>·</span>
                      <span>{acquisition.acquiredByName}</span>
                      {acquisition.characterName && (
                        <>
                          <span>→</span>
                          <span>{acquisition.characterName}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function PlusIcon() {
  return <span className="text-sm leading-none">+</span>;
}
