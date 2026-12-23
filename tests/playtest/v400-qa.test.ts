import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BESTIARY } from '../../functions/_lib/mcp/manual';

/**
 * Bateria de QA v4.0 — mede o impacto das mudanças de base:
 * - PV/PP Extra (economia de descanso e recursos);
 * - condições simplificadas (Em Chamas/Envenenado) e dano natural;
 * - poderes novos do Druida (Bênção, Raízes, Bagas, Toque);
 * - Sopro Elemental do Draconato (antigo × poder natural) e resistência elemental.
 *
 * Não altera regras por si só. Gera JSON em qa/v4.0/resultados-qa-v400.json
 * quando WRITE_PLAYTEST_RESULTS=1.
 */

type Rng = () => number;
type RollMode = 'normal' | 'vantagem' | 'desvantagem';

function mulberry32(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rollD6(rng: Rng): number {
  return Math.floor(rng() * 6) + 1;
}

function rollD3(rng: Rng): number {
  return Math.ceil(rollD6(rng) / 2);
}

function rollDice(rng: Rng, count: number, sides: 3 | 6): number {
  let total = 0;
  for (let i = 0; i < count; i += 1) {
    total += sides === 3 ? rollD3(rng) : rollD6(rng);
  }
  return total;
}

function roll3d6(rng: Rng, mode: RollMode = 'normal'): number {
  const dice = [rollD6(rng), rollD6(rng), rollD6(rng)];
  if (mode === 'normal') return dice.reduce((a, b) => a + b, 0);
  dice.push(rollD6(rng));
  dice.sort((a, b) => a - b);
  const used =
    mode === 'vantagem' ? dice.slice(1) : dice.slice(0, 3);
  return used.reduce((a, b) => a + b, 0);
}

function successProbability(
  attr: number,
  meta: number,
  mode: RollMode = 'normal',
  trials = 30000,
  seed = 424242
): number {
  const rng = mulberry32(seed + attr * 1000 + meta * 10 + mode.length);
  let successes = 0;
  for (let i = 0; i < trials; i += 1) {
    if (roll3d6(rng, mode) + attr >= meta) successes += 1;
  }
  return successes / trials;
}

function expectedValue(
  trials: number,
  seed: number,
  fn: (rng: Rng) => number
): number {
  const rng = mulberry32(seed);
  let total = 0;
  for (let i = 0; i < trials; i += 1) total += fn(rng);
  return total / trials;
}

const round = (value: number, digits = 2) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

const getMonster = (name: string) => {
  const monster = BESTIARY.find((entry) => entry.nome === name);
  if (!monster) throw new Error(`Monstro ausente: ${name}`);
  return monster;
};

const goblin = getMonster('Goblin');
const gigante = getMonster('Gigante da Colina');
const anhangá = getMonster('Anhangá');
const dragão = getMonster('Dragão Ancestral');
const tau = getMonster('Tau');

/**
 * Dano esperado após redução, respeitando o mínimo de 1/3 do dano original.
 * Usado apenas como aproximação analítica de QA (média dos dados).
 */
function afterReduction(original: number, reduction: number): number {
  const minimum = Math.max(1, Math.floor(original / 3));
  return Math.max(minimum, original - Math.max(0, reduction));
}

function buildConditionReport() {
  const targets = [
    { nome: goblin.nome, nivel: 1, res: goblin.res ?? 0, corpo: goblin.corpo ?? 0, mag: goblin.mag ?? 10 },
    { nome: gigante.nome, nivel: 5, res: gigante.res ?? 0, corpo: gigante.corpo ?? 0, mag: gigante.mag ?? 10 },
    { nome: dragão.nome, nivel: 10, res: dragão.res ?? 0, corpo: dragão.corpo ?? 0, mag: dragão.mag ?? 10 },
  ];

  // Flecha de Fogo (Ranger): duração 1/2/2; NP3 2d3 por turno.
  const flechaRanks = [
    { rank: 1, duration: 1, dice: 1, firePerTurn: 1 },
    { rank: 2, duration: 2, dice: 1, firePerTurn: 1 },
    { rank: 3, duration: 2, dice: 2, firePerTurn: 2 },
  ];
  const flecha = targets.map((target) => ({
    alvo: target.nome,
    nivel: target.nivel,
    res: target.res,
    ranks: flechaRanks.map((entry) => {
      const rawPerTurn = entry.firePerTurn * 2; // média de 1d3 = 2
      const oldPerTurn = afterReduction(rawPerTurn, target.res);
      return {
        rank: entry.rank,
        duracao: entry.duration,
        dano_medio_por_turno_antes: rawPerTurn,
        dano_natural_total: round(rawPerTurn * entry.duration, 2),
        dano_magico_antigo_estimado: round(oldPerTurn * entry.duration, 2),
        observacao:
          'Regra antiga também permitia apagar com 1 Ação; a coluna antiga não desconta essa Ação.',
      };
    }),
  }));

  // Lâmina Venenosa: antes repetia Corpo no fim de cada turno; agora 1d3/1d3+1 turnos.
  const ladinoMente = 9;
  const lamina = targets.map((target) => {
    const meta = 12 + ladinoMente;
    const oldPass = successProbability(target.corpo, meta, 'normal', 30000, 7100);
    const oldExpectedTurns = oldPass > 0.01 ? round(1 / oldPass, 2) : '>100';
    const newExpectedTurnsNp1 = 2; // média de 1d3
    const newExpectedTurnsNp2 = 2.5; // média de 1d3+1
    const poisonPerTurnNp3 = 2;
    return {
      alvo: target.nome,
      corpo: target.corpo,
      meta_teste_antigo: meta,
      chance_passer_antigo: round(oldPass, 4),
      turnos_envenenado_antigo_estimado: oldExpectedTurns,
      turnos_envenenado_novo_np1: newExpectedTurnsNp1,
      turnos_envenenado_novo_np2: newExpectedTurnsNp2,
      dano_veneno_natural_np3_medio: round(poisonPerTurnNp3 * 2, 2),
      observacao:
        'Antigo sem teto de duração explícito; novo tem duração fixa 1d3 ou 1d3+1 (NP2) e dano natural no NP3.',
    };
  });

  // Toque Primordial (Druida): dano direto médio + condição por 1d3 turnos.
  const toqueTargets = [
    { nivel: 1, mag: goblin.mag ?? 11, res: goblin.res ?? 0, alvo: goblin.nome },
    { nivel: 5, mag: gigante.mag ?? 19, res: gigante.res ?? 0, alvo: gigante.nome },
    { nivel: 10, mag: dragão.mag ?? 21, res: dragão.res ?? 0, alvo: dragão.nome },
  ];
  const druidaEspirito: Record<number, number> = { 1: 10, 5: 12, 10: 14 };
  const toqueRanks = [1, 2, 3];
  const toqueDice: Record<number, [number, number]> = {
    1: [1, 6],
    2: [2, 3],
    3: [2, 6],
  };
  const toque = toqueTargets.map((target) => {
    const spirit = druidaEspirito[target.nivel];
    const hit = successProbability(spirit, target.mag, 'normal', 30000, 8200);
    return {
      alvo: target.alvo,
      nivel: target.nivel,
      def_magica: target.mag,
      res: target.res,
      chance_acerto: round(hit, 4),
      ranks: toqueRanks.map((rank) => {
        const [count, sides] = toqueDice[rank];
        const diceAvg = count * (sides === 3 ? 2 : 3.5);
        const directRaw = diceAvg + spirit;
        const directAfterRes = afterReduction(directRaw, target.res);
        const conditionTurns = 2; // média de 1d3
        const conditionDmgPerTurn = rank >= 1 ? 2 : 0; // Em Chamas/Envenenado/Eletrocutado: 1d3 natural
        const conditionTotal = conditionDmgPerTurn * conditionTurns;
        const expectedDirect = hit * directAfterRes;
        const expectedCondition =
          rank === 1 || rank === 2 || rank === 3 ? hit * conditionTotal : 0;
        return {
          rank,
          pp: 2,
          dados: `${count}d${sides}`,
          dano_direto_medio: round(diceAvg, 2),
          dano_direto_medio_com_espirito: round(directRaw, 2),
          dano_direto_apos_res: round(directAfterRes, 2),
          condicao_dano_natural_medio: conditionTotal,
          condicao_turnos_medio: conditionTurns,
          dano_total_esperado_por_uso: round(expectedDirect + expectedCondition, 2),
          dano_total_por_pp: round((expectedDirect + expectedCondition) / 2, 2),
          observacao:
            'Fogo/Elétrico/Veneno causam dano natural por turno; Frio (Congelado) não causa dano, só Desvantagem e -2m. Veneno também aplica Desvantagem em ataques/testes.',
        };
      }),
    };
  });

  return {
    alvos: targets,
    flecha_de_fogo: flecha,
    lamina_venenosa: lamina,
    toque_primordial: toque,
  };
}

function buildDruidReport() {
  const partySize = 4;
  const shortRestsPerDay = 2;
  const traitExtraPpPerMemberPerRest = 1;
  const levels = [1, 5, 10];
  const spiritByLevel: Record<number, number> = { 1: 10, 5: 12, 10: 14 };
  const evenLevelUps: Record<number, number> = { 1: 0, 5: 2, 10: 5 };
  const trait = levels.map((level) => {
    const ppMaxApprox =
      spiritByLevel[level] + 5 + 5 + evenLevelUps[level] * 1.5;
    const extraPerMemberPerDay = traitExtraPpPerMemberPerRest * shortRestsPerDay;
    return {
      nivel: level,
      pp_max_aproximado: ppMaxApprox,
      pp_extra_por_membro_por_descanso: traitExtraPpPerMemberPerRest,
      pp_extra_por_membro_por_dia: extraPerMemberPerDay,
      pp_extra_por_grupo_por_dia: extraPerMemberPerDay * partySize,
      ganho_relativo_aprox_no_pp_max: round(extraPerMemberPerDay / ppMaxApprox, 4),
    };
  });

  const blessing = [
    { rank: 1, pp: 2, tempPvMedia: 2, tempPvMax: 3, removeEnvenenado: false },
    { rank: 2, pp: 2, tempPvMedia: 3, tempPvMax: 4, removeEnvenenado: false },
    { rank: 3, pp: 2, tempPvMedia: 4.5, tempPvMax: 7, removeEnvenenado: true },
  ];

  const rootsScenarios = [
    { attr: 6, meta: 12 },
    { attr: 6, meta: 15 },
    { attr: 8, meta: 15 },
    { attr: 10, meta: 18 },
  ].map((entry) => {
    const normal = successProbability(entry.attr, entry.meta, 'normal', 30000, 9100);
    const advantage = successProbability(entry.attr, entry.meta, 'vantagem', 30000, 9200);
    const rerollAfterFail = 1 - (1 - normal) ** 2;
    return {
      atributo_corpo: entry.attr,
      meta: entry.meta,
      chance_sucesso_normal: round(normal, 4),
      chance_sucesso_vantagem: round(advantage, 4),
      chance_sucesso_rerrolar_apos_falha: round(rerollAfterFail, 4),
      ganho_pp_vantagem: round(advantage - normal, 4),
      ganho_pp_rerrolar: round(rerollAfterFail - normal, 4),
    };
  });

  const berries = [
    {
      rank: 1,
      pp: 2,
      frutos: 3,
      curaAntigaTotal: 3,
      curaNovaTotal: 6,
      curaNovaPorPp: 3,
      curaPalavraCurativaPor2Pp: 2,
    },
    {
      rank: 2,
      pp: 2,
      frutos: 4,
      curaAntigaTotal: 8,
      curaNovaTotal: 10,
      curaNovaPorPp: 5,
      curaPalavraCurativaPor2Pp: 4.5,
    },
    {
      rank: 3,
      pp: 2,
      frutos: 5,
      curaAntigaTotal: 15,
      curaNovaTotal: 17.5,
      curaNovaPorPp: 8.75,
      curaPalavraCurativaPor2Pp: 6,
    },
  ];

  // Comparação simples: Toque Primordial × Chicote de Espinhos (dano por PP).
  const targetByLevel = [
    { level: 1, alvo: goblin, spirit: 10 },
    { level: 5, alvo: gigante, spirit: 12 },
    { level: 10, alvo: dragão, spirit: 14 },
  ];
  const chicoteDice: Record<number, [number, number]> = {
    1: [1, 3],
    2: [2, 3],
    3: [3, 3],
  };
  const toqueDice: Record<number, [number, number]> = {
    1: [1, 6],
    2: [2, 3],
    3: [2, 6],
  };
  const toqueVsChicote = targetByLevel.map(({ level, alvo, spirit }) => {
    const toqueHit = successProbability(spirit, alvo.mag ?? 10, 'normal', 30000, 9300);
    const chicoteHit = successProbability(spirit, alvo.def ?? 10, 'normal', 30000, 9400);
    const rank = level === 1 ? 1 : level === 5 ? 2 : 3;
    const [tc, ts] = toqueDice[rank];
    const [cc, cs] = chicoteDice[rank];
    const toqueDirect = tc * (ts === 3 ? 2 : 3.5) + spirit;
    const chicoteDirect = cc * (cs === 3 ? 2 : 3.5) + spirit;
    const conditionTotal = 4; // 1d3 turnos × 1d3 por turno (média 4)
    const toqueAfterRes = afterReduction(toqueDirect, alvo.res ?? 0);
    const chicoteAfterRes = afterReduction(chicoteDirect, alvo.res ?? 0);
    return {
      nivel: level,
      alvo: alvo.nome,
      toque: {
        pp: 2,
        dano_medio_por_uso: round(toqueHit * (toqueAfterRes + conditionTotal), 2),
        dano_medio_por_pp: round((toqueHit * (toqueAfterRes + conditionTotal)) / 2, 2),
      },
      chicote: {
        pp: 1,
        dano_medio_por_uso: round(chicoteHit * chicoteAfterRes, 2),
        dano_medio_por_pp: round(chicoteHit * chicoteAfterRes, 2),
      },
    };
  });

  return {
    trait_rest_economy: trait,
    blessing,
    roots: rootsScenarios,
    berries,
    toque_vs_chicote: toqueVsChicote,
  };
}

function buildDraconatoReport() {
  const levels = [
    { level: 1, rank: 1, mag: goblin.mag ?? 11, res: goblin.res ?? 0, alvo: goblin.nome },
    { level: 5, rank: 2, mag: gigante.mag ?? 19, res: gigante.res ?? 0, alvo: gigante.nome },
    { level: 10, rank: 3, mag: dragão.mag ?? 21, res: dragão.res ?? 0, alvo: dragão.nome },
  ];
  const breathDice: Record<number, [number, number]> = {
    1: [1, 3],
    2: [2, 3],
    3: [3, 3],
  };
  const ppCostByRank: Record<number, number> = { 1: 3, 2: 4, 3: 5 };
  const archetypes = [
    {
      id: 'marcial',
      nome: 'Marcial (Corpo maior)',
      attrs: {
        1: { oldCorpo: 10, newCorpo: 9, espirito: 5 },
        5: { oldCorpo: 12, newCorpo: 11, espirito: 7 },
        10: { oldCorpo: 14, newCorpo: 13, espirito: 9 },
      },
    },
    {
      id: 'conjurador',
      nome: 'Conjurador (Espírito maior)',
      attrs: {
        1: { oldCorpo: 6, newCorpo: 5, espirito: 10 },
        5: { oldCorpo: 7, newCorpo: 6, espirito: 12 },
        10: { oldCorpo: 8, newCorpo: 7, espirito: 14 },
      },
    },
  ];

  const breathComparison = archetypes.map((archetype) => ({
    arquetipo: archetype.nome,
    niveis: levels.map(({ level, rank, mag, res, alvo }) => {
      const attr = archetype.attrs[level as 1 | 5 | 10];
      const [count, sides] = breathDice[rank];
      const diceAvg = count * (sides === 3 ? 2 : 3.5);
      const oldHit = successProbability(attr.oldCorpo, mag, 'normal', 30000, 10100);
      const newHit = successProbability(
        Math.max(attr.newCorpo, attr.espirito),
        mag,
        'normal',
        30000,
        10200
      );
      const oldDamageRaw = diceAvg + Math.floor(attr.oldCorpo / 2);
      const newDamageRaw =
        diceAvg + Math.floor(Math.max(attr.newCorpo, attr.espirito) / 2);
      const oldDamage = afterReduction(oldDamageRaw, res);
      const newDamage = afterReduction(newDamageRaw, res);
      const ppCost = ppCostByRank[rank];
      const newPpPoolApprox =
        attr.espirito + 5 + 5 + (level === 1 ? 0 : level === 5 ? 3 : 7.5);
      const maxUses = Math.floor(newPpPoolApprox / ppCost);
      return {
        nivel: level,
        grau: rank,
        alvo,
        atributo_antigo_corpo: attr.oldCorpo,
        atributo_novo_maior: Math.max(attr.newCorpo, attr.espirito),
        chance_acerto_antiga: round(oldHit, 4),
        chance_acerto_nova: round(newHit, 4),
        dano_antigo_medio_por_uso: round(oldHit * oldDamage, 2),
        dano_novo_medio_por_uso: round(newHit * newDamage, 2),
        custo_pp_novo: ppCost,
        dano_novo_medio_por_pp: round((newHit * newDamage) / ppCost, 2),
        pp_aproximado_pool: round(newPpPoolApprox, 1),
        usos_max_aprox_por_pool: maxUses,
        dano_novo_max_aprox_por_pool: round(newHit * newDamage * maxUses, 2),
        observacao:
          'Novo sopro é Ação Menor e pode ser usado no mesmo turno de um ataque principal; antigo era 1×/combate. O antigo também tinha +1 Corpo (PV, Defesa Física e testes), removido na v4.0.',
      };
    }),
  }));

  const resistance = [0, 0.25, 0.5, 0.75, 1].map((share) => ({
    fracao_do_dano_recebido_do_elemento: share,
    multiplicador_de_pv_efetivo: round(1 / (1 - share / 2), 3),
    reducao_percentual_do_dano_total: round((share / 2) * 100, 1),
    observacao:
      'Resistência de metade ao elemento escolhido; não protege contra os outros elementos nem dano físico.',
  }));

  return {
    breath_comparison: breathComparison,
    resistance_effective_hp: resistance,
    alvos_elementais_referencia: [
      { nome: anhangá.nome, nivel: anhangá.nivel, ataque: anhangá.atk, res: anhangá.res },
      { nome: tau.nome, nivel: tau.nivel, ataque: tau.atk, res: tau.res },
    ],
  };
}

function buildReport() {
  return {
    meta: {
      generatedAt: new Date().toISOString(),
      version: '4.0.0',
      harness: 'v400-qa',
      assumptions: [
        'Dano natural ignora RM/Res; dano direto de poder é reduzido normalmente.',
        'Médias de dados: d3 = 2, d6 = 3,5; duração média de 1d3 turnos = 2.',
        'Dano antigo de Em Chamas/Envenenado ilustrado com redução por Res; a regra antiga também permitia apagar Envenenado/Em Chamas por Ação/teste.',
        'Os números de PP são aproximações de QA; não substituem o harness de classes v3.10.',
      ],
    },
    conditions: buildConditionReport(),
    druida: buildDruidReport(),
    draconato: buildDraconatoReport(),
  };
}

describe('QA v4.0 — condições, Druida e Draconato', () => {
  const report = buildReport();

  it('Em Chamas e Envenenado ficaram mais simples e previsíveis', () => {
    expect(report.conditions.flecha_de_fogo).toHaveLength(3);
    const goblinRow = report.conditions.flecha_de_fogo.find(
      (row) => row.alvo === 'Goblin'
    )!;
    expect(goblinRow.ranks[0].dano_natural_total).toBe(2);
    expect(goblinRow.ranks[0].dano_magico_antigo_estimado).toBeLessThan(2);

    const laminaGoblin = report.conditions.lamina_venenosa.find(
      (row) => row.alvo === 'Goblin'
    )!;
    expect(laminaGoblin.turnos_envenenado_novo_np1).toBe(2);
    expect(laminaGoblin.turnos_envenenado_novo_np2).toBe(2.5);
    expect(laminaGoblin.chance_passer_antigo).toBeGreaterThan(0);
    expect(laminaGoblin.chance_passer_antigo).toBeLessThanOrEqual(1);
  });

  it('quantifica Toque Primordial como ataque elemental com condição natural', () => {
    const row = report.conditions.toque_primordial.find((entry) => entry.nivel === 5)!;
    expect(row.ranks).toHaveLength(3);
    const np2 = row.ranks[1];
    expect(np2.pp).toBe(2);
    expect(np2.condicao_dano_natural_medio).toBe(4);
    expect(np2.dano_total_esperado_por_uso).toBeGreaterThan(np2.dano_direto_apos_res);
  });

  it('Druida v4.0: descanso, Bênção, Raízes, Bagas e Toque são mensuráveis', () => {
    expect(report.druida.trait_rest_economy.map((row) => row.pp_extra_por_membro_por_dia)).toEqual([2, 2, 2]);
    expect(report.druida.trait_rest_economy[0].pp_extra_por_grupo_por_dia).toBe(8);
    expect(report.druida.blessing.map((row) => row.tempPvMedia)).toEqual([2, 3, 4.5]);
    expect(report.druida.berries.map((row) => row.curaNovaTotal)).toEqual([6, 10, 17.5]);
    for (const roots of report.druida.roots) {
      expect(roots.chance_sucesso_vantagem).toBeGreaterThanOrEqual(roots.chance_sucesso_normal);
      expect(roots.chance_sucesso_rerrolar_apos_falha).toBeGreaterThanOrEqual(roots.chance_sucesso_normal);
    }
    expect(report.druida.toque_vs_chicote).toHaveLength(3);
  });

  it('Draconato: compara sopro antigo e poder natural, e mede a resistência em PV efetivo', () => {
    const marcial = report.draconato.breath_comparison.find(
      (entry) => entry.arquetipo.includes('Marcial')
    )!;
    const conjurador = report.draconato.breath_comparison.find(
      (entry) => entry.arquetipo.includes('Conjurador')
    )!;
    expect(marcial.niveis).toHaveLength(3);
    for (const row of marcial.niveis) {
      expect(row.dano_novo_medio_por_pp).toBeGreaterThan(0);
      expect(row.dano_novo_max_aprox_por_pool).toBeGreaterThan(
        row.dano_novo_medio_por_uso
      );
    }
    expect(marcial.niveis[0].chance_acerto_nova).toBeLessThanOrEqual(
      marcial.niveis[0].chance_acerto_antiga
    );
    for (const row of conjurador.niveis) {
      expect(row.chance_acerto_nova).toBeGreaterThanOrEqual(
        row.chance_acerto_antiga
      );
    }
    const resist25 = report.draconato.resistance_effective_hp.find(
      (row) => row.fracao_do_dano_recebido_do_elemento === 0.25
    )!;
    expect(resist25.multiplicador_de_pv_efetivo).toBeCloseTo(1.143, 2);
    const resist50 = report.draconato.resistance_effective_hp.find(
      (row) => row.fracao_do_dano_recebido_do_elemento === 0.5
    )!;
    expect(resist50.multiplicador_de_pv_efetivo).toBe(1.333);
  });

  it('grava o relatório quando solicitado', () => {
    if (process.env.WRITE_PLAYTEST_RESULTS === '1') {
      const outputPath =
        process.env.PLAYTEST_OUTPUT ?? 'qa/v4.0/resultados-qa-v400.json';
      mkdirSync(dirname(outputPath), { recursive: true });
      writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`);
    }
    expect(report.meta.version).toBe('4.0.0');
  });
});
