import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RACES } from '../../src/data/gameData';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const design = readFileSync(
  new URL('../../docs/DESIGN.md', import.meta.url),
  'utf8'
);
const pequenino = RACES.find((race) => race.name === 'Pequenino');
const manualTrait = manual
  .match(/## \*\*Pequenino\*\*[\s\S]*?Impacto Mecânico: ([^\n]+)/)?.[1]
  ?.replace(/\\\+/g, '+');

const hierarchy =
  'Crítico Caótico > Sucesso Crítico > sucesso normal > falha normal > Falha Crítica > Desastre Caótico';

describe('Pequenino v3.8 — Sorte Inata', () => {
  it('mantém +1 em Mente e o limite de 1×/combate', () => {
    expect(pequenino?.traitName).toBe('Sorte Inata');
    expect(pequenino?.bonus.mente).toBe(1);
    expect(pequenino?.trait).toContain('+1 em Mente');
    expect(pequenino?.trait).toContain('Uma vez por combate');
  });

  it('fica com o melhor entre a rolagem original e a nova, nunca obrigado a aceitar o último resultado', () => {
    expect(pequenino?.trait).toContain(
      'fica com o melhor dos dois resultados'
    );
    expect(pequenino?.trait).toContain(
      'nunca é obrigado a aceitar a nova rolagem'
    );
    expect(pequenino?.trait).toContain(
      'O uso é gasto mesmo quando a rolagem original é mantida'
    );
    expect(pequenino?.trait).not.toContain('assumindo o novo resultado');
  });

  it('define a ordem de qualidade dos resultados e o desempate pelo maior total', () => {
    expect(pequenino?.trait).toContain(hierarchy);
    expect(pequenino?.trait).toContain(
      'entre resultados do mesmo tipo, vale o maior total'
    );
  });

  it('mantém o manual e o catálogo do app sincronizados', () => {
    expect(manualTrait).toBe(pequenino?.trait);
    expect(manualTrait).toContain(hierarchy);
    expect(manual).not.toContain(
      'pode rolar novamente qualquer teste de ataque, esquiva ou resistência que tenha falhado, assumindo o novo resultado'
    );
  });

  it('documenta a decisão no DESIGN.md', () => {
    expect(design).toContain('**Sorte Inata (Pequenino):**');
    expect(design).toContain('fica sempre com o melhor dos dois resultados');
    expect(design).toContain(hierarchy);
    expect(design).toContain(
      'uma Falha Crítica na rerrolagem nunca piora uma falha normal'
    );
  });
});
