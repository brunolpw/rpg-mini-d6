import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CREATION_PP_BONUS,
  CREATION_PV_BONUS,
  calculateNaturalResistance,
  calculateTotalMagicResistance,
  calculateTotalPhysicalResistance,
} from '../../src/shared/rules';
import { MONSTER_TIERS } from '../../src/data/monsterData';
import { calculateDamageTool } from '../../functions/_lib/mcp/calculators';
import {
  generateMonster,
  validateMonsterInput,
} from '../../functions/_lib/mcp/monsters';
import {
  generateNpc,
  validateCharacterInput,
} from '../../functions/_lib/mcp/characters';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const design = readFileSync(
  new URL('../../docs/DESIGN.md', import.meta.url),
  'utf8'
);

describe('v3.9 — regras compartilhadas', () => {
  it('define +5 PV/PP de criação e resistência natural floor(atributo ÷ 4)', () => {
    expect(CREATION_PV_BONUS).toBe(5);
    expect(CREATION_PP_BONUS).toBe(5);
    expect(calculateNaturalResistance(3)).toBe(0);
    expect(calculateNaturalResistance(4)).toBe(1);
    expect(calculateNaturalResistance(7)).toBe(1);
    expect(calculateNaturalResistance(10)).toBe(2);
    expect(calculateNaturalResistance(13)).toBe(3);
    expect(calculateNaturalResistance(15)).toBe(3);
    expect(calculateNaturalResistance(18)).toBe(4);
    expect(calculateNaturalResistance(-4)).toBe(0);
    expect(calculateTotalPhysicalResistance(2, 10)).toBe(4);
    expect(calculateTotalMagicResistance(1, 15)).toBe(4);
  });
});

describe('v3.9 — manual e design', () => {
  it('documenta +5 PV/PP, resistência natural ÷ 4 e a regra de dano clara', () => {
    expect(manual).toContain('**Mini-d6 RPG v3.9**');
    expect(manual).toContain('+5 PV fixos');
    expect(manual).toContain('+5 PP fixos');
    expect(manual).toContain('floor(Corpo ÷ 4)');
    expect(manual).toContain('floor(Espírito ÷ 4)');
    expect(manual).toContain('teste de ataque mágico');
    expect(manual).toContain('3d6 + Espírito');
    expect(manual).not.toContain('dano de Energia (soma Espírito)');
    expect(manual).not.toContain('1Mm (soma Mente)');
    expect(manual).toContain(
      'As tabelas de poder listam apenas os dados e o bônus fixo'
    );
    expect(manual).toContain('Forma Robusta (Corpo 15, Resistência Física 2 natural)');
    expect(manual).toContain('3 + 2 = **5**');
    expect(design).toContain('**Versão de referência:** Mini-d6 v3.9');
    expect(design).toContain('### v3.9');
  });

  it('aplica +1 de Res nas criaturas do bestiário e nas faixas do gerador', () => {
    expect(manual).toMatch(/\*\*Atributos:\*\* Corpo: 7 .* Res: 2 \| Atk: 1d3 \+ 1/);
    expect(manual).toMatch(/\*\*Atributos:\*\* Corpo: 13 .* Res: 10 \| Atk: 2d3 \+ 2/);
    expect(manual).toContain('todas as criaturas recebem **+1 de Resistência**');
    const n1 = MONSTER_TIERS.find((tier) => tier.id === 'n1')!;
    const elite = MONSTER_TIERS.find((tier) => tier.id === 'elite')!;
    const lendario = MONSTER_TIERS.find((tier) => tier.id === 'lendario')!;
    expect([n1.resMin, n1.resMax]).toEqual([2, 3]);
    expect([elite.resMin, elite.resMax]).toEqual([9, 11]);
    expect([lendario.resMin, lendario.resMax]).toEqual([13, 16]);
  });
});

describe('v3.9 — MCP: dano, NPCs e monstros', () => {
  it('soma resistência natural ao calcular dano quando atributos são informados', () => {
    const fisico = calculateDamageTool({
      dano: 30,
      tipo: 'fisico',
      resistencia_fisica: 2,
      corpo: 10,
    });
    expect(fisico.resistencia_fisica_natural).toBe(2);
    expect(fisico.resistencia_fisica_total).toBe(4);
    expect(fisico.reducao).toBe(4);
    expect(fisico.dano_final).toBe(26);

    const magico = calculateDamageTool({
      dano: 20,
      tipo: 'elemental',
      resistencia_magica: 1,
      espirito: 15,
    });
    expect(magico.resistencia_magica_natural).toBe(3);
    expect(magico.resistencia_magica_total).toBe(4);
    expect(magico.reducao).toBe(4);
    expect(magico.dano_final).toBe(16);

    const psiquico = calculateDamageTool({
      dano: 20,
      tipo: 'psiquico',
      resistencia_magica: 1,
      espirito: 15,
    });
    expect(psiquico.reducao).toBe(2);
    expect(psiquico.dano_final).toBe(18);
  });

  it('gera e valida NPC com +5 PV/PP e detalha as resistências', () => {
    const result = generateNpc({
      nome: 'Bram',
      raca: 'Anão',
      classe: 'Guerreiro',
    });
    expect(result.validacao.ok).toBe(true);
    expect(result.detalhes.pv.bonus_criacao).toBe(5);
    expect(result.detalhes.pp.bonus_criacao).toBe(5);
    expect(result.detalhes.pv.calculo).toContain('+ 5 =');
    expect(result.detalhes.pp.calculo).toContain('+ 5 =');

    const corpo = result.personagem.atributos.corpo;
    const espirito = result.personagem.atributos.espirito;
    const pvDiceSum = result.detalhes.pv.rolagem_d3.reduce(
      (sum, die) => sum + die,
      0
    );
    const ppDiceSum = result.detalhes.pp.rolagem_d3.reduce(
      (sum, die) => sum + die,
      0
    );
    expect(result.personagem.pv).toBe(corpo + pvDiceSum + 1 + 5);
    expect(result.personagem.pp).toBe(espirito + ppDiceSum + 1 + 5);

    expect(result.detalhes.resistencia_fisica_natural).toBe(
      Math.floor(corpo / 4)
    );
    expect(result.detalhes.resistencia_fisica_armadura).toBe(2);
    expect(result.detalhes.resistencia_fisica).toBe(
      2 + Math.floor(corpo / 4)
    );
    expect(result.detalhes.resistencia_magica_natural).toBe(
      Math.floor(espirito / 4)
    );
    expect(result.detalhes.resistencia_magica).toBe(
      Math.floor(espirito / 4)
    );

    const validated = validateCharacterInput(
      result.personagem as unknown as Record<string, unknown>
    );
    expect(validated.ok).toBe(true);
    expect(validated.resumo.pv).toEqual({
      minimo: corpo + 2 + 1 + 5,
      maximo: corpo + 2 * 3 + 1 + 5,
    });
    expect(validated.resumo.pp).toEqual({
      minimo: espirito + 1 + 1 + 5,
      maximo: espirito + 1 * 3 + 1 + 5,
    });
  });

  it('gera monstro com a faixa de Res +1 do tier', () => {
    const generated = generateMonster({ nome: 'Cobaia', nivel: 1 });
    expect(generated.tier.faixas.resistencia).toEqual([2, 3]);
    expect(generated.monstro.res).toBeGreaterThanOrEqual(2);
    expect(generated.monstro.res).toBeLessThanOrEqual(3);
    expect(generated.validacao.ok).toBe(true);

    const validated = validateMonsterInput(
      generated.monstro as unknown as Record<string, unknown>
    );
    expect(validated.validacao.ok).toBe(true);
  });
});
