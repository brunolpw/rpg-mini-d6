import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import { ARMORS, SHIELDS_AND_FOCI, WEAPONS } from '../../src/data/gameData';
import { parseClassPowers } from '../../src/utils/markdownParser';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const mago = parseClassPowers(manual).mago ?? [];
const find = (name: string) => mago.find((power) => power.name === name);

describe('Mago v3.8 — poderes', () => {
  it('Escudo Arcano permite armaduras de Espírito e cancela só armadura física/escudo', () => {
    const escudo = find('Escudo Arcano')!;
    expect(escudo.effect).toContain('armadura física (Corpo ou Mente)');
    expect(escudo.effect).toContain('Armaduras de Espírito');
    expect(escudo.effect).toContain('não cancelam');
  });

  it('Mísseis Mágicos está sem “X =” e com 3/4/5 mísseis de 2Mm - 1 direto', () => {
    const misseis = find('Mísseis Mágicos')!;
    expect(misseis.effect).not.toContain('X =');
    expect(misseis.effect).not.toContain('X=');
    expect(misseis.effect).toContain('2Mm - 1 de dano direto ao PV');
    expect(misseis.effect).toContain('Sem rolagem de ataque');
    expect(misseis.level1).toBe('3 mísseis (2Mm - 1 de dano direto cada)');
    expect(misseis.level2).toBe('4 mísseis (2Mm - 1 de dano direto cada)');
    expect(misseis.level3).toBe('5 mísseis (2Mm - 1 de dano direto cada)');
  });

  it('Sopro de Geada aplica Impedido e Desvantagem em Corpo', () => {
    const sopro = find('Sopro de Geada')!;
    expect(sopro.effect).toContain('meta 13 + Espírito');
    expect(sopro.effect).toContain('Impedidos por 1 turno');
    expect(sopro.effect).toContain('Desvantagem em testes de Corpo por 2 turnos');
    expect(sopro.level1).toContain('Linha de 6m');
    expect(sopro.level1).toContain('2Mm - 1');
    expect(sopro.level2).toContain('Linha de 10m');
    expect(sopro.level2).toContain('2Mm + 1');
    expect(sopro.level3).toContain('Linha de 15m');
    expect(sopro.level3).toContain('4Mm');
  });

  it('poderes utilitários e de controle estão fechados', () => {
    expect(find('Recuperação Arcana')?.level1).toContain('1×/dia');
    expect(find('Detectar Magia')?.effect).toContain('não é a condição Concentração');
    expect(find('Grimório Vivo')?.effect).toContain('poderes ativos');
    expect(find('Rajada Mística')?.effect).toContain('Energia');
    expect(find('Rajada Mística')?.effect).not.toContain('soma Espírito');
    expect(find('Mão Maga')?.effect).toContain('Concentração');
    expect(find('Mão Maga')?.effect).toContain('9m');
    expect(find('Passo Nebuloso')?.level3).toContain('Defesa Física e Mágica');
    expect(find('Onda de Choque')?.effect).toContain('meta 12 + Espírito');
    expect(find('Sono')?.effect).toContain('meta 12 + Espírito');
    expect(find('Sono')?.effect).toContain('máx. 2 turnos em elite/chefe');
    expect(find('Paralisia')?.effect).toContain('Paralisado');
    expect(find('Mão Necrótica')?.effect).toContain('necrótico');
    expect(find('Mão Necrótica')?.effect).toContain('Amedrontado');
    expect(find('Invisibilidade')?.effect).toContain('Invisível');
    expect(find('Contramágica')?.effect).toContain('Reação, 1×/rodada');
    expect(find('Contramágica')?.effect).toContain('12m');
    expect(find('Sugestão')?.level3).toContain('2d6 turnos');
    expect(find('Cone de Gelo')?.level3).toContain('Imobilizados');
    expect(find('Relâmpago')?.effect).toContain('1,5m de largura');
    expect(find('Orbe Relâmpago')?.effect).toContain('foco de metal');
    expect(find('Bola de Fogo')?.effect).toContain('Fogo');
    expect(find('Explosão Solar')?.effect).toContain('Cegas por 1 turno');
    expect(find('Metamorfose')?.level3).toContain('Forma Robusta');
    expect(find('Metamorfose')?.effect).toContain('não é transferido ao PV real');
    expect(find('Metamorfose')?.effect).not.toContain('vai ao PV real');
  });

  it('não usa horas nem minutos nas durações do Mago', () => {
    for (const power of mago) {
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

describe('Mago v3.8 — itens arcanos', () => {
  const expected: Array<[string, number, 'arma' | 'foco' | 'armadura']> = [
    ['Varinha de Aprendiz', 50, 'foco'],
    ['Manto do Estudioso', 195, 'armadura'],
    ['Orbe Arcano', 390, 'foco'],
    ['Varinha do Arquimago', 520, 'foco'],
    ['Cajado Elemental', 650, 'arma'],
    ['Tomo de Dysenai', 1950, 'foco'],
  ];

  it('estão no catálogo oficial com preços reajustados e categorias corretas', () => {
    for (const [name, price, category] of expected) {
      const item = OFFICIAL_ITEMS.find((entry) => entry.name === name);
      expect(item, `item ausente: ${name}`).toBeDefined();
      expect(item?.price).toBe(price);
      expect(item?.category).toBe(category);
      expect(manual).toContain(name);
    }
  });

  it('Tomo de Dysenai é mágico e lendário (1.950 PO)', () => {
    const tomo = OFFICIAL_ITEMS.find(
      (entry) => entry.name === 'Tomo de Dysenai'
    );
    expect(tomo?.isMagic).toBe(true);
    expect(tomo?.price).toBe(1950);
    expect(tomo?.hands).toBe('2 Mãos');
  });

  it('não há ids duplicados no catálogo oficial', () => {
    const ids = OFFICIAL_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('presets e armaduras incluem os itens novos', () => {
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Cajado Elemental'))
        ?.twoHanded
    ).toBe(true);
    expect(
      ARMORS.some((armor) => armor.label.startsWith('Manto do Estudioso'))
    ).toBe(true);
    expect(
      SHIELDS_AND_FOCI.some((focus) =>
        focus.label.startsWith('Varinha de Aprendiz')
      )
    ).toBe(true);
    expect(
      SHIELDS_AND_FOCI.some((focus) => focus.label.startsWith('Orbe Arcano'))
    ).toBe(true);
    expect(
      SHIELDS_AND_FOCI.some((focus) =>
        focus.label.startsWith('Varinha do Arquimago')
      )
    ).toBe(true);
    expect(
      SHIELDS_AND_FOCI.some((focus) =>
        focus.label.startsWith('Tomo de Dysenai')
      )
    ).toBe(true);
  });

  it('tabela de focos do manual está em ordem de preço', () => {
    const start = manual.indexOf(
      '## **Itens de Foco Mágico (Espírito)**'
    );
    const end = manual.indexOf('\n## ', start + 1);
    const prices = manual
      .slice(start, end)
      .split('\n')
      .filter((line) => line.startsWith('| Foco |'))
      .map((line) => {
        const cells = line
          .split('|')
          .slice(1, -1)
          .map((cell) => cell.trim());
        return Number(cells[cells.length - 1]);
      });
    expect(prices.length).toBeGreaterThan(0);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});
