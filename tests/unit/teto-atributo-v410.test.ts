import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const attributesSection = readFileSync(
  new URL('../../src/components/sheet/AttributesSection.tsx', import.meta.url),
  'utf8'
);
const characterSheet = readFileSync(
  new URL('../../src/components/CharacterSheet.tsx', import.meta.url),
  'utf8'
);

describe('v4.1 — sem regra escrita de teto de atributo', () => {
  it('manual não traz teto/piso de atributo na criação', () => {
    expect(manual).not.toContain('pode ultrapassar 10 ou ser menor que 4');
    expect(manual).not.toContain('teto de 10');
    expect(manual).not.toContain('respeitando o teto');
  });

  it('campo de atributo da ficha não trava em 10', () => {
    expect(attributesSection).not.toContain('max={10}');
  });

  it('rolagem de criação não impõe clamp 4–10', () => {
    expect(characterSheet).not.toContain('Math.max(4, Math.min(10,');
  });
});
