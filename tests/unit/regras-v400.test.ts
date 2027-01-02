import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CREATION_PP_BONUS,
  CREATION_PV_BONUS,
  calculateNaturalResistance,
  calculatePhysicalDefense,
  calculateTotalMagicResistance,
  calculateTotalPhysicalResistance,
  physicalDefenseAttribute,
} from '../../src/shared/rules';
import { MONSTER_TIERS } from '../../src/data/monsterData';
import { CLASSES, RACES } from '../../src/data/gameData';
import { CONDITION_OPTIONS } from '../../src/components/sheet/model';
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

describe('v4.0 — regras compartilhadas', () => {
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

describe('v4.0 — manual e design', () => {
  it('documenta +5 PV/PP, resistência natural ÷ 4 e a regra de dano clara', () => {
    expect(manual).toContain('**Mini-d6 RPG v4.0**');
    expect(manual).toContain('+5 PV fixos');
    expect(manual).toContain('+5 PP fixos');
    expect(manual).toContain('floor(Corpo ÷ 4)');
    expect(manual).toContain('floor(Espírito ÷ 4)');
    expect(manual).not.toContain('floor(Corpo ÷ 2)');
    expect(manual).not.toContain('floor(Espírito ÷ 2)');
    expect(manual).toContain('teste de ataque mágico');
    expect(manual).toContain('3d6 + Espírito');
    expect(manual).not.toContain('dano de Energia (soma Espírito)');
    expect(manual).not.toContain('1Mm (soma Mente)');
    expect(manual).toContain(
      'As tabelas de poder listam apenas os dados e o bônus fixo'
    );
    expect(manual).toContain('Forma Robusta (Corpo 15, Resistência Física 2 natural)');
    expect(manual).toContain('3 + 2 = **5**');
    expect(manual).toContain('floor(Corpo da forma ÷ 4)');
    expect(design).toContain('**Versão de referência:** Mini-d6 v4.0');
    expect(design).toContain('### v4.0');
    expect(design).toContain('### v3.10');
    expect(design).toContain('Zombaria Viciosa');
    expect(design).toContain('1.24 Decisão final da v4.0');
    expect(design).toContain('V1');
    expect(design).toContain('floor(Corpo ÷ 4)');
  });

  it('documenta PV/PP Extra, rerrolagem, dano natural e condições simplificadas', () => {
    expect(manual).toContain('## **PV Extra e PP Extra**');
    expect(manual).toContain('Fontes diferentes acumulam; mesma fonte não');
    expect(manual).toContain('da fonte **mais antiga**');
    expect(manual).toContain('**Rerrolagens:**');
    expect(manual).toContain('**Dano elemental natural:**');
    expect(manual).toContain('ignora a Resistência Mágica e o `Res`');
    expect(manual).toContain('| Congelado |');
    expect(manual).toContain('| Eletrocutado |');
    expect(manual).not.toContain('Até o alvo gastar uma Ação para apagar o fogo');
    expect(manual).not.toContain('repete o teste no fim de cada turno');
    expect(manual).toContain('**Em Chamas e Envenenado:** não têm remoção genérica');
    expect(manual).toContain('se já estiverem com PP cheio, o bônus vira **PP Extra**');
    expect(manual).toContain('o bônus vira **PV Extra**');
  });

  it('Draconato vira +0 atributo com poder natural de sopro e sem resistência oficial', () => {
    const draconato = RACES.find((race) => race.id === 'draconato')!;
    expect(draconato.bonus).toEqual({ corpo: 0, mente: 0, espirito: 0 });
    expect(draconato.trait).toContain('poder natural Sopro Elemental');
    expect(draconato.trait).toContain('Ação Menor');
    expect(draconato.trait).toContain('inclusive aliados');
    expect(draconato.trait).toContain('Defesa Mágica');
    expect(draconato.trait).toContain('metade do maior entre Corpo e Espírito');
    expect(draconato.trait).toContain('Custo fixo de 3 PP');
    expect(draconato.trait).not.toContain('4 PP');
    expect(draconato.trait).not.toContain('5 PP');
    expect(draconato.trait).not.toContain('+1 em Corpo');
    expect(manual).toContain('Sopro Elemental (Poder Natural)');
    expect(manual).toContain('não funciona enquanto estiver transformado por *Forma Selvagem*');
    expect(design).toContain('Não tem resistência elemental** por decisão de design');
    expect(design).toContain('Toque Primordial* (2 PP');
  });

  it('expõe Congelado e Eletrocutado no seletor de condições do app', () => {
    expect(CONDITION_OPTIONS).toContain('Congelado');
    expect(CONDITION_OPTIONS).toContain('Eletrocutado');
  });

  it('define Defesa Física por atributo principal da classe e restringe armadura de Corpo', () => {
    expect(physicalDefenseAttribute('mente')).toBe('mente');
    expect(physicalDefenseAttribute('corpo')).toBe('corpo');
    expect(physicalDefenseAttribute('espirito')).toBe('corpo');
    expect(physicalDefenseAttribute('mente', 'corpo')).toBe('corpo');
    expect(physicalDefenseAttribute('mente', 'mente')).toBe('mente');

    expect(calculatePhysicalDefense('mente', 5, 10, 2, 'mente')).toEqual({
      attribute: 'mente',
      base: 10,
      external: 2,
      total: 22,
    });
    expect(calculatePhysicalDefense('mente', 5, 10, 0, 'corpo').total).toBe(15);
    expect(calculatePhysicalDefense('espirito', 5, 10, 1).total).toBe(16);
    expect(calculatePhysicalDefense('corpo', 10, 5, 9).external).toBe(9);
    expect(calculatePhysicalDefense('corpo', 10, 5, 9).total).toBe(29);

    const byId = Object.fromEntries(CLASSES.map((cls) => [cls.id, cls]));
    for (const id of ['ladino', 'ranger', 'bardo']) {
      expect(byId[id].primaryAttr).toBe('mente');
    }
    for (const id of ['barbaro', 'guerreiro', 'paladino', 'mago', 'druida', 'clerigo']) {
      expect(byId[id].primaryAttr).not.toBe('mente');
    }
    expect(manual).toContain('é **Mente** para classes cujo atributo principal é Mente');
    expect(manual).toContain('não pode usar armadura de Corpo');
    expect(manual).toContain('**Reação, 1×/rodada.** Quando um ataque físico visível');
    expect(manual).not.toContain('Esquiva Opcional');
  });

  it('aplica +1 de Res nas criaturas do bestiário e nas faixas do gerador', () => {
    expect(manual).toMatch(/\*\*Atributos:\*\* Corpo: 7 .* Res: 2 \| Atk: 2Mm/);
    expect(manual).toMatch(/\*\*Atributos:\*\* Corpo: 13 .* Res: 11 \| Atk: 2Mm \+ 7/);
    expect(manual).toContain('todas as criaturas recebem **+1 de Resistência**');
    const n1 = MONSTER_TIERS.find((tier) => tier.id === 'n1')!;
    const n5 = MONSTER_TIERS.find((tier) => tier.id === 'n5')!;
    const elite = MONSTER_TIERS.find((tier) => tier.id === 'elite')!;
    const supremo = MONSTER_TIERS.find((tier) => tier.id === 'supremo')!;
    const lendario = MONSTER_TIERS.find((tier) => tier.id === 'lendario')!;
    expect([n1.resMin, n1.resMax]).toEqual([2, 3]);
    expect([n5.defMin, n5.defMax]).toEqual([17, 20]);
    expect([n5.resMin, n5.resMax]).toEqual([8, 9]);
    expect([elite.defMin, elite.defMax]).toEqual([19, 22]);
    expect([elite.resMin, elite.resMax]).toEqual([10, 12]);
    expect([supremo.pvMin, supremo.pvMax]).toEqual([80, 115]);
    expect([supremo.defMin, supremo.defMax]).toEqual([19, 21]);
    expect([supremo.resMin, supremo.resMax]).toEqual([10, 11]);
    expect([lendario.resMin, lendario.resMax]).toEqual([13, 16]);
  });
});

describe('v4.0 — MCP: dano, NPCs e monstros', () => {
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
    expect(psiquico.resistencia_magica_natural).toBe(3);
    expect(psiquico.resistencia_magica_total).toBe(4);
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
    const mmSum = (faces: number[]) =>
      faces.reduce((sum, face) => sum + (face >= 4 ? 2 : 1), 0);
    const pvDiceSum = mmSum(result.detalhes.pv.rolagem_mm);
    const ppDiceSum = mmSum(result.detalhes.pp.rolagem_mm);
    // Guerreiro: PV 2Mm + 2, PP 2Mm (média exata das antigas fórmulas)
    expect(result.personagem.pv).toBe(corpo + pvDiceSum + 2 + 5);
    expect(result.personagem.pp).toBe(espirito + ppDiceSum + 0 + 5);

    expect(result.detalhes.resistencia_fisica_natural).toBe(
      Math.floor(corpo / 4)
    );
    expect(result.detalhes.resistencia_fisica_armadura).toBe(1);
    expect(result.detalhes.resistencia_fisica).toBe(
      1 + Math.floor(corpo / 4)
    );
    expect(result.detalhes.bonus_externo_defesa).toBe(2);
    expect(result.detalhes.bonus_externo_defesa_aplicado).toBe(2);
    expect(result.detalhes.defesa_fisica).toBe(10 + corpo + 2);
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
      minimo: corpo + 2 + 2 + 5,
      maximo: corpo + 4 + 2 + 5,
    });
    expect(validated.resumo.pp).toEqual({
      minimo: espirito + 2 + 0 + 5,
      maximo: espirito + 4 + 0 + 5,
    });
  });

  it('usa Mente na Defesa Física das classes de Mente e respeita a restrição de armadura de Corpo', () => {
    const ladino = generateNpc({
      nome: 'Lira',
      raca: 'Humano',
      classe: 'Ladino',
    });
    expect(ladino.validacao.ok).toBe(true);
    expect(ladino.detalhes.atributo_defesa_fisica).toBe('mente');
    expect(ladino.detalhes.defesa_fisica).toBe(
      10 +
        ladino.personagem.atributos.mente +
        ladino.detalhes.bonus_externo_defesa_aplicado
    );

    const ladinoComArmaduraCorpo = generateNpc({
      nome: 'Lira',
      raca: 'Humano',
      classe: 'Ladino',
      equipamento: ['Couro Trabalhado'],
    });
    expect(ladinoComArmaduraCorpo.validacao.ok).toBe(true);
    expect(ladinoComArmaduraCorpo.detalhes.atributo_defesa_fisica).toBe('corpo');
    expect(ladinoComArmaduraCorpo.detalhes.defesa_fisica).toBe(
      10 +
        ladinoComArmaduraCorpo.personagem.atributos.corpo +
        ladinoComArmaduraCorpo.detalhes.bonus_externo_defesa_aplicado
    );
    expect(
      ladinoComArmaduraCorpo.detalhes.bonus_externo_defesa_aplicado
    ).toBe(1);

    const mago = generateNpc({
      nome: 'Nilo',
      raca: 'Humano',
      classe: 'Mago',
    });
    expect(mago.detalhes.atributo_defesa_fisica).toBe('corpo');
    expect(mago.detalhes.defesa_fisica).toBe(
      10 +
        mago.personagem.atributos.corpo +
        mago.detalhes.bonus_externo_defesa_aplicado
    );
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
