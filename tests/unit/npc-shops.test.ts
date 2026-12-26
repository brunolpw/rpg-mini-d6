import { describe, expect, it } from 'vitest';
import {
  SHOP_MAX_ITEMS,
  SHOP_MAX_STOCK,
  buyFromShop,
  defaultSellPrice,
  normalizeShopInput,
  normalizeShopItem,
  parseShopQty,
  sellToShop,
  type Shop,
} from '../../functions/_lib/shops';
import { createEmptyCharacter, type Character } from '../../src/components/sheet/model';
import {
  buyItemOnSheet,
  sellItemFromSheet,
} from '../../src/utils/sheetShop';

function makeShop(overrides: Partial<Shop> = {}): Shop {
  return {
    id: 'shop-1',
    name: 'Bazar do Fulano',
    npcName: 'Fulano',
    location: 'Cidade A',
    description: '',
    visible: true,
    buysItems: true,
    items: [
      {
        id: 'item-1',
        source: 'official',
        refId: 'arma-adaga',
        name: 'Adaga',
        category: 'arma',
        effect: '1d6',
        basePrice: 10,
        price: 12,
        sellPrice: 5,
        stock: 3,
      },
    ],
    version: 1,
    position: 1,
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  };
}

describe('lojas de NPCs - normalização', () => {
  it('usa 50% do valor base como preço de venda padrão', () => {
    expect(defaultSellPrice(10)).toBe(5);
    expect(defaultSellPrice(25)).toBe(12);
    expect(defaultSellPrice(0)).toBe(0);
  });

  it('valida nome da loja e do NPC', () => {
    expect(() => normalizeShopInput(null)).toThrow();
    expect(() => normalizeShopInput({ name: 'Loja', npcName: '' })).toThrow();
    expect(() => normalizeShopInput({ name: '', npcName: 'Fulano' })).toThrow();
  });

  it('normaliza padrões, limites e snapshot do item', () => {
    const input = normalizeShopInput({
      name: '  Bazar  ',
      npcName: '  Fulano ',
      location: ' Cidade A ',
      items: [
        {
          source: 'creation',
          refId: 'custom-1',
          name: 'Poção de Cura',
          category: 'consumivel',
          effect: 'Cura 1d6 PV',
          basePrice: 25,
          isCustom: true,
          description: 'Feita por uma herbalista local',
          stock: 99999,
          price: -10,
        },
        { name: '' },
      ],
    });

    expect(input).toMatchObject({
      name: 'Bazar',
      npcName: 'Fulano',
      location: 'Cidade A',
      visible: false,
      buysItems: true,
    });
    expect(input.items).toHaveLength(1);
    expect(input.items[0]).toMatchObject({
      source: 'creation',
      refId: 'custom-1',
      name: 'Poção de Cura',
      category: 'consumivel',
      basePrice: 25,
      price: 0,
      sellPrice: 12,
      stock: SHOP_MAX_STOCK,
      isCustom: true,
      description: 'Feita por uma herbalista local',
    });
  });

  it('respeita sellPrice configurado e valor base padrão', () => {
    const item = normalizeShopItem({
      name: 'Escudo',
      category: 'categoria-invalida',
      price: 40,
      sellPrice: 30,
      stock: 2,
    });
    expect(item).toMatchObject({
      name: 'Escudo',
      category: 'utilitario',
      basePrice: 40,
      price: 40,
      sellPrice: 30,
      stock: 2,
    });
  });

  it('limita a quantidade de itens da loja', () => {
    const items = Array.from({ length: 120 }, (_, index) => ({
      name: `Item ${index}`,
      basePrice: 1,
    }));
    const input = normalizeShopInput({ name: 'Loja', npcName: 'NPC', items });
    expect(input.items).toHaveLength(SHOP_MAX_ITEMS);
  });

  it('valida quantidade de compra/venda', () => {
    expect(parseShopQty(1)).toBe(1);
    expect(parseShopQty('3')).toBe(3);
    expect(() => parseShopQty(0)).toThrow();
    expect(() => parseShopQty(1.5)).toThrow();
    expect(() => parseShopQty(100)).toThrow();
  });
});

describe('lojas de NPCs - estoque e preços', () => {
  it('compra baixa estoque e calcula pelo preço da loja', () => {
    const shop = makeShop();
    const result = buyFromShop(shop, 'item-1', 2);
    expect(result.total).toBe(24);
    expect(result.unitPrice).toBe(12);
    expect(result.qty).toBe(2);
    expect(result.item.stock).toBe(1);
    expect(shop.items[0].stock).toBe(3);
  });

  it('recusa compra em loja oculta, esgotada ou item inexistente', () => {
    expect(() => buyFromShop(makeShop({ visible: false }), 'item-1', 1)).toThrow();
    expect(() => buyFromShop(makeShop(), 'item-1', 4)).toThrow();
    expect(() => buyFromShop(makeShop(), 'nao-existe', 1)).toThrow();
  });

  it('venda soma estoque e paga o sellPrice configurado', () => {
    const result = sellToShop(makeShop(), 'item-1', 2);
    expect(result.total).toBe(10);
    expect(result.unitPrice).toBe(5);
    expect(result.item.stock).toBe(5);
  });

  it('recusa venda quando o NPC não compra itens ou em loja oculta', () => {
    expect(() => sellToShop(makeShop({ buysItems: false }), 'item-1', 1)).toThrow();
    expect(() => sellToShop(makeShop({ visible: false }), 'item-1', 1)).toThrow();
    expect(() =>
      sellToShop(
        makeShop({
          items: [{ ...makeShop().items[0], stock: SHOP_MAX_STOCK }],
        }),
        'item-1',
        1
      )
    ).toThrow();
  });
});

describe('lojas de NPCs - alterações na ficha local', () => {
  it('compra desconta ouro, adiciona à mochila e empilha por nome', () => {
    const sheet = { ...createEmptyCharacter(), gold: 100 };
    const first = buyItemOnSheet(
      sheet,
      {
        catalogId: 'arma-adaga',
        name: 'Adaga',
        category: 'arma',
        basePrice: 10,
      },
      12,
      1
    );
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.sheet.gold).toBe(88);
    expect(first.sheet.backpackItems?.[0]).toMatchObject({
      catalogId: 'arma-adaga',
      name: 'Adaga',
      qty: 1,
      price: 10,
    });

    const second = buyItemOnSheet(
      first.sheet,
      {
        catalogId: 'arma-adaga',
        name: 'Adaga',
        category: 'arma',
        basePrice: 10,
      },
      12,
      2
    );
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.total).toBe(24);
    expect(second.sheet.gold).toBe(64);
    expect(second.sheet.backpackItems).toHaveLength(1);
    expect(second.sheet.backpackItems?.[0].qty).toBe(3);
  });

  it('recusa compra sem ouro suficiente ou com quantidade inválida', () => {
    const sheet = { ...createEmptyCharacter(), gold: 5 };
    const poor = buyItemOnSheet(
      sheet,
      { name: 'Adaga', category: 'arma', basePrice: 10 },
      12,
      1
    );
    expect(poor).toEqual({ ok: false, reason: 'insufficient_gold' });

    const invalid = buyItemOnSheet(
      { ...createEmptyCharacter(), gold: 100 },
      { name: 'Adaga', category: 'arma', basePrice: 10 },
      12,
      0
    );
    expect(invalid).toEqual({ ok: false, reason: 'invalid_qty' });
  });

  it('venda parcial mantém o item e soma o ouro', () => {
    const base = createEmptyCharacter();
    const sheet: Character = {
      ...base,
      gold: 10,
      backpackItems: [
        {
          id: 'stack-1',
          catalogId: 'arma-adaga',
          name: 'Adaga',
          category: 'arma',
          qty: 3,
          price: 10,
        },
      ],
    };
    const result = sellItemFromSheet(sheet, 'stack-1', 5, 2);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.total).toBe(10);
    expect(result.sheet.gold).toBe(20);
    expect(result.sheet.backpackItems?.[0].qty).toBe(1);
  });

  it('venda total remove o item e desequipa arma, armadura e escudo', () => {
    const base = createEmptyCharacter();
    const sheet: Character = {
      ...base,
      gold: 0,
      weaponMain: 'Adaga',
      weaponSec: 'Ocupada (Arma de 2 Mãos)',
      armorDesc: 'Couro',
      armorRes: 1,
      armorDefBonus: 2,
      armorMagicDefBonus: 1,
      armorMagicResBonus: 1,
      shieldDesc: 'Escudo',
      shieldBonus: 1,
      shieldResBonus: 1,
      shieldMagicDefBonus: 1,
      shieldMagicResBonus: 1,
      backpackItems: [
        {
          id: 'arma',
          name: 'Adaga',
          category: 'arma',
          qty: 1,
          price: 10,
        },
        {
          id: 'armadura',
          name: 'Couro',
          category: 'armadura',
          qty: 1,
          price: 20,
        },
        {
          id: 'escudo',
          name: 'Escudo',
          category: 'escudo',
          qty: 1,
          price: 20,
        },
      ],
    };

    const soldWeapon = sellItemFromSheet(sheet, 'arma', 5, 1);
    expect(soldWeapon.ok).toBe(true);
    if (!soldWeapon.ok) return;
    expect(soldWeapon.sheet.gold).toBe(5);
    expect(soldWeapon.sheet.weaponMain).toBe('');
    expect(soldWeapon.sheet.weaponSec).toBe('');
    expect(soldWeapon.sheet.backpackItems).toHaveLength(2);

    const soldArmor = sellItemFromSheet(soldWeapon.sheet, 'armadura', 10, 1);
    expect(soldArmor.ok).toBe(true);
    if (!soldArmor.ok) return;
    expect(soldArmor.sheet.gold).toBe(15);
    expect(soldArmor.sheet.armorDesc).toBe('');
    expect(soldArmor.sheet.armorRes).toBe(0);
    expect(soldArmor.sheet.armorDefBonus).toBe(0);

    const soldShield = sellItemFromSheet(soldArmor.sheet, 'escudo', 10, 1);
    expect(soldShield.ok).toBe(true);
    if (!soldShield.ok) return;
    expect(soldShield.sheet.gold).toBe(25);
    expect(soldShield.sheet.shieldDesc).toBe('');
    expect(soldShield.sheet.shieldBonus).toBe(0);
  });

  it('recusa venda de item inexistente ou quantidade maior que a mochila', () => {
    const sheet: Character = {
      ...createEmptyCharacter(),
      backpackItems: [
        { id: 'stack-1', name: 'Adaga', category: 'arma', qty: 1 },
      ],
    };
    expect(sellItemFromSheet(sheet, 'stack-2', 5, 1)).toEqual({
      ok: false,
      reason: 'not_found',
    });
    expect(sellItemFromSheet(sheet, 'stack-1', 5, 2)).toEqual({
      ok: false,
      reason: 'insufficient_qty',
    });
  });
});
