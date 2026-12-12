import { describe, expect, it } from 'vitest';
import {
  authorSignature,
  parseData,
  parseKind,
  parseVisibility,
  toRemoteCreation,
  validateCreation,
  type CreationRow,
} from '../../functions/_lib/creations';

describe('authorSignature', () => {
  it('usa a parte local do e-mail', () => {
    expect(authorSignature('bruno@email.com')).toBe('@bruno');
    expect(authorSignature('ana.ui@example.com')).toBe('@ana.ui');
  });

  it('normaliza espaços e maiúsculas', () => {
    expect(authorSignature('  Bruno@Email.com ')).toBe('@bruno');
  });

  it('tem fallback quando não há parte local', () => {
    expect(authorSignature('@email.com')).toBe('@aventureiro');
  });

  it('limita o tamanho da assinatura', () => {
    expect(authorSignature(`${'a'.repeat(60)}@x.com`)).toHaveLength(33);
  });
});

describe('parseVisibility e parseKind', () => {
  it('reconhece público e privado', () => {
    expect(parseVisibility('public')).toBe('public');
    expect(parseVisibility('private')).toBe('private');
    expect(parseVisibility(undefined)).toBe('private');
  });

  it('só aceita item ou monstro', () => {
    expect(parseKind('item')).toBe('item');
    expect(parseKind('monster')).toBe('monster');
    expect(() => parseKind('spell')).toThrow();
  });
});

describe('validateCreation', () => {
  const id = 'custom-11111111-2222-3333-4444-555555555555';

  it('aceita criação válida', () => {
    expect(validateCreation(id, 'Adaga', { effect: 'x' })).toEqual({
      id,
      name: 'Adaga',
    });
  });

  it('recusa id, nome ou conteúdo inválidos', () => {
    expect(() => validateCreation('abc', 'Adaga', {})).toThrow();
    expect(() => validateCreation(id, '  ', {})).toThrow();
    expect(() => validateCreation(id, 'Adaga', [])).toThrow();
    expect(() => validateCreation(id, 'Adaga', null)).toThrow();
  });

  it('recusa criação acima de 32 KB', () => {
    expect(() =>
      validateCreation(id, 'Adaga', { notes: 'x'.repeat(33 * 1024) })
    ).toThrow();
  });
});

describe('toRemoteCreation', () => {
  const row: CreationRow = {
    id: 'custom-1',
    author_id: 'acc-1',
    kind: 'item',
    name: 'Adaga',
    data_json: JSON.stringify({ id: 'custom-1', effect: 'x' }),
    visibility: 'public',
    version: 3,
    created_at: 1,
    updated_at: 2,
    deleted_at: null,
  };

  it('expõe metadados e dados', () => {
    const remote = toRemoteCreation(row, {
      signature: '@bruno',
      name: 'Bruno',
    });
    expect(remote.authorSignature).toBe('@bruno');
    expect(remote.version).toBe(3);
    expect(remote.visibility).toBe('public');
    expect(remote.data).toEqual({ id: 'custom-1', effect: 'x' });
  });

  it('trata JSON inválido como nulo', () => {
    const remote = toRemoteCreation(
      { ...row, data_json: 'não é json' },
      { signature: '@bruno', name: 'Bruno' }
    );
    expect(remote.data).toBeNull();
    expect(parseData('não é json')).toBeNull();
  });
});
