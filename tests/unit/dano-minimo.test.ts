import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { calculateDamage } from '../../src/shared/damage';
import { GLOSSARY } from '../../src/data/glossary';
import { calculateDamageTool } from '../../functions/_lib/mcp/calculators';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const design = readFileSync(
  new URL('../../docs/DESIGN.md', import.meta.url),
  'utf8'
);
const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');

describe('Dano mínimo 1 — v4.0 rodada 3', () => {
  it('aplica mínimo 1 após a redução em todos os tipos de dano', () => {
    expect(calculateDamage(30, 'fisico', 10, 0)).toEqual({
      final: 20,
      minimum: 1,
      reduction: 10,
    });
    expect(calculateDamage(9, 'fisico', 100, 0)).toEqual({
      final: 1,
      minimum: 1,
      reduction: 100,
    });
    expect(calculateDamage(8, 'fisico', 8, 0).final).toBe(1);
    expect(calculateDamage(1, 'fisico', 0, 0).final).toBe(1);
    expect(calculateDamage(5, 'elemental', 0, 4).final).toBe(1);
    expect(calculateDamage(10, 'mistico', 0, 12).final).toBe(1);
    expect(calculateDamage(10, 'psiquico', 0, 30)).toEqual({
      final: 1,
      minimum: 1,
      reduction: 15,
    });
    expect(calculateDamage(10, 'radiante', 0, 30).final).toBe(1);
    expect(calculateDamage(0, 'fisico', 100, 100)).toEqual({
      final: 0,
      minimum: 0,
      reduction: 0,
    });
  });

  it('expõe a fórmula nova no cálculo do MCP', () => {
    const coberto = calculateDamageTool({
      dano: 9,
      tipo: 'fisico',
      resistencia_fisica: 100,
    });
    expect(coberto.minimo).toBe(1);
    expect(coberto.dano_final).toBe(1);
    expect(coberto.formula).toBe('dano_final = max(1, dano_original - reducao)');
    expect(coberto.observacao).toContain('mínimo de 1');
    expect(coberto.observacao).not.toContain('1/3');

    const normal = calculateDamageTool({
      dano: 30,
      tipo: 'fisico',
      resistencia_fisica: 10,
    });
    expect(normal.minimo).toBe(1);
    expect(normal.dano_final).toBe(20);
    expect(normal.observacao).toBeUndefined();
  });

  it('sincroniza manual, README, glossário e DESIGN', () => {
    expect(manual).toContain(
      '**Dano mínimo:** todo ataque bem-sucedido causa pelo menos **1 de dano** depois de qualquer redução'
    );
    expect(manual).not.toContain('mínimo de 1/3');
    expect(manual).not.toContain('Mínimo (1/3)');
    expect(manual).not.toContain('1,5× a sua redução');
    expect(manual).toContain('respeitando o mínimo de 1)');
    expect(manual).toContain('o dano é o **mínimo 1**');
    expect(manual).toContain('o mínimo 1 só entra quando a redução cobre todo o dano');

    expect(readme).toContain(
      '**Dano mínimo:** todo ataque que acerta causa ao menos **1 de dano** após qualquer redução'
    );
    expect(readme).not.toContain('1/3');

    expect(GLOSSARY['dano-minimo'].short).toBe(
      'Mesmo com redução, um ataque que acerta causa ao menos 1 de dano.'
    );
    expect(GLOSSARY['resistencia'].details).not.toContain('1/3');
    expect(GLOSSARY['resistencia'].details).toContain(
      'pelo menos 1 de dano após a redução'
    );

    expect(design).toContain('### 1.27 Dano mínimo 1');
    expect(design).toContain('RELATORIO_DANO_MINIMO_V4.0.md');
    expect(design).toContain('Dano mínimo 1 (sem piso de 1/3)');
  });
});
