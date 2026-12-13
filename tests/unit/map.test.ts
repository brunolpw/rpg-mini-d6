import { describe, expect, it } from 'vitest';
import {
  MAP_MAX_TOKENS,
  defaultMap,
  normalizeMap,
} from '../../functions/_lib/map';

describe('mapa da mesa', () => {
  it('começa com um grid 24x16 vazio', () => {
    expect(defaultMap()).toEqual({
      cols: 24,
      rows: 16,
      cell: 40,
      elements: [],
      tokens: [],
    });
  });

  it('limita tamanho e célula aos valores aceitos', () => {
    const map = normalizeMap({ cols: 999, rows: 1, cell: 999 });
    expect(map.cols).toBe(40);
    expect(map.rows).toBe(8);
    expect(map.cell).toBe(64);
  });

  it('descarta elementos e tokens fora do grid', () => {
    const map = normalizeMap({
      cols: 16,
      rows: 16,
      elements: [
        { id: 'ok', type: 'wall', x: 2, y: 3 },
        { id: 'fora', type: 'wall', x: 99, y: 3 },
        { id: 'tipo', type: 'nuvem', x: 2, y: 2 },
      ],
      tokens: [
        { id: 't1', kind: 'monster', name: 'Goblin', x: 1, y: 1 },
        { id: 't2', kind: 'monster', name: 'Fora', x: 99, y: 1 },
      ],
    });

    expect(map.elements).toHaveLength(1);
    expect(map.elements[0]).toMatchObject({ id: 'ok', type: 'wall', x: 2, y: 3 });
    expect(map.tokens).toHaveLength(1);
    expect(map.tokens[0]).toMatchObject({ id: 't1', x: 1, y: 1 });
  });

  it('normaliza porta, cor e texto', () => {
    const map = normalizeMap({
      elements: [
        { id: 'd', type: 'door', x: 1, y: 1, dir: 'v' },
        { id: 'f', type: 'floor', x: 2, y: 2, color: '#ff8800' },
        { id: 'l', type: 'label', x: 3, y: 3, text: '  Templo  ' },
        { id: 'x', type: 'floor', x: 4, y: 4, color: 'vermelho' },
      ],
      tokens: [
        {
          id: 't',
          kind: 'character',
          name: 'Ana',
          color: '#123456',
          x: 5,
          y: 5,
        },
      ],
    });

    expect(map.elements.find((element) => element.id === 'd')?.dir).toBe('v');
    expect(map.elements.find((element) => element.id === 'f')?.color).toBe(
      '#ff8800'
    );
    expect(map.elements.find((element) => element.id === 'l')?.text).toBe(
      'Templo'
    );
    expect(map.elements.find((element) => element.id === 'x')?.color).toBe(
      undefined
    );
    expect(map.tokens[0]).toMatchObject({ color: '#123456', kind: 'character' });
  });

  it('limita a quantidade de tokens', () => {
    const tokens = Array.from({ length: 120 }, (_, index) => ({
      id: `t${index}`,
      kind: 'monster',
      name: `Monstro ${index}`,
      x: index % 10,
      y: Math.floor(index / 10) % 10,
    }));

    const map = normalizeMap({ tokens });
    expect(map.tokens).toHaveLength(MAP_MAX_TOKENS);
  });

  it('rejeita payload que não é objeto', () => {
    expect(() => normalizeMap(null)).toThrow();
    expect(() => normalizeMap('mapa')).toThrow();
  });
});
