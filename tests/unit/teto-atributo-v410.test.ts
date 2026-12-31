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

describe('v4.1 — teto de atributo só na criação', () => {
  it('manual limita 10 à criação e permite passar disso na progressão', () => {
    expect(manual).toContain(
      'Nenhum atributo na **criação de personagem (Nível 1)** pode ultrapassar 10'
    );
    expect(manual).toContain('O teto de 10 vale só na criação');
  });

  it('campo de atributo da ficha não trava em 10', () => {
    expect(attributesSection).not.toContain('max={10}');
  });

  it('rolagem de criação continua limitada entre 4 e 10', () => {
    expect(characterSheet).toContain('Math.max(4, Math.min(10,');
  });
});
