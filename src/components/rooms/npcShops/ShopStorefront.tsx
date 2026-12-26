import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Loader2,
  MapPin,
  ShoppingBag,
  ShoppingCart,
  Store,
} from 'lucide-react';
import { buyFromNpcShop, sellToNpcShop, type NpcShop, type NpcShopItem } from '../../../api/npcShops';
import {
  NPC_SHOP_MAX_QTY,
} from '../../../shared/npcShops';
import type {
  Character,
  CharacterBackpackItem,
} from '../../sheet/model';
import {
  SHOP_CATEGORY_LABELS,
} from '../../../utils/npcShopCatalog';
import { buyOnLocalSheet, sellOnLocalSheet } from '../../../utils/sheetShop';
import {
  matchShopItemForStack,
  shopErrorMessage,
  shopItemToSheetInput,
} from './helpers';

interface ShopStorefrontProps {
  code: string;
  shop: NpcShop;
  isGm: boolean;
  canPlay: boolean;
  myCharacterId: string | null;
  myCharacterName: string | null;
  localSheet: Character | null;
  onBack: () => void;
  onRefresh: () => Promise<void>;
}

interface Feedback {
  tone: 'success' | 'error';
  text: string;
}

function sheetUpdateError(
  reason:
    | 'insufficient_gold'
    | 'invalid_qty'
    | 'not_found'
    | 'insufficient_qty'
    | 'sheet_not_found'
): string {
  switch (reason) {
    case 'insufficient_gold':
      return 'Ouro insuficiente na ficha local.';
    case 'not_found':
      return 'Este item não está mais na mochila.';
    case 'insufficient_qty':
      return 'Você não tem essa quantidade na mochila.';
    case 'sheet_not_found':
      return 'A ficha deste personagem não está disponível neste navegador.';
    default:
      return 'Quantidade inválida.';
  }
}

export function ShopStorefront({
  code,
  shop,
  isGm,
  canPlay,
  myCharacterId,
  myCharacterName,
  localSheet,
  onBack,
  onRefresh,
}: ShopStorefrontProps) {
  const [tab, setTab] = useState<'buy' | 'sell'>('buy');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [buyQty, setBuyQty] = useState<Record<string, number>>({});
  const [sellQty, setSellQty] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!shop.buysItems && tab === 'sell') setTab('buy');
  }, [shop.buysItems, tab]);

  useEffect(() => {
    setFeedback(null);
    setBuyQty({});
    setSellQty({});
  }, [shop.id]);

  const sellable = useMemo(() => {
    const entries: Array<{
      stack: CharacterBackpackItem;
      shopItem: NpcShopItem;
    }> = [];
    for (const stack of localSheet?.backpackItems ?? []) {
      if (stack.qty <= 0) continue;
      const shopItem = matchShopItemForStack(shop.items, stack);
      if (shopItem) entries.push({ stack, shopItem });
    }
    return entries;
  }, [localSheet, shop.items]);

  const canTrade =
    canPlay &&
    shop.visible &&
    Boolean(myCharacterId) &&
    Boolean(localSheet) &&
    !busyKey;

  const buyMax = (item: NpcShopItem) =>
    Math.min(item.stock, NPC_SHOP_MAX_QTY);
  const buyQuantity = (item: NpcShopItem): number => {
    const max = buyMax(item);
    if (max <= 0) return 0;
    return Math.max(1, Math.min(max, buyQty[item.id] ?? 1));
  };
  const setBuyQuantity = (item: NpcShopItem, value: number) => {
    const max = buyMax(item);
    if (max <= 0) return;
    const next = Math.max(1, Math.min(max, Math.floor(value) || 1));
    setBuyQty((previous) => ({ ...previous, [item.id]: next }));
  };

  const sellMax = (stack: CharacterBackpackItem) =>
    Math.min(stack.qty, NPC_SHOP_MAX_QTY);
  const sellQuantity = (stack: CharacterBackpackItem): number => {
    const max = sellMax(stack);
    if (max <= 0) return 0;
    return Math.max(1, Math.min(max, sellQty[stack.id] ?? 1));
  };
  const setSellQuantity = (
    stack: CharacterBackpackItem,
    value: number
  ) => {
    const max = sellMax(stack);
    if (max <= 0) return;
    const next = Math.max(1, Math.min(max, Math.floor(value) || 1));
    setSellQty((previous) => ({ ...previous, [stack.id]: next }));
  };

  const handleBuy = async (item: NpcShopItem) => {
    if (!canTrade || !myCharacterId || !localSheet) return;
    const qty = buyQuantity(item);
    if (qty < 1) return;
    const estimatedTotal = item.price * qty;
    if (localSheet.gold < estimatedTotal) {
      setFeedback({
        tone: 'error',
        text: `Ouro insuficiente: faltam ${
          estimatedTotal - localSheet.gold
        } PO.`,
      });
      return;
    }

    setFeedback(null);
    setBusyKey(`buy:${item.id}`);
    try {
      const result = await buyFromNpcShop(code, shop.id, {
        itemId: item.id,
        qty,
        characterId: myCharacterId,
      });
      const applied = buyOnLocalSheet(
        myCharacterId,
        shopItemToSheetInput(result.item),
        result.unitPrice,
        result.qty
      );
      if (!applied.ok) {
        setFeedback({
          tone: 'error',
          text: `Compra registrada no servidor, mas a ficha local não foi atualizada: ${sheetUpdateError(
            applied.reason
          )}`,
        });
      } else {
        setFeedback({
          tone: 'success',
          text: `${result.item.name} ×${result.qty} comprado por ${result.total} PO.`,
        });
        setBuyQty((previous) => {
          const next = { ...previous };
          delete next[item.id];
          return next;
        });
      }
      await onRefresh();
    } catch (error) {
      setFeedback({
        tone: 'error',
        text: shopErrorMessage(error, 'Não foi possível concluir a compra.'),
      });
      await onRefresh();
    } finally {
      setBusyKey(null);
    }
  };

  const handleSell = async (
    stack: CharacterBackpackItem,
    shopItem: NpcShopItem
  ) => {
    if (!canTrade || !myCharacterId || !localSheet) return;
    const qty = sellQuantity(stack);
    if (qty < 1) return;

    setFeedback(null);
    setBusyKey(`sell:${stack.id}`);
    try {
      const result = await sellToNpcShop(code, shop.id, {
        itemId: shopItem.id,
        qty,
        characterId: myCharacterId,
      });
      const applied = sellOnLocalSheet(
        myCharacterId,
        stack.id,
        result.unitPrice,
        result.qty
      );
      if (!applied.ok) {
        setFeedback({
          tone: 'error',
          text: `Venda registrada no servidor, mas a ficha local não foi atualizada: ${sheetUpdateError(
            applied.reason
          )}`,
        });
      } else {
        setFeedback({
          tone: 'success',
          text: `${stack.name} ×${result.qty} vendido por ${result.total} PO.`,
        });
        setSellQty((previous) => {
          const next = { ...previous };
          delete next[stack.id];
          return next;
        });
      }
      await onRefresh();
    } catch (error) {
      setFeedback({
        tone: 'error',
        text: shopErrorMessage(error, 'Não foi possível concluir a venda.'),
      });
      await onRefresh();
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Voltar às lojas
      </button>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-100">
            <Store className="h-5 w-5 text-amber-400" />
            {shop.name}
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
            <span>
              NPC: <strong className="text-slate-200">{shop.npcName}</strong>
            </span>
            {shop.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {shop.location}
              </span>
            )}
          </p>
          {shop.description && (
            <p className="mt-2 max-w-2xl text-xs text-slate-300">
              {shop.description}
            </p>
          )}
        </div>
        {isGm && (
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
              shop.visible
                ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                : 'border-slate-700 bg-slate-800/60 text-slate-400'
            }`}
          >
            {shop.visible ? 'Visível para jogadores' : 'Oculta (rascunho)'}
          </span>
        )}
      </div>

      {!shop.visible && (
        <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-xs text-amber-200">
          Loja oculta: os jogadores não veem esta loja nem podem comprar ou
          vender nela enquanto ela estiver assim.
        </p>
      )}

      {!canPlay && (
        <p className="mt-3 rounded-lg border border-sky-500/30 bg-sky-950/30 px-3 py-2 text-xs text-sky-200">
          Você está assistindo à mesa: pode olhar as lojas, mas não negociar.
        </p>
      )}

      {canPlay && !myCharacterId && (
        <p className="mt-3 rounded-lg border border-sky-500/30 bg-sky-950/30 px-3 py-2 text-xs text-sky-200">
          Publique um personagem na mesa para comprar e vender.
        </p>
      )}

      {canPlay && myCharacterId && !localSheet && (
        <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-xs text-amber-200">
          A ficha de{' '}
          <strong>{myCharacterName ?? 'seu personagem'}</strong> não está
          disponível neste navegador. Abra a ficha para negociar.
        </p>
      )}

      {localSheet && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/20 bg-amber-950/10 px-3 py-2 text-xs">
          <span className="text-slate-300">
            Negociando como{' '}
            <strong className="text-slate-100">{localSheet.name}</strong>
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-amber-300">
            <Coins className="h-3.5 w-3.5" />
            {localSheet.gold} PO
          </span>
        </div>
      )}

      <div className="mt-4 flex gap-1.5">
        <button
          type="button"
          onClick={() => setTab('buy')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
            tab === 'buy'
              ? 'bg-amber-700 text-white'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          Comprar ({shop.items.length})
        </button>
        {shop.buysItems && (
          <button
            type="button"
            onClick={() => setTab('sell')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === 'sell'
                ? 'bg-emerald-700 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Vender ({sellable.length})
          </button>
        )}
      </div>

      {feedback && (
        <p
          className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
            feedback.tone === 'success'
              ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
          }`}
        >
          {feedback.text}
        </p>
      )}

      {tab === 'buy' ? (
        shop.items.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-slate-800 px-4 py-8 text-center text-sm text-slate-500">
            Esta loja ainda não tem itens.
          </p>
        ) : (
          <ul className="mt-4 grid gap-2 md:grid-cols-2">
            {shop.items.map((item) => {
              const max = buyMax(item);
              const qty = buyQuantity(item);
              const total = item.price * qty;
              const lacksGold = Boolean(localSheet) && localSheet!.gold < total;
              const disabled =
                !canTrade ||
                max <= 0 ||
                qty < 1 ||
                lacksGold ||
                busyKey === `buy:${item.id}`;

              return (
                <li
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/50 p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-100">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {SHOP_CATEGORY_LABELS[item.category]}
                        {item.attribute ? ` · ${item.attribute}` : ''}
                        {item.isMagic ? ' · mágico' : ''}
                      </p>
                      {item.effect && (
                        <p className="mt-1 text-xs text-slate-300">
                          {item.effect}
                        </p>
                      )}
                      {item.description && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 text-right text-xs">
                      <p className="font-bold text-amber-300">
                        {item.price} PO
                      </p>
                      <p
                        className={
                          item.stock > 0
                            ? 'mt-0.5 text-slate-400'
                            : 'mt-0.5 text-rose-300'
                        }
                      >
                        {item.stock > 0
                          ? `${item.stock} em estoque`
                          : 'Esgotado'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-2">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      {max > 0 && (
                        <>
                          <label htmlFor={`buy-qty-${item.id}`}>Qtd.</label>
                          <input
                            id={`buy-qty-${item.id}`}
                            type="number"
                            min={1}
                            max={max}
                            value={qty}
                            disabled={!canTrade}
                            onChange={(event) =>
                              setBuyQuantity(item, Number(event.target.value))
                            }
                            className="w-16 rounded-md border border-slate-700 bg-slate-950/60 px-2 py-1 text-xs text-slate-100 outline-none focus:border-indigo-500 disabled:opacity-60"
                          />
                          <span>
                            Total:{' '}
                            <strong className="text-amber-200">
                              {total} PO
                            </strong>
                          </span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => void handleBuy(item)}
                      title={
                        lacksGold
                          ? 'Ouro insuficiente'
                          : max <= 0
                            ? 'Item esgotado'
                            : undefined
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {busyKey === `buy:${item.id}` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ShoppingCart className="h-3.5 w-3.5" />
                      )}
                      Comprar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )
      ) : sellable.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-slate-800 px-4 py-8 text-center text-sm text-slate-500">
          Nenhum item da mochila deste personagem é comprado por este NPC.
          {shop.items.length > 0 &&
            ' Ele só compra itens que estão na lista da loja.'}
        </p>
      ) : (
        <ul className="mt-4 grid gap-2 md:grid-cols-2">
          {sellable.map(({ stack, shopItem }) => {
            const max = sellMax(stack);
            const qty = sellQuantity(stack);
            const total = shopItem.sellPrice * qty;
            const disabled =
              !canTrade ||
              max <= 0 ||
              qty < 1 ||
              busyKey === `sell:${stack.id}`;

            return (
              <li
                key={stack.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/50 p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-100">
                      {stack.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {SHOP_CATEGORY_LABELS[stack.category]} · na mochila:{' '}
                      {stack.qty}
                    </p>
                  </div>
                  <div className="shrink-0 text-right text-xs">
                    <p className="font-bold text-emerald-300">
                      +{shopItem.sellPrice} PO
                    </p>
                    <p className="mt-0.5 text-slate-500">por unidade</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-2">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <label htmlFor={`sell-qty-${stack.id}`}>Qtd.</label>
                    <input
                      id={`sell-qty-${stack.id}`}
                      type="number"
                      min={1}
                      max={max}
                      value={qty}
                      disabled={!canTrade}
                      onChange={(event) =>
                        setSellQuantity(stack, Number(event.target.value))
                      }
                      className="w-16 rounded-md border border-slate-700 bg-slate-950/60 px-2 py-1 text-xs text-slate-100 outline-none focus:border-indigo-500 disabled:opacity-60"
                    />
                    <span>
                      Recebe:{' '}
                      <strong className="text-emerald-200">{total} PO</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => void handleSell(stack, shopItem)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busyKey === `sell:${stack.id}` ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Coins className="h-3.5 w-3.5" />
                    )}
                    Vender
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
