import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import { ARMORS, WEAPONS } from '../../src/data/gameData';
import { parseClassPowers } from '../../src/utils/markdownParser';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const ladino = parseClassPowers(manual).ladino ?? [];
const find = (name: string) => ladino.find((power) => power.name === name);

describe('Ladino v3.8 — poderes', () => {
  it('Ataque Furtivo e passivas estão claros', () => {
    expect(manual).toContain('um aliado seu a até 1,5m dele');
    expect(find('Dedos Leves')?.level2).toContain('Ação Menor');
    expect(find('Dedos Leves')?.level3).toContain('sem teste');
    expect(find('Assassino')?.level1).toContain('alvo surpreso');
    expect(find('Assassino')?.level1).toContain('crítico automático');
    expect(find('Assassino')?.level3).toContain('valor máximo');
    expect(find('Evasão')?.level3).toContain('1/4');
  });

  it('Ação Ardilosa, Distração e Golpe Oportuno estão fechados', () => {
    const acao = find('Ação Ardilosa')!;
    expect(acao.effect).toContain('Escolha uma manobra');
    expect(acao.level2).toContain('Custo reduzido para 0 PP');
    expect(acao.level3).toContain('duas manobras diferentes');

    const distracao = find('Distração')!;
    expect(distracao.effect).toContain('9m');
    expect(distracao.level1).toContain('Percepção');
    expect(distracao.level2).toContain('2 inimigos');
    expect(distracao.level3).toContain('Vantagem imediata');

    const oportuno = find('Golpe Oportuno')!;
    expect(oportuno.effect).toContain('1×/turno');
    expect(oportuno.effect).toContain('mesmo se o ataque principal errou');
    expect(oportuno.level2).toContain('Custo reduzido para 1 PP');
    expect(oportuno.level3).toContain('+1 no teste de Ataque');
  });

  it('Esquiva Sobrenatural, Golpe Sujo e Lâmina Venenosa estão fechados', () => {
    const esquiva = find('Esquiva Sobrenatural')!;
    expect(esquiva.effect).toContain('Reação, 1×/rodada');
    expect(esquiva.level3).toContain('1×/combate');

    const sujo = find('Golpe Sujo')!;
    expect(sujo.effect).toContain('meta 12 + seu Mente');
    expect(sujo.effect).toContain('Cego');
    expect(sujo.effect).toContain('máx. 2 turnos em elite/chefe');
    expect(sujo.level1).toBe('Cego por 2Mm - 1 turnos');
    expect(sujo.level2).toBe('Cego por 2Mm + 1 turnos');
    expect(sujo.level3).toContain('2Mm - 1 de dano contundente');

    const lamina = find('Lâmina Venenosa')!;
    expect(lamina.effect).toContain('descanso curto');
    expect(lamina.effect).toContain('meta 12 + seu Mente');
    expect(lamina.effect).toContain('Envenenado por 2Mm - 1 turnos');
    expect(lamina.effect).not.toContain('repete o teste');
    expect(lamina.level1).toContain('+1d6');
    expect(lamina.level2).toContain('2Mm turnos');
    expect(lamina.level3).toContain('2Mm - 1 de dano de veneno por turno');
  });

  it('Bomba, Desarmar, Passo das Sombras, Golpe de Sorte e Agilidade estão fechados', () => {
    const bomba = find('Bomba de Fumaça')!;
    expect(bomba.effect).toContain('9m');
    expect(bomba.effect).toContain('linha de visão');
    expect(bomba.level1).toContain('2m');
    expect(bomba.level1).toContain('2Mm - 1');
    expect(bomba.level2).toContain('4m');
    expect(bomba.level2).toContain('1d6');
    expect(bomba.level3).toContain('6m');
    expect(bomba.level3).toContain('2d6');

    const desarmar = find('Desarmar')!;
    expect(desarmar.effect).toContain('meta 12 + seu Mente');
    expect(desarmar.level2).toContain('sua mão');
    expect(desarmar.level3).toContain('2Mm - 1');

    const passo = find('Passo das Sombras')!;
    expect(passo.effect).toContain('Ação Menor');
    expect(passo.effect).toContain('Invisível');
    expect(passo.level1).toBe('Dura 1 turno');
    expect(passo.level2).toContain('2 turnos');
    expect(passo.level3).toContain('Vantagem e +2Mm - 1');

    const sorte = find('Golpe de Sorte')!;
    expect(sorte.effect).toContain('nunca em falha crítica');
    expect(sorte.level2).toContain('Custo reduzido para 2 PP');
    expect(sorte.level3).toContain('Sucesso Crítico');

    const agilidade = find('Agilidade')!;
    expect(agilidade.effect).toContain('sem gastar Ação');
    expect(agilidade.effect).toContain('não acumula');
    expect(agilidade.level1).toBe('Custa 4 PP');
    expect(agilidade.level2).toContain('Custo reduzido para 3 PP');
    expect(agilidade.level3).toContain('+3m');
  });

  it('não usa horas nem minutos nas durações do Ladino', () => {
    for (const power of ladino) {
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

describe('Ladino v3.8 — itens', () => {
  const expected: Array<
    [string, number, 'arma' | 'armadura' | 'consumivel']
  > = [
    ['Estilete de Seda', 35, 'arma'],
    ['Frasco de Fumaça', 35, 'consumivel'],
    ['Manto Noturno', 155, 'armadura'],
    ['Punhal Sombrio', 390, 'arma'],
    ['Traje do Véu', 520, 'armadura'],
    ['Lâmina Fantasma', 715, 'arma'],
    ['Estilete de Dysenai', 1950, 'arma'],
  ];

  it('estão no catálogo oficial com preço e categoria corretos', () => {
    for (const [name, price, category] of expected) {
      const item = OFFICIAL_ITEMS.find((entry) => entry.name === name);
      expect(item, `item ausente: ${name}`).toBeDefined();
      expect(item?.price).toBe(price);
      expect(item?.category).toBe(category);
      expect(manual).toContain(name);
    }
  });

  it('Estilete de Dysenai é mágico e lendário (1.950 PO)', () => {
    const estilete = OFFICIAL_ITEMS.find(
      (entry) => entry.name === 'Estilete de Dysenai'
    );
    expect(estilete?.isMagic).toBe(true);
    expect(estilete?.price).toBe(1950);
    expect(estilete?.effect).toContain('3d6 + 2');
    expect(estilete?.effect).toContain('ignora 3 de armadura');
  });

  it('não há ids duplicados no catálogo oficial', () => {
    const ids = OFFICIAL_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('presets incluem armas e armaduras novas', () => {
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Estilete de Seda'))
        ?.twoHanded
    ).toBe(false);
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Punhal Sombrio'))
        ?.twoHanded
    ).toBe(false);
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Lâmina Fantasma'))
        ?.twoHanded
    ).toBe(false);
    expect(
      WEAPONS.find((weapon) =>
        weapon.label.startsWith('Estilete de Dysenai')
      )?.twoHanded
    ).toBe(false);
    expect(
      ARMORS.some((armor) => armor.label.startsWith('Manto Noturno'))
    ).toBe(true);
    expect(
      ARMORS.some((armor) => armor.label.startsWith('Traje do Véu'))
    ).toBe(true);
  });

  it('armas novas aparecem no manual em ordem de preço', () => {
    const positions = [
      'Estilete de Seda',
      'Punhal Sombrio',
      'Lâmina Fantasma',
      'Estilete de Dysenai',
    ].map((name) => manual.indexOf(`| Arma | ${name} |`));
    expect(positions.every((position) => position > -1)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });
});
