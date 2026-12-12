import { describe, expect, it } from 'vitest';
import {
  MAX_SHEET_BYTES,
  isValidSheetId,
  isValidSheetName,
  isValidSheetPayload,
  sheetByteSize,
} from '../../src/shared/sheet';

describe('isValidSheetId', () => {
  it('aceita uuid e ids customizados', () => {
    expect(isValidSheetId('745930d4-d4a8-44e1-85ba-7448003af441')).toBe(true);
    expect(isValidSheetId('custom-11111111-2222-3333-4444-555555555555')).toBe(
      true
    );
  });

  it('recusa ids curtos ou com caracteres inválidos', () => {
    expect(isValidSheetId('abc')).toBe(false);
    expect(isValidSheetId('tem espaço aqui')).toBe(false);
    expect(isValidSheetId('a'.repeat(80))).toBe(false);
    expect(isValidSheetId(42)).toBe(false);
  });
});

describe('isValidSheetName', () => {
  it('aceita nomes normais', () => {
    expect(isValidSheetName('Aria')).toBe(true);
  });

  it('recusa vazio, espaços e nomes longos', () => {
    expect(isValidSheetName('')).toBe(false);
    expect(isValidSheetName('   ')).toBe(false);
    expect(isValidSheetName('a'.repeat(121))).toBe(false);
  });
});

describe('isValidSheetPayload', () => {
  const base = {
    id: '745930d4-d4a8-44e1-85ba-7448003af441',
    name: 'Aria',
    level: 1,
  };

  it('aceita ficha válida', () => {
    expect(isValidSheetPayload(base)).toBe(true);
  });

  it('recusa arrays, nulos e sem nome', () => {
    expect(isValidSheetPayload([])).toBe(false);
    expect(isValidSheetPayload(null)).toBe(false);
    expect(isValidSheetPayload({ id: base.id })).toBe(false);
  });

  it('recusa ficha acima do limite', () => {
    const huge = { ...base, notes: 'x'.repeat(MAX_SHEET_BYTES + 10) };
    expect(isValidSheetPayload(huge)).toBe(false);
  });

  it('calcula o tamanho em bytes', () => {
    expect(sheetByteSize({ a: 'b' })).toBeGreaterThan(0);
    expect(sheetByteSize({})).toBe(2);
  });
});
