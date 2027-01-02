import { describe, expect, it } from 'vitest';
import { describeRoll, performRoll, rollDie } from '../../src/shared/dice';

describe('describeRoll', () => {
  it('reconhece crítico caótico', () => {
    const result = describeRoll([6, 6, 6]);
    expect(result.tagKind).toBe('chaotic_crit');
    expect(result.tag).toContain('CRÍTICO CAÓTICO');
  });

  it('reconhece sucesso crítico com dois 6', () => {
    expect(describeRoll([6, 6, 1]).tagKind).toBe('crit');
    expect(describeRoll([6, 2, 6]).tagKind).toBe('crit');
  });

  it('reconhece desastre caótico', () => {
    expect(describeRoll([1, 1, 1]).tagKind).toBe('chaotic_fail');
  });

  it('reconhece falha crítica com dois 1', () => {
    expect(describeRoll([1, 1, 5]).tagKind).toBe('fail');
  });

  it('reconhece proeza menor', () => {
    const result = describeRoll([4, 4, 4]);
    expect(result.tagKind).toBe('feat');
    expect(result.tag).toContain('PROEZA MENOR');
  });

  it('não marca rolagens comuns', () => {
    expect(describeRoll([2, 3, 5]).tagKind).toBeNull();
    expect(describeRoll([6]).tagKind).toBeNull();
  });
});

describe('performRoll', () => {
  it('rola 3d6 dentro da faixa', () => {
    for (let index = 0; index < 300; index += 1) {
      const result = performRoll('3d6', 0);
      expect(result.dice).toHaveLength(3);
      expect(result.kept).toHaveLength(3);
      expect(result.dropped).toBeUndefined();
      for (const die of result.dice) {
        expect(die).toBeGreaterThanOrEqual(1);
        expect(die).toBeLessThanOrEqual(6);
      }
      expect(result.total).toBe(
        result.kept.reduce((sum, die) => sum + die, 0)
      );
    }
  });

  it('vantagem descarta o menor dado', () => {
    for (let index = 0; index < 300; index += 1) {
      const result = performRoll('adv');
      expect(result.dice).toHaveLength(4);
      expect(result.kept).toHaveLength(3);
      const sorted = [...result.dice].sort((a, b) => a - b);
      expect(result.dropped).toBe(sorted[0]);
      expect(result.total).toBe(
        sorted.slice(1).reduce((sum, die) => sum + die, 0)
      );
    }
  });

  it('desvantagem descarta o maior dado', () => {
    for (let index = 0; index < 300; index += 1) {
      const result = performRoll('dis');
      const sorted = [...result.dice].sort((a, b) => a - b);
      expect(result.dropped).toBe(sorted[3]);
      expect(result.total).toBe(
        sorted.slice(0, 3).reduce((sum, die) => sum + die, 0)
      );
    }
  });

  it('aplica modificador', () => {
    const result = performRoll('3d6', 5);
    expect(result.total).toBe(
      result.kept.reduce((sum, die) => sum + die, 0) + 5
    );
  });

  it('2Mm - 1 fica entre 1 e 3', () => {
    for (let index = 0; index < 300; index += 1) {
      const result = performRoll('2Mm - 1');
      expect(result.dice).toHaveLength(1);
      expect(result.total).toBeGreaterThanOrEqual(1);
      expect(result.total).toBeLessThanOrEqual(3);
    }
  });
});

describe('rollDie', () => {
  it('nunca sai da faixa', () => {
    for (let index = 0; index < 500; index += 1) {
      const value = rollDie(6);
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(6);
    }
  });
});
