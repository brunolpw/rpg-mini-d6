import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import {
  createNpcShop,
  deleteNpcShop,
  getNpcShops,
  setNpcShopVisibility,
  updateNpcShop,
  type NpcShop,
  type NpcShopInput,
  type NpcShopPayload,
} from '../../api/npcShops';
import type { Character } from '../sheet/model';
import {
  loadCampaignCatalog,
  type CatalogEntry,
} from '../../utils/npcShopCatalog';
import { readLocalCharacter } from '../../utils/sheetShop';
import { SHEETS_CHANGED_EVENT } from '../../utils/sheetStorage';
import { ShopEditor } from './npcShops/ShopEditor';
import { ShopStorefront } from './npcShops/ShopStorefront';
import { shopErrorMessage } from './npcShops/helpers';

interface NpcShopsModalProps {
  code: string;
  isGm: boolean;
  canPlay: boolean;
  myCharacterId: string | null;
  myCharacterName: string | null;
  refreshKey: number;
  onClose: () => void;
}

export function NpcShopsModal({
  code,
  isGm,
  canPlay,
  myCharacterId,
  myCharacterName,
  refreshKey,
  onClose,
}: NpcShopsModalProps) {
  const [payload, setPayload] = useState<NpcShopPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ shop: NpcShop | null } | null>(
    null
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<CatalogEntry[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogWarning, setCatalogWarning] = useState<string | null>(null);
  const [localSheet, setLocalSheet] = useState<Character | null>(() =>
    myCharacterId ? readLocalCharacter(myCharacterId) : null
  );

  const refresh = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const next = await getNpcShops(code);
        setPayload(next);
        setError(null);
      } catch (loadError) {
        setError(
          shopErrorMessage(
            loadError,
            'Não foi possível carregar as lojas dos NPCs.'
          )
        );
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [code]
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (refreshKey <= 0) return;
    void refresh(true);
  }, [refreshKey, refresh]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void refresh(true);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    if (!isGm) return;
    let cancelled = false;
    setCatalogLoading(true);
    void loadCampaignCatalog()
      .then((result) => {
        if (cancelled) return;
        setCatalog(result.entries);
        setCatalogWarning(result.warning);
      })
      .catch(() => {
        if (cancelled) return;
        setCatalogWarning('Não foi possível carregar o catálogo geral.');
      })
      .finally(() => {
        if (!cancelled) setCatalogLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isGm]);

  useEffect(() => {
    const update = () => {
      setLocalSheet(
        myCharacterId ? readLocalCharacter(myCharacterId) : null
      );
    };
    update();
    window.addEventListener(SHEETS_CHANGED_EVENT, update);
    return () => window.removeEventListener(SHEETS_CHANGED_EVENT, update);
  }, [myCharacterId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (editing) {
        setEditing(null);
        return;
      }
      if (selectedShopId) {
        setSelectedShopId(null);
        return;
      }
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editing, selectedShopId, onClose]);

  const shops = useMemo(() => payload?.shops ?? [], [payload]);

  useEffect(() => {
    if (!payload || !selectedShopId) return;
    if (!payload.shops.some((shop) => shop.id === selectedShopId)) {
      setSelectedShopId(null);
    }
  }, [payload, selectedShopId]);

  const selectedShop = useMemo(
    () => shops.find((shop) => shop.id === selectedShopId) ?? null,
    [shops, selectedShopId]
  );

  const groupedShops = useMemo(() => {
    const groups: Array<{ location: string; shops: NpcShop[] }> = [];
    for (const shop of shops) {
      const location = shop.location.trim() || 'Sem local';
      let group = groups.find((entry) => entry.location === location);
      if (!group) {
        group = { location, shops: [] };
        groups.push(group);
      }
      group.shops.push(shop);
    }
    return groups;
  }, [shops]);

  const locations = useMemo(
    () =>
      Array.from(
        new Set(
          shops
            .map((shop) => shop.location.trim())
            .filter((location) => location.length > 0)
        )
      ),
    [shops]
  );

  const openEditor = (shop: NpcShop | null) => {
    setError(null);
    setNotice(null);
    setEditing({ shop });
  };

  const handleSave = async (input: NpcShopInput, shop: NpcShop | null) => {
    const saved = shop
      ? await updateNpcShop(code, shop.id, input, shop.version)
      : await createNpcShop(code, input);
    await refresh(true);
    setEditing(null);
    setNotice(
      shop
        ? `Loja "${saved.shop.name}" atualizada.`
        : `Loja "${saved.shop.name}" criada.`
    );
  };

  const handleToggleVisibility = async (shop: NpcShop) => {
    if (busyId) return;
    setBusyId(`visibility:${shop.id}`);
    setNotice(null);
    setError(null);
    try {
      const result = await setNpcShopVisibility(
        code,
        shop.id,
        !shop.visible
      );
      await refresh(true);
      setNotice(
        result.shop.visible
          ? `Loja "${shop.name}" visível para os jogadores.`
          : `Loja "${shop.name}" ocultada dos jogadores.`
      );
    } catch (toggleError) {
      setError(
        shopErrorMessage(
          toggleError,
          'Não foi possível mudar a visibilidade da loja.'
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (shop: NpcShop) => {
    if (busyId) return;
    if (
      !window.confirm(
        `Excluir a loja "${shop.name}" de ${shop.npcName}? Esta ação não pode ser desfeita.`
      )
    ) {
      return;
    }
    setBusyId(`delete:${shop.id}`);
    setNotice(null);
    setError(null);
    try {
      await deleteNpcShop(code, shop.id);
      if (selectedShopId === shop.id) setSelectedShopId(null);
      await refresh(true);
      setNotice(`Loja "${shop.name}" excluída.`);
    } catch (deleteError) {
      setError(
        shopErrorMessage(deleteError, 'Não foi possível excluir a loja.')
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/85 px-3 py-8 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-100">
              <Store className="h-5 w-5 text-amber-400" />
              Lojas dos NPCs
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Lojas preparadas pelo mestre da mesa, com estoque, preços e
              visibilidade por NPC.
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

        {error && (
          <p className="mt-3 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
            {error}
          </p>
        )}
        {notice && (
          <p className="mt-3 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-200">
            {notice}
          </p>
        )}

        {editing ? (
          <ShopEditor
            shop={editing.shop}
            catalog={catalog}
            catalogLoading={catalogLoading}
            catalogWarning={catalogWarning}
            locations={locations}
            onCancel={() => setEditing(null)}
            onSave={(input) => handleSave(input, editing.shop)}
          />
        ) : !payload && loading ? (
          <p className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando lojas…
          </p>
        ) : !payload ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-800 px-4 py-8 text-center">
            <p className="text-sm text-slate-400">
              Não foi possível carregar as lojas.
            </p>
            <button
              type="button"
              onClick={() => void refresh()}
              className="mt-3 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Tentar novamente
            </button>
          </div>
        ) : selectedShop ? (
          <ShopStorefront
            code={code}
            shop={selectedShop}
            isGm={isGm}
            canPlay={canPlay}
            myCharacterId={myCharacterId}
            myCharacterName={myCharacterName}
            localSheet={localSheet}
            onBack={() => setSelectedShopId(null)}
            onRefresh={() => refresh(true)}
          />
        ) : isGm ? (
          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-400">
                {shops.length} loja(s) na mesa ·{' '}
                {shops.filter((shop) => shop.visible).length} visível(is)
                para jogadores
              </p>
              <button
                type="button"
                onClick={() => openEditor(null)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-500"
              >
                <Plus className="h-3.5 w-3.5" />
                Nova loja
              </button>
            </div>

            {shops.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-800 px-4 py-8 text-center">
                <Store className="mx-auto h-7 w-7 text-slate-600" />
                <p className="mt-2 text-sm text-slate-400">
                  Nenhuma loja criada ainda.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Crie a primeira loja de NPC, escolha os itens do catálogo e
                  publique quando estiver pronta.
                </p>
              </div>
            ) : (
              <ul className="mt-3 space-y-2">
                {shops.map((shop) => {
                  const toggling = busyId === `visibility:${shop.id}`;
                  const deleting = busyId === `delete:${shop.id}`;
                  return (
                    <li
                      key={shop.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/50 p-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-slate-100">
                              {shop.name}
                            </p>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                shop.visible
                                  ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                                  : 'border-slate-700 bg-slate-800/60 text-slate-400'
                              }`}
                            >
                              {shop.visible ? 'Visível' : 'Oculta'}
                            </span>
                            {!shop.buysItems && (
                              <span className="rounded-full border border-slate-700 px-2 py-0.5 text-[10px] text-slate-400">
                                Não compra itens
                              </span>
                            )}
                          </div>
                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                            <span>
                              NPC:{' '}
                              <strong className="text-slate-200">
                                {shop.npcName}
                              </strong>
                            </span>
                            {shop.location && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {shop.location}
                              </span>
                            )}
                            <span>· {shop.items.length} item(ns)</span>
                          </p>
                          {shop.description && (
                            <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                              {shop.description}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedShopId(shop.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800"
                          >
                            <Eye className="h-3 w-3" />
                            Abrir
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditor(shop)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800"
                          >
                            <Pencil className="h-3 w-3" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleVisibility(shop)}
                            disabled={Boolean(busyId)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold disabled:opacity-50 ${
                              shop.visible
                                ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                                : 'border-amber-500/40 bg-amber-950/30 text-amber-200 hover:bg-amber-950/50'
                            }`}
                          >
                            {toggling ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : shop.visible ? (
                              <EyeOff className="h-3 w-3" />
                            ) : (
                              <Eye className="h-3 w-3" />
                            )}
                            {shop.visible ? 'Ocultar' : 'Publicar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(shop)}
                            disabled={Boolean(busyId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-950/40 disabled:opacity-50"
                            aria-label={`Excluir loja ${shop.name}`}
                          >
                            {deleting ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : (
          <div className="mt-4">
            {shops.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 px-4 py-8 text-center">
                <Store className="mx-auto h-7 w-7 text-slate-600" />
                <p className="mt-2 text-sm text-slate-400">
                  Nenhuma loja disponível nesta mesa agora.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  O mestre publica as lojas conforme a aventura avança.
                </p>
              </div>
            ) : (
              groupedShops.map((group) => (
                <section key={group.location} className="mt-4 first:mt-0">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-amber-400" />
                    {group.location}
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                      {group.shops.length}
                    </span>
                  </h3>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {group.shops.map((shop) => (
                      <button
                        key={shop.id}
                        type="button"
                        onClick={() => setSelectedShopId(shop.id)}
                        className="rounded-xl border border-slate-800 bg-slate-950/50 p-3 text-left transition-colors hover:border-amber-500/40 hover:bg-slate-950/80"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
                              <Store className="h-4 w-4 shrink-0 text-amber-400" />
                              <span className="truncate">{shop.name}</span>
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              NPC:{' '}
                              <strong className="text-slate-200">
                                {shop.npcName}
                              </strong>{' '}
                              · {shop.items.length} item(ns)
                            </p>
                            {shop.description && (
                              <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                                {shop.description}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 text-[10px] font-semibold text-amber-300">
                            Abrir →
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
