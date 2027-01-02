import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import { WEAPONS } from '../../src/data/gameData';
import { parseClassPowers } from '../../src/utils/markdownParser';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);

describe('Ranger v3.8 — poderes', () => {
  const powers = parseClassPowers(manual).ranger ?? [];
  const find = (name: string) => powers.find((power) => power.name === name);

  it('inclui os poderes revisados', () => {
    for (const name of [
      'Conhecimento de Ervas',
      'Mimetismo',
      'Inimigo Favorito',
      'Resistência Ambiental',
      'Caçador de Colossos',
      'Mestre das Feras',
      'Tiro Imobilizante',
      'Passos sem Pegadas',
      'Tiro Perfurante',
      'Flecha de Fogo',
      'Disparo Relâmpago',
    ]) {
      expect(find(name), `poder ausente: ${name}`).toBeDefined();
    }
  });

  it('Mimetismo não exige imobilidade e dá vantagem real em NP2/NP3', () => {
    const mimetismo = find('Mimetismo')!;
    const all = [
      mimetismo.effect,
      mimetismo.level1,
      mimetismo.level2,
      mimetismo.level3,
    ].join(' ');
    expect(all.toLowerCase()).not.toContain('imóvel');
    expect(all).not.toContain('10m');
    expect(mimetismo.level1).toContain('Vantagem (4d6)');
    expect(mimetismo.level2).toContain('Ação Menor');
    expect(mimetismo.level2).toContain('3m');
    expect(mimetismo.level3).toContain('Vantagem');
    expect(mimetismo.level3).toContain('+1d6');
  });

  it('Passos sem Pegadas usa aura de 5m, turnos e sem Concentração', () => {
    const passos = find('Passos sem Pegadas')!;
    expect(passos.effect).toContain('5m');
    expect(passos.effect).not.toContain('9m');
    expect(passos.effect).not.toContain('Concentração');
    expect(passos.level1).toContain('2Mm - 1 turnos');
    expect(passos.level1).toContain('Vantagem');
    expect(passos.level2).toContain('1d6 turnos');
    expect(passos.level2).toContain('+2Mm - 1');
    expect(passos.level3).toContain('2d6 turnos');
    expect(passos.level3).toContain('+1d6');
    expect(passos.level3).toContain('sem cobertura');
  });

  it('não usa horas nem minutos nas durações do Ranger', () => {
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

  it('Mestre das Feras escala por nível e tem estatísticas definidas', () => {
    const feras = find('Mestre das Feras')!;
    expect(feras.effect).toContain('Defesa 12');
    expect(feras.effect).toContain('PV 5');
    expect(feras.effect).toContain('metade do seu nível');
    expect(feras.level1).toContain('3d6');
  });

  it('Tiro Imobilizante, Flecha de Fogo e Caçador de Colossos estão fechados', () => {
    const tiro = find('Tiro Imobilizante')!;
    expect(tiro.effect).toContain('meta 13 + Espírito');
    expect(tiro.effect).toContain('Corpo');
    expect(tiro.level1).toContain('2Mm - 1 turnos');

    const flecha = find('Flecha de Fogo')!;
    expect(flecha.effect).toContain('Em Chamas');
    expect(flecha.effect).toContain('dano normal da arma');
    expect(flecha.effect).toContain('Fogo natural');
    expect(flecha.effect).not.toContain('apagar consome 1 Ação');
    expect(flecha.level3).toContain('2Mm + 1 de Fogo natural por turno');

    const cacador = find('Caçador de Colossos')!;
    expect(cacador.effect).toContain('metade dos PV');
    expect(cacador.level3).toContain('+2d6');
  });

  it('Inimigo Favorito referencia os tipos do bestiário', () => {
    const inimigo = find('Inimigo Favorito')!;
    expect(inimigo.effect).toContain('Bestas');
    expect(inimigo.level2).toContain('ambos');
  });
});

describe('Ranger v3.8 — armas à distância', () => {
  const expected: Array<[string, number, boolean]> = [
    ['Zarabatana', 30, false],
    ['Besta de Mão', 35, false],
    ['Boleadeira', 40, false],
    ['Arco Composto', 150, true],
    ['Arco Trovejante', 455, true],
    ['Besta de Dysenai', 1950, true],
  ];

  it('itens novos estão no catálogo oficial com preço e mãos corretos', () => {
    for (const [name, price, twoHanded] of expected) {
      const item = OFFICIAL_ITEMS.find((entry) => entry.name === name);
      expect(item, `item ausente: ${name}`).toBeDefined();
      expect(item?.price).toBe(price);
      expect(item?.category).toBe('arma');
      expect(item?.attribute).toBe('mente');
      expect(item?.hands).toBe(twoHanded ? '2 Mãos' : '1 Mão');
    }
  });

  it('Arco de Éter sobe para 390 PO e é sincronizado com o manual', () => {
    const arco = OFFICIAL_ITEMS.find((entry) => entry.name === 'Arco de Éter');
    expect(arco?.price).toBe(390);
    expect(arco?.isMagic).toBe(true);
    expect(arco?.effect).toContain('2Mm + 5');
    expect(arco?.effect).not.toContain('+1 Mente');
  });

  it('Lança de Dysenai bate com o manual', () => {
    const lanca = OFFICIAL_ITEMS.find(
      (entry) => entry.name === 'Lança de Dysenai'
    );
    expect(lanca?.effect).toContain('2d6 + 6');
    expect(lanca?.effect).not.toContain('+3 Mente');
  });

  it('tabela de armas à distância está em ordem de preço', () => {
    const start = manual.indexOf('## **Armas (Distância)**');
    const end = manual.indexOf('\n## ', start + 1);
    const rows = manual
      .slice(start, end)
      .split('\n')
      .filter((line) => line.startsWith('| Arma |'))
      .map((line) => {
        const cells = line
          .split('|')
          .slice(1, -1)
          .map((cell) => cell.trim());
        return { name: cells[1], price: Number(cells[cells.length - 1]) };
      });

    expect(rows.length).toBeGreaterThan(0);
    const prices = rows.map((row) => row.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(rows.find((row) => row.name === 'Arco de Éter')?.price).toBe(390);
  });

  it('presets de armas estão sincronizados com o manual', () => {
    expect(WEAPONS.some((w) => w.label === 'Arco Longo (2Mm + 1) [2 Mãos]')).toBe(
      true
    );
    expect(
      WEAPONS.some((w) => w.label === 'Besta Pesada (2Mm + 2) [2 Mãos]')
    ).toBe(true);
    expect(
      WEAPONS.find((w) => w.label.startsWith('Besta de Dysenai'))?.twoHanded
    ).toBe(true);
    expect(
      WEAPONS.find((w) => w.label.startsWith('Boleadeira'))?.twoHanded
    ).toBe(false);
  });
});
