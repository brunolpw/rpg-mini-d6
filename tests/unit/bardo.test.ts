import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import { SHIELDS_AND_FOCI, WEAPONS } from '../../src/data/gameData';
import {
  parseClassPowers,
  parseDocSections,
} from '../../src/utils/markdownParser';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);

describe('Bardo v3.8 — poderes', () => {
  const powers = parseClassPowers(manual).bardo ?? [];
  const find = (name: string) => powers.find((power) => power.name === name);

  it('inclui os poderes novos e reformulados com custos corretos', () => {
    expect(find('Contracanto')).toMatchObject({
      type: 'Reação',
      pp: '1',
      level1: 'Alcance 9m',
    });
    expect(find('Inspiração Bárdica')).toMatchObject({
      type: 'Ativa',
      pp: '1',
    });
    expect(find('Inspiração Bárdica')?.level3).toContain('+1d6');
    expect(find('Truque de Palco')).toMatchObject({
      type: 'Ativa',
      pp: '1',
    });
    expect(find('Acorde Ressonante')).toMatchObject({
      type: 'Ativa',
      pp: '2',
    });
    expect(find('Lâmina Dançante')).toMatchObject({
      type: 'Passiva',
      pp: '0',
    });
  });

  it('não usa minutos nem horas nas durações do Bardo', () => {
    for (const power of powers) {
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

  it('Sugestão NP3 e Lâmina Dançante seguem a revisão', () => {
    expect(find('Sugestão')?.level3).toContain('2d6 turnos');
    const lamina = find('Lâmina Dançante');
    const text = [lamina?.effect, lamina?.level1, lamina?.level2, lamina?.level3]
      .join(' ')
      .toLowerCase();
    expect(text).not.toContain('defesa');
  });

  it('Zombaria Viciosa usa 2Mm + 1 / 2Mm + 3 / 4Mm + 3', () => {
    const zombaria = find('Zombaria Viciosa')!;
    expect(zombaria.type).toBe('Ativa');
    expect(zombaria.pp).toBe('1');
    expect(zombaria.level1).toContain('2Mm + 1');
    expect(zombaria.level2).toContain('2Mm + 3');
    expect(zombaria.level3).toContain('4Mm + 3');
    expect(zombaria.level1).toContain('Desvantagem');
    expect(zombaria.level3).toContain('Desvantagem');
  });

  it('a seção de Instrumentos Musicais existe no manual', () => {
    const subsections = parseDocSections(manual).flatMap((s) => s.subsections);
    expect(
      subsections.some((sub) => sub.title.includes('Instrumentos Musicais'))
    ).toBe(true);
  });
});

describe('Itens de Bardo v3.8', () => {
  const expected: Array<[string, number, 'arma' | 'foco']> = [
    ['Alaúde de Aventureiro', 15, 'foco'],
    ['Flauta-estilete', 25, 'arma'],
    ['Flauta de Viagem', 35, 'foco'],
    ['Tambor de Guerra', 55, 'foco'],
    ['Alaúde de Guerra', 55, 'arma'],
    ['Lâmina Cantante', 65, 'arma'],
    ['Lira Encantada', 155, 'foco'],
    ['Flauta do Vento', 195, 'arma'],
    ['Espada Canção', 285, 'arma'],
    ['Harpa das Marés', 455, 'foco'],
    ['Espada Réquiem', 715, 'arma'],
    ['Alaúde de Dysenai', 1950, 'foco'],
    ['Flauta de Dysenai', 1950, 'arma'],
    ['Lâmina Réquiem de Dysenai', 1950, 'arma'],
  ];

  it('estão no catálogo oficial com preço e categoria corretos', () => {
    for (const [name, price, category] of expected) {
      const item = OFFICIAL_ITEMS.find((entry) => entry.name === name);
      expect(item, `item ausente: ${name}`).toBeDefined();
      expect(item?.price).toBe(price);
      expect(item?.category).toBe(category);
    }
  });

  it('não há ids duplicados no catálogo oficial', () => {
    const ids = OFFICIAL_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('itens Dysenai de Bardo são mágicos e lendários (1.950 PO)', () => {
    const dysenai = OFFICIAL_ITEMS.filter(
      (item) =>
        item.name.includes('Dysenai') &&
        [
          'Alaúde de Dysenai',
          'Flauta de Dysenai',
          'Lâmina Réquiem de Dysenai',
        ].includes(item.name)
    );
    expect(dysenai).toHaveLength(3);
    for (const item of dysenai) {
      expect(item.isMagic).toBe(true);
      expect(item.price).toBe(1950);
    }
  });

  it('presets de armas e focos incluem os itens novos', () => {
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Alaúde de Guerra'))
        ?.twoHanded
    ).toBe(true);
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Flauta do Vento'))
        ?.twoHanded
    ).toBe(false);
    expect(
      SHIELDS_AND_FOCI.some((focus) =>
        focus.label.startsWith('Alaúde de Aventureiro')
      )
    ).toBe(true);
    expect(
      SHIELDS_AND_FOCI.some((focus) =>
        focus.label.startsWith('Alaúde de Dysenai')
      )
    ).toBe(true);
  });
});

describe('Kits iniciais sugeridos (v3.8)', () => {
  const classNames = [
    'Bárbaro',
    'Guerreiro',
    'Paladino',
    'Mago',
    'Druida',
    'Clérigo',
    'Ladino',
    'Ranger',
    'Bardo',
  ];

  function extractKits(markdown: string): Record<string, string> {
    const kits: Record<string, string> = {};
    let currentClass: string | null = null;

    for (const line of markdown.split('\n')) {
      const h2 = /^##\s+\*\*(.+?)\*\*/.exec(line);
      if (h2) {
        const name = h2[1].trim();
        currentClass = classNames.includes(name) ? name : null;
        continue;
      }
      if (/^#\s+/.test(line)) {
        currentClass = null;
        continue;
      }
      if (currentClass && line.startsWith('Kit inicial sugerido')) {
        kits[currentClass] = line;
      }
    }

    return kits;
  }

  const kits = extractKits(manual);

  it('todas as 9 classes têm um kit inicial sugerido', () => {
    for (const name of classNames) {
      expect(kits[name], `kit ausente: ${name}`).toBeDefined();
    }
  });

  it('os totais dos kits fecham com a soma dos itens e cabem em 100 PO', () => {
    for (const name of classNames) {
      const line = kits[name];
      const [left, right] = line.split(' = ');
      const itemsPart = left.split(': ')[1] ?? '';
      const prices = [...itemsPart.matchAll(/\((\d+) PO\)/g)].map((match) =>
        Number(match[1])
      );
      const total = Number(/^(\d+) PO/.exec(right)?.[1]);
      const remaining = Number(/restam (\d+) PO/.exec(right)?.[1]);

      expect(prices.length).toBeGreaterThan(0);
      expect(prices.reduce((sum, value) => sum + value, 0)).toBe(total);
      expect(total).toBeLessThanOrEqual(100);
      expect(remaining).toBe(100 - total);
    }
  });
});
