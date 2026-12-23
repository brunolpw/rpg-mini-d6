import { describe, expect, it } from 'vitest';
import {
  CODE_ALPHABET,
  CONDITIONS_LIMIT,
  conditionsFromSheet,
  generateCode,
  normalizeCode,
  parseState,
  summaryFromSheet,
} from '../../functions/_lib/rooms';
import { SHEET_VERSION } from '../../src/components/sheet/model';

describe('normalizeCode', () => {
  it('normaliza e valida o código', () => {
    expect(normalizeCode(' abc123 ')).toBe('ABC123');
    expect(normalizeCode('a-b c!1 2 3')).toBe('ABC123');
  });

  it('recusa códigos com tamanho errado', () => {
    expect(normalizeCode('ABC12')).toBe('');
    expect(normalizeCode('ABC1234')).toBe('');
    expect(normalizeCode(undefined)).toBe('');
  });
});

describe('generateCode', () => {
  it('gera 6 caracteres do alfabeto permitido', () => {
    for (let index = 0; index < 100; index += 1) {
      const code = generateCode();
      expect(code).toHaveLength(6);
      for (const char of code) {
        expect(CODE_ALPHABET).toContain(char);
      }
    }
  });
});

describe('parseState', () => {
  it('normaliza estado vazio ou inválido', () => {
    expect(parseState(null)).toEqual({
      combat: { active: false, round: 1, turnIndex: 0, order: [] },
      roster: {},
    });
    expect(parseState('não é json').roster).toEqual({});
  });

  it('normaliza roster antigo sem shareMode', () => {
    const state = parseState(
      JSON.stringify({
        combat: { active: true, round: 2, turnIndex: 1, order: ['a'] },
        roster: {
          a: {
            accountId: 'acc',
            name: 'Aria',
            summary: { pv: 9, pvMax: 9 },
            conditions: ['Caído'],
            updatedAt: 5,
          },
        },
      })
    );

    expect(state.combat.active).toBe(true);
    expect(state.combat.round).toBe(2);
    expect(state.roster.a.shareMode).toBe('summary');
    expect(state.roster.a.conditions).toEqual(['Caído']);
  });
});

describe('summaryFromSheet', () => {
  it('calcula defesas e campos', () => {
    const summary = summaryFromSheet({
      sheetVersion: SHEET_VERSION,
      raceId: 'humano',
      classId: 'guerreiro',
      level: 3,
      corpo: 5,
      espirito: 2,
      shieldBonus: 1,
      defenseBonus: 2,
      magicDefenseBonus: 1,
      pvCurrent: 12,
      pvMax: 18,
      ppCurrent: 4,
      ppMax: 6,
      initiativeBonus: 2,
    });

    expect(summary.defense).toBe(10 + 5 + 1 + 2);
    expect(summary.magicDefense).toBe(10 + 2 + 1);
    expect(summary.level).toBe(3);
    expect(summary.pv).toBe(12);
    expect(summary.initiativeBonus).toBe(2);
  });

  it('tolera dados ausentes', () => {
    const summary = summaryFromSheet(null);
    expect(summary.pvMax).toBe(1);
    expect(summary.ppMax).toBe(1);
    expect(summary.defense).toBe(10);
  });
});

describe('conditionsFromSheet', () => {
  it('formata condições com duração', () => {
    expect(
      conditionsFromSheet({
        conditions: [
          { name: 'Caído', duration: '2 turnos' },
          'Envenenado',
        ],
      })
    ).toEqual(['Caído (2 turnos)', 'Envenenado']);
  });

  it('limita a quantidade de condições', () => {
    const list = Array.from({ length: CONDITIONS_LIMIT + 5 }, (_, index) => ({
      name: `c${index}`,
    }));
    expect(conditionsFromSheet({ conditions: list })).toHaveLength(
      CONDITIONS_LIMIT
    );
  });
});
