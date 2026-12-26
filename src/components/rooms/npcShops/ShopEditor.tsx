import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Loader2,
  Package,
  Plus,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  NpcShop,
  NpcShopInput,
  NpcShopItemInput,
} from '../../../api/npcShops';
import type { ItemCategory } from '../../../data/itemsData';
import {
  NPC_SHOP_MAX_ITEMS,
  defaultNpcShopSellPrice,
} from '../../../shared/npcShops';
import {
  SHOP_CATEGORIES,
  SHOP_CATEGORY_LABELS,
  itemInputFromCatalog,
  type CatalogEntry,
} from '../../../utils/npcShopCatalog';
import { catalogSourceLabel, shopErrorMessage } from './helpers';

interface ShopEditorProps {
  shop: NpcShop | null;
  catalog: CatalogEntry[];
  catalogLoading: boolean;
  catalogWarning: string | null;
  locations: string[];
  onCancel: () => void;
  onSave: (input: NpcShopInput) => Promise<void>;
}

export function ShopEditor({
  shop,
  catalog,
  catalogLoading,
  catalogWarning,
  locations,
  onCancel,
  onSave,
}: ShopEditorProps) {
  const [name, setName] = useState(shop?.name ?? '');
  const [npcName, setNpcName] = useState(shop?.npcName ?? '');
  const [location, setLocation] = useState(shop?.location ?? '');
  const [description, setDescription] = useState(shop?.description ?? '');
  const [visible, setVisible] = useState(shop?.visible ?? false);
  const [buysItems, setBuysItems] = useState(shop?.buysItems ?? true);
  const [items, setItems] = useState<NpcShopItemInput[]>(() =>
    shop ? shop.items.map((item) => ({ ...item })) : []
  );
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'todos' | ItemCategory>('todos');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredCatalog = useMemo(() => {
    const term = search.trim().toLowerCase();
    return catalog.filter((entry) => {
      if (category !== 'todos' && entry.category !== category) return false;
      if (!term) return true;
      return (
        entry.name.toLowerCase().includes(term) ||
        entry.effect.toLowerCase().includes(term) ||
        (entry.description ?? '').toLowerCase().includes(term) ||
        (entry.authorSignature ?? '').toLowerCase().includes(term)
      );
    });
  }, [catalog, search, category]);

  const shownCatalog = filteredCatalog.slice(0, 80);

  const alreadyAdded = (entry: CatalogEntry) =>
    items.some(
      (item) => item.source === entry.source && item.refId === entry.refId
    );

  const addCatalogItem = (entry: CatalogEntry) => {
    if (items.length >= NPC_SHOP_MAX_ITEMS || alreadyAdded(entry)) return;
    setItems((previous) => [...previous, itemInputFromCatalog(entry)]);
  };

  const updateItem = (
    index: number,
    patch: Partial<NpcShopItemInput>
  ) => {
    setItems((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item
      )
    );
  };

  const removeItem = (index: number) => {
    setItems((previous) =>
      previous.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!name.trim()) {
      setError('Dê um nome à loja.');
      return;
    }
    if (!npcName.trim()) {
      setError('Informe o nome do NPC.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: name.trim(),
        npcName: npcName.trim(),
        location: location.trim(),
        description: description.trim(),
        visible,
        buysItems,
        items,
      });
    } catch (saveError) {
      setError(
        shopErrorMessage(saveError, 'Não foi possível salvar a loja.')
      );
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-100">
            {shop ? 'Editar loja' : 'Nova loja de NPC'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Escolha os itens do catálogo geral e ajuste preços e estoque de
            cada um.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
          {error}
        </p>
      )}

      <div className="grid gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-3 sm:grid-cols-2">
        <label className="text-xs text-slate-300">
          NPC
          <input
            value={npcName}
            onChange={(event) => setNpcName(event.target.value)}
            maxLength={80}
            placeholder="Ex.: Fulano, o ferreiro"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
          />
        </label>
        <label className="text-xs text-slate-300">
          Nome da loja
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            placeholder="Ex.: Bazar do Fulano"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
          />
        </label>
        <label className="text-xs text-slate-300">
          Local / cidade
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            maxLength={80}
            list="npc-shop-locations"
            placeholder="Ex.: Cidade A"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
          />
          <datalist id="npc-shop-locations">
            {locations.map((suggestion) => (
              <option key={suggestion} value={suggestion} />
            ))}
          </datalist>
        </label>
        <label className="text-xs text-slate-300 sm:row-span-2">
          Descrição
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={600}
            rows={3}
            placeholder="O que os jogadores veem ao abrir a loja"
            className="mt-1 w-full resize-y rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
          />
        </label>
        <div className="flex flex-col gap-2 text-xs text-slate-300 sm:col-span-1">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={visible}
              onChange={(event) => setVisible(event.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-800"
            />
            Visível para jogadores
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={buysItems}
              onChange={(event) => setBuysItems(event.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-800"
            />
            Compra itens dos jogadores
          </label>
          <p className="text-[11px] text-slate-500">
            Lojas ocultas ficam só para o mestre, como rascunho.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
              <Package className="h-4 w-4 text-amber-400" />
              Itens da loja ({items.length}/{NPC_SHOP_MAX_ITEMS})
            </h4>
          </div>

          {items.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-slate-800 px-3 py-6 text-center text-xs text-slate-500">
              Nenhum item ainda. Adicione itens do catálogo ao lado.
            </p>
          ) : (
            <ul className="mt-3 max-h-[28rem] space-y-2 overflow-y-auto pr-1">
              {items.map((item, index) => (
                <li
                  key={item.id ?? `${item.source}-${item.refId}-${index}`}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-100">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        {SHOP_CATEGORY_LABELS[item.category]} · valor base{' '}
                        {item.basePrice} PO
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="shrink-0 rounded p-1 text-slate-500 hover:bg-rose-950/50 hover:text-rose-300"
                      aria-label={`Remover ${item.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <label className="text-[10px] text-slate-400">
                      Compra (PO)
                      <input
                        type="number"
                        min={0}
                        max={1000000}
                        step={1}
                        value={item.price}
                        onChange={(event) =>
                          updateItem(index, {
                            price: Math.max(
                              0,
                              Math.floor(Number(event.target.value) || 0)
                            ),
                          })
                        }
                        className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950/60 px-2 py-1 text-xs text-slate-100 outline-none focus:border-indigo-500"
                      />
                    </label>
                    <label className="text-[10px] text-slate-400">
                      Venda (PO)
                      <input
                        type="number"
                        min={0}
                        max={1000000}
                        step={1}
                        value={item.sellPrice}
                        onChange={(event) =>
                          updateItem(index, {
                            sellPrice: Math.max(
                              0,
                              Math.floor(Number(event.target.value) || 0)
                            ),
                          })
                        }
                        className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950/60 px-2 py-1 text-xs text-slate-100 outline-none focus:border-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(index, {
                            sellPrice: defaultNpcShopSellPrice(item.basePrice),
                          })
                        }
                        className="mt-1 text-[10px] text-slate-500 underline hover:text-amber-300"
                      >
                        Padrão 50% ({defaultNpcShopSellPrice(item.basePrice)})
                      </button>
                    </label>
                    <label className="text-[10px] text-slate-400">
                      Estoque
                      <input
                        type="number"
                        min={0}
                        max={9999}
                        step={1}
                        value={item.stock}
                        onChange={(event) =>
                          updateItem(index, {
                            stock: Math.max(
                              0,
                              Math.floor(Number(event.target.value) || 0)
                            ),
                          })
                        }
                        className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950/60 px-2 py-1 text-xs text-slate-100 outline-none focus:border-indigo-500"
                      />
                    </label>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
          <h4 className="text-sm font-bold text-slate-100">
            Catálogo geral da campanha
          </h4>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Itens oficiais, locais e criações públicas ou da sua conta.
          </p>

          {catalogWarning && (
            <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-950/20 px-2.5 py-1.5 text-[11px] text-amber-200">
              {catalogWarning}
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            <label className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar por nome ou efeito…"
                className="w-full rounded-lg border border-slate-700 bg-slate-950/60 py-1.5 pl-8 pr-2 text-xs text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
              />
            </label>
            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as 'todos' | ItemCategory)
              }
              className="rounded-lg border border-slate-700 bg-slate-950/60 px-2 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value="todos">Todas as categorias</option>
              {SHOP_CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {SHOP_CATEGORY_LABELS[option]}
                </option>
              ))}
            </select>
          </div>

          {catalogLoading ? (
            <p className="mt-5 flex items-center justify-center gap-2 py-4 text-xs text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Carregando catálogo…
            </p>
          ) : shownCatalog.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-slate-800 px-3 py-5 text-center text-xs text-slate-500">
              Nenhum item encontrado com esse filtro.
            </p>
          ) : (
            <>
              <ul className="mt-3 max-h-[24rem] space-y-1.5 overflow-y-auto pr-1">
                {shownCatalog.map((entry) => {
                  const added = alreadyAdded(entry);
                  const full = items.length >= NPC_SHOP_MAX_ITEMS;
                  return (
                    <li
                      key={entry.key}
                      className="flex items-start justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-900/50 px-2.5 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-100">
                          {entry.name}{' '}
                          <span className="font-normal text-slate-500">
                            · {entry.basePrice} PO
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-slate-500">
                          {SHOP_CATEGORY_LABELS[entry.category]} ·{' '}
                          {catalogSourceLabel(entry)}
                        </p>
                        {entry.effect && (
                          <p className="mt-0.5 line-clamp-2 text-[10px] text-slate-400">
                            {entry.effect}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={added || full}
                        onClick={() => addCatalogItem(entry)}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold ${
                          added
                            ? 'bg-emerald-950/40 text-emerald-300'
                            : 'bg-indigo-600 text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40'
                        }`}
                      >
                        {added ? 'Adicionado' : <><Plus className="h-3 w-3" /> Adicionar</>}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {filteredCatalog.length > shownCatalog.length && (
                <p className="mt-2 text-center text-[10px] text-slate-500">
                  Mostrando 80 de {filteredCatalog.length} itens. Refine a busca.
                </p>
              )}
            </>
          )}
        </section>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-800 pt-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-500 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          Salvar loja
        </button>
      </div>
    </form>
  );
}
