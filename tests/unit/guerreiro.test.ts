import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import { SHIELDS_AND_FOCI, WEAPONS } from '../../src/data/gameData';
import { parseClassPowers } from '../../src/utils/markdownParser';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const classes = parseClassPowers(manual);
const guerreiro = classes.guerreiro ?? [];
const barbaro = classes.barbaro ?? [];
const find = (name: string) => guerreiro.find((power) => power.name === name);

describe('Guerreiro v3.8 — poderes', () => {
  it('Crítico Aprimorado documenta 25,93% sem Vantagem e 40,74% com Vantagem', () => {
    const critico = find('Crítico Aprimorado')!;
    expect(critico.effect).toContain('25,93%');
    expect(critico.effect).toContain('40,74%');
    expect(critico.effect).toContain('4d6');
    expect(critico.level1).toContain('dois dados de face 5 ou 6');
    expect(critico.level3).toContain('substitui o +1');
    expect(critico.level3).toContain('3d6 + Corpo');
  });

  it('Mestre de Armas, Escudeiro e Veterano têm pré-requisitos claros', () => {
    expect(find('Mestre de Armas')?.effect).toContain('categoria');
    expect(find('Escudeiro')?.effect).toContain('escudo');
    expect(find('Veterano')?.effect).toContain('Resistência Física');
  });

  it('Sentinela NP1 é Interceptor e mantém NP2/NP3', () => {
    const sentinela = find('Sentinela')!;
    expect(sentinela.level1).toContain('Interceptor');
    expect(sentinela.level1).toContain('1,5m');
    expect(sentinela.level1).toContain('3m');
    expect(sentinela.level2).toContain('Vantagem');
    expect(sentinela.level3).toContain('movimento vira 0');
  });

  it('demais passivas e ativas estão fechadas', () => {
    expect(find('Duro de Matar')?.effect).toContain('1×/combate');
    expect(find('Duro de Matar')?.effect).toContain('0 PV');
    expect(find('Ambidestro')?.level3).toContain('mesmo alvo');
    expect(find('Tático')?.level2).toContain('arma leve de 1 mão');
    expect(find('Tático')?.level2).toContain('1×/turno');
    expect(find('Retomar o Fôlego')?.effect).toContain('Ação Principal');
    expect(find('Postura Defensiva')?.effect).toContain('Ação Menor');
    expect(find('Postura Defensiva')?.effect).toContain(
      'início do seu próximo turno'
    );
    expect(find('Ataque Preciso')?.effect).toContain('Concentração');
    expect(find('Provocar')?.effect).toContain('meta 12 + Espírito');
    expect(find('Provocar')?.effect).toContain('9m');
    expect(find('Derrubar')?.level1).toContain('meta 12 + seu Corpo');
    expect(find('Indomável')?.effect).toContain('Reação, 1×/combate');
  });

  it('Golpe do Comandante e Surto de Ação respeitam a economia de ações', () => {
    const comandante = find('Golpe do Comandante')!;
    expect(comandante.level2).toContain('Vantagem');
    expect(comandante.level3).toContain('Ação Menor extra');
    expect(comandante.level3).toContain('não acumula');

    const surto = find('Surto de Ação')!;
    expect(surto.effect).toContain('sem gastar Ação');
    expect(surto.effect).toContain('não acumula');
    expect(surto.level1).toContain('Ação Principal extra');
  });

  it('Ataque Imprudente permanece exclusivo do Bárbaro', () => {
    expect(find('Ataque Imprudente')).toBeUndefined();
    expect(
      barbaro.some((power) => power.name === 'Ataque Imprudente')
    ).toBe(true);
  });

  it('não usa horas nem minutos nas durações do Guerreiro', () => {
    for (const power of guerreiro) {
      const text = [
        power.effect,
        power.level1,
        power.level2,
        power.level3,
      ]
        .join(' ')
        .toLowerCase();
      expect(text).not.toMatch(/\b(minuto|minutos|hora|horas)\b/);
    }
  });
});

describe('Guerreiro v3.8 — armas, escudo e itens', () => {
  const expected: Array<[string, number, 'arma' | 'escudo', boolean]> = [
    ['Lança de Batalha', 45, 'arma', true],
    ['Espada de Guerra', 100, 'arma', false],
    ['Escudo de Batalha', 195, 'escudo', false],
    ['Espada Rúnica', 285, 'arma', false],
    ['Machado de Guerra Rúnico', 390, 'arma', true],
    ['Espada do Guardião', 455, 'arma', false],
    ['Espada de Dysenai', 1950, 'arma', false],
  ];

  it('estão no catálogo oficial com preço, categoria e mãos corretos', () => {
    for (const [name, price, category, twoHanded] of expected) {
      const item = OFFICIAL_ITEMS.find((entry) => entry.name === name);
      expect(item, `item ausente: ${name}`).toBeDefined();
      expect(item?.price).toBe(price);
      expect(item?.category).toBe(category);
      if (category === 'arma') {
        expect(item?.hands).toBe(twoHanded ? '2 Mãos' : '1 Mão');
      }
    }
  });

  it('Espada de Dysenai é mágica, lendária e ignora armadura', () => {
    const espada = OFFICIAL_ITEMS.find(
      (entry) => entry.name === 'Espada de Dysenai'
    );
    expect(espada?.isMagic).toBe(true);
    expect(espada?.price).toBe(1950);
    expect(espada?.effect).toContain('3d6 + 2');
    expect(espada?.effect).toContain('Ignora 3 de armadura');
  });

  it('presets incluem as armas e o escudo novos', () => {
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Lança de Batalha'))
        ?.twoHanded
    ).toBe(true);
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Machado de Guerra Rúnico'))
        ?.twoHanded
    ).toBe(true);
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Espada de Dysenai'))
        ?.twoHanded
    ).toBe(false);
    expect(
      SHIELDS_AND_FOCI.find((shield) =>
        shield.label.startsWith('Escudo de Batalha')
      )?.defBonus
    ).toBe(3);
  });

  it('armas novas aparecem no manual em ordem de preço', () => {
    const positions = [
      'Lança de Batalha',
      'Espada de Guerra',
      'Espada Rúnica',
      'Machado de Guerra Rúnico',
      'Espada do Guardião',
      'Espada de Dysenai',
    ].map((name) => manual.indexOf(`| Arma | ${name} |`));
    expect(positions.every((position) => position > -1)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });
});
