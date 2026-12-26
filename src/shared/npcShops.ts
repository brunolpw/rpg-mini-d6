/** Limites e regras compartilhadas das lojas de NPCs da mesa. */
export const NPC_SHOP_MAX_PER_ROOM = 30;
export const NPC_SHOP_MAX_ITEMS = 80;
export const NPC_SHOP_MAX_STOCK = 9999;
export const NPC_SHOP_MAX_PRICE = 1_000_000;
export const NPC_SHOP_MAX_QTY = 99;

/** Preço padrão pago pelo NPC na compra de um item do jogador (50%, arredondado para baixo). */
export function defaultNpcShopSellPrice(basePrice: number): number {
  const safe = Number.isFinite(basePrice) ? Math.max(0, basePrice) : 0;
  return Math.floor(safe * 0.5);
}
