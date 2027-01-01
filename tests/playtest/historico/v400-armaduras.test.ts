/**
 * HISTÓRICO — baseline de rodada/versão anterior, com fórmulas congeladas
 * (ex.: piso de dano 1/3, teto externo +5, resistência natural ÷2,
 * monstros anteriores à rodada 4 da v4.0). NÃO usar como evidência das
 * regras vigentes e NÃO editar para "atualizar": o valor dele é a
 * comparabilidade com os relatórios em qa/ e as decisões do docs/DESIGN.md.
 * Fora do `npm test`; rode sob demanda com `npm run test:historico`.
 * O instrumento vigente é tests/playtest/v400-bateria-completa.test.ts.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { describe, expect, it } from 'vitest';
import { OFFICIAL_ITEMS } from '../../../src/data/itemsData';

/**
 * Regra histórica da rodada 1: piso de dano 1/3 (congelada aqui para o
 * baseline continuar reproduzível depois da adoção do mínimo 1).
 */
function legacyDamage(
  incoming: number,
  type: 'fisico' | 'elemental',
  armorRes: number,
  magicRes: number
) {
  if (incoming <= 0) return { final: 0, minimum: 0, reduction: 0 };
  const minimum = Math.max(1, Math.floor(incoming / 3));
  const reduction = type === 'fisico' ? armorRes : magicRes;
  return {
    final: Math.max(minimum, incoming - reduction),
    minimum,
    reduction,
  };
}

/**
 * Teste de recalibração das armaduras (v4.0) — rodada 1 (baseline histórico).
 *
 * Compara o catálogo de armaduras anterior à recalibração com a proposta aplicada:
 * - Defesa Física/Mágica da armadura de +1 a +5, seguindo preço/raridade;
 * - Resistência Física/Mágica modesta (até +5, na maioria 0–4);
 * - o teto externo de +5 e os escudos antigos fazem parte deste retrato da rodada 1;
 * - piso de dano de 1/3 mantido.
 *
 * A rodada 2 (remoção do teto +5 e escudos rebalanceados) fica em
 * tests/playtest/v400-escudos.test.ts. Gera JSON em
 * qa/v4.0/resultados-armaduras-v400.json quando WRITE_PLAYTEST_RESULTS=1.
 */

interface ArmorStats {
  defFisica: number;
  resFisica: number;
  defMagica: number;
  resMagica: number;
}

interface ArmorExpectation {
  price: number;
  antes: ArmorStats;
  depois: ArmorStats;
}

const ARMADURAS: Record<string, ArmorExpectation> = {
  'Couro Simples': {
    price: 20,
    antes: { defFisica: 0, resFisica: 1, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 1, resFisica: 0, defMagica: 0, resMagica: 0 },
  },
  'Couro Trabalhado': {
    price: 45,
    antes: { defFisica: 0, resFisica: 2, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 1, resFisica: 1, defMagica: 0, resMagica: 0 },
  },
  'Pele de Fera': {
    price: 70,
    antes: { defFisica: 0, resFisica: 3, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 2, resFisica: 1, defMagica: 0, resMagica: 0 },
  },
  'Brúnea': {
    price: 80,
    antes: { defFisica: 0, resFisica: 4, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 2, resFisica: 2, defMagica: 0, resMagica: 0 },
  },
  'Cota de Malha': {
    price: 130,
    antes: { defFisica: 0, resFisica: 6, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 2, resFisica: 3, defMagica: 0, resMagica: 0 },
  },
  'Placas': {
    price: 260,
    antes: { defFisica: 0, resFisica: 8, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 3, resFisica: 4, defMagica: 0, resMagica: 0 },
  },
  'Mithril': {
    price: 455,
    antes: { defFisica: 0, resFisica: 6, defMagica: 0, resMagica: 4 },
    depois: { defFisica: 4, resFisica: 3, defMagica: 0, resMagica: 2 },
  },
  'Capa de Dysenai': {
    price: 1560,
    antes: { defFisica: 0, resFisica: 10, defMagica: 0, resMagica: 10 },
    depois: { defFisica: 5, resFisica: 5, defMagica: 0, resMagica: 5 },
  },
  'Colete de Couro Leve': {
    price: 20,
    antes: { defFisica: 1, resFisica: 0, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 1, resFisica: 0, defMagica: 0, resMagica: 0 },
  },
  'Traje de Infiltração': {
    price: 50,
    antes: { defFisica: 1, resFisica: 0, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 1, resFisica: 0, defMagica: 0, resMagica: 0 },
  },
  'Gibão do Acrobata': {
    price: 90,
    antes: { defFisica: 2, resFisica: 0, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 2, resFisica: 0, defMagica: 0, resMagica: 0 },
  },
  'Manto Noturno': {
    price: 155,
    antes: { defFisica: 2, resFisica: 0, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 3, resFisica: 0, defMagica: 0, resMagica: 0 },
  },
  'Manto dos Ventos': {
    price: 235,
    antes: { defFisica: 2, resFisica: 0, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 3, resFisica: 0, defMagica: 0, resMagica: 0 },
  },
  'Camisão de Seda Élfica': {
    price: 390,
    antes: { defFisica: 3, resFisica: 1, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 3, resFisica: 1, defMagica: 0, resMagica: 0 },
  },
  'Traje do Véu': {
    price: 520,
    antes: { defFisica: 3, resFisica: 0, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 4, resFisica: 0, defMagica: 0, resMagica: 0 },
  },
  'Manto de Sombras de Dysenai': {
    price: 1560,
    antes: { defFisica: 5, resFisica: 3, defMagica: 0, resMagica: 0 },
    depois: { defFisica: 5, resFisica: 1, defMagica: 0, resMagica: 0 },
  },
  'Túnica do Acólito': {
    price: 15,
    antes: { defFisica: 0, resFisica: 0, defMagica: 1, resMagica: 0 },
    depois: { defFisica: 0, resFisica: 0, defMagica: 1, resMagica: 0 },
  },
  'Vestes de Linho Consagrado': {
    price: 40,
    antes: { defFisica: 0, resFisica: 0, defMagica: 1, resMagica: 0 },
    depois: { defFisica: 0, resFisica: 0, defMagica: 1, resMagica: 0 },
  },
  'Manto da Floresta': {
    price: 65,
    antes: { defFisica: 0, resFisica: 0, defMagica: 2, resMagica: 0 },
    depois: { defFisica: 0, resFisica: 0, defMagica: 2, resMagica: 0 },
  },
  'Capa de Runas': {
    price: 105,
    antes: { defFisica: 0, resFisica: 0, defMagica: 2, resMagica: 0 },
    depois: { defFisica: 0, resFisica: 0, defMagica: 2, resMagica: 1 },
  },
  'Manto Arcano': {
    price: 155,
    antes: { defFisica: 0, resFisica: 0, defMagica: 0, resMagica: 3 },
    depois: { defFisica: 0, resFisica: 0, defMagica: 2, resMagica: 1 },
  },
  'Manto de Musgo': {
    price: 155,
    antes: { defFisica: 0, resFisica: 1, defMagica: 2, resMagica: 0 },
    depois: { defFisica: 0, resFisica: 1, defMagica: 3, resMagica: 0 },
  },
  'Hábito do Penitente': {
    price: 195,
    antes: { defFisica: 0, resFisica: 2, defMagica: 2, resMagica: 0 },
    depois: { defFisica: 0, resFisica: 1, defMagica: 3, resMagica: 0 },
  },
  'Manto do Estudioso': {
    price: 195,
    antes: { defFisica: 0, resFisica: 0, defMagica: 2, resMagica: 0 },
    depois: { defFisica: 0, resFisica: 0, defMagica: 3, resMagica: 0 },
  },
  'Vestimenta do Arquimago': {
    price: 520,
    antes: { defFisica: 0, resFisica: 0, defMagica: 4, resMagica: 0 },
    depois: { defFisica: 0, resFisica: 0, defMagica: 4, resMagica: 0 },
  },
  'Manto Astral de Dysenai': {
    price: 1560,
    antes: { defFisica: 0, resFisica: 0, defMagica: 6, resMagica: 3 },
    depois: { defFisica: 0, resFisica: 0, defMagica: 5, resMagica: 1 },
  },
};

interface Scenario {
  id: string;
  rotulo: string;
  nivel: 1 | 5 | 10;
  tipo: 'fisico' | 'magico';
  armadura: string;
  escudoDef?: number;
  atributoDefesa: number;
  atributoNatural: number;
  pvRef: number;
  ataque: {
    dados: number;
    fixo: number;
    atributo: number;
  };
}

const CENARIOS: Scenario[] = [
  {
    id: 'nv1_pesado',
    rotulo: 'Nv 1 pesado — Couro Trabalhado, sem escudo',
    nivel: 1,
    tipo: 'fisico',
    armadura: 'Couro Trabalhado',
    atributoDefesa: 8,
    atributoNatural: 8,
    pvRef: 18,
    ataque: { dados: 1, fixo: 0, atributo: 8 },
  },
  {
    id: 'nv1_pesado_escudo',
    rotulo: 'Nv 1 pesado — Couro Trabalhado + Escudo Madeira',
    nivel: 1,
    tipo: 'fisico',
    armadura: 'Couro Trabalhado',
    escudoDef: 1,
    atributoDefesa: 8,
    atributoNatural: 8,
    pvRef: 18,
    ataque: { dados: 1, fixo: 0, atributo: 8 },
  },
  {
    id: 'nv5_pesado',
    rotulo: 'Nv 5 pesado — Cota de Malha, sem escudo',
    nivel: 5,
    tipo: 'fisico',
    armadura: 'Cota de Malha',
    atributoDefesa: 10,
    atributoNatural: 10,
    pvRef: 40,
    ataque: { dados: 2, fixo: 6, atributo: 12 },
  },
  {
    id: 'nv5_pesado_escudo',
    rotulo: 'Nv 5 pesado — Cota de Malha + Escudo Torre',
    nivel: 5,
    tipo: 'fisico',
    armadura: 'Cota de Malha',
    escudoDef: 3,
    atributoDefesa: 10,
    atributoNatural: 10,
    pvRef: 40,
    ataque: { dados: 2, fixo: 6, atributo: 12 },
  },
  {
    id: 'nv5_raro_placas',
    rotulo: 'Nv 5 raro — Placas, sem escudo',
    nivel: 5,
    tipo: 'fisico',
    armadura: 'Placas',
    atributoDefesa: 10,
    atributoNatural: 10,
    pvRef: 40,
    ataque: { dados: 2, fixo: 6, atributo: 12 },
  },
  {
    id: 'nv5_raro_mithril',
    rotulo: 'Nv 5 raro — Mithril, sem escudo',
    nivel: 5,
    tipo: 'fisico',
    armadura: 'Mithril',
    atributoDefesa: 10,
    atributoNatural: 10,
    pvRef: 40,
    ataque: { dados: 2, fixo: 6, atributo: 12 },
  },
  {
    id: 'nv5_mithril_magia',
    rotulo: 'Nv 5 mágico — Mithril contra ataque elemental',
    nivel: 5,
    tipo: 'magico',
    armadura: 'Mithril',
    atributoDefesa: 12,
    atributoNatural: 12,
    pvRef: 40,
    ataque: { dados: 2, fixo: 5, atributo: 11 },
  },
  {
    id: 'nv10_pesado',
    rotulo: 'Nv 10 pesado — Placas, sem escudo',
    nivel: 10,
    tipo: 'fisico',
    armadura: 'Placas',
    atributoDefesa: 12,
    atributoNatural: 12,
    pvRef: 60,
    ataque: { dados: 4, fixo: 3, atributo: 18 },
  },
  {
    id: 'nv10_pesado_escudo',
    rotulo: 'Nv 10 pesado — Placas + Escudo Torre',
    nivel: 10,
    tipo: 'fisico',
    armadura: 'Placas',
    escudoDef: 3,
    atributoDefesa: 12,
    atributoNatural: 12,
    pvRef: 60,
    ataque: { dados: 4, fixo: 3, atributo: 18 },
  },
  {
    id: 'nv10_lendario_capa',
    rotulo: 'Nv 10 lendário — Capa de Dysenai, sem escudo',
    nivel: 10,
    tipo: 'fisico',
    armadura: 'Capa de Dysenai',
    atributoDefesa: 12,
    atributoNatural: 12,
    pvRef: 60,
    ataque: { dados: 4, fixo: 3, atributo: 18 },
  },
  {
    id: 'nv5_mente_manto_noturno',
    rotulo: 'Nv 5 Mente — Manto Noturno',
    nivel: 5,
    tipo: 'fisico',
    armadura: 'Manto Noturno',
    atributoDefesa: 10,
    atributoNatural: 5,
    pvRef: 40,
    ataque: { dados: 2, fixo: 6, atributo: 12 },
  },
  {
    id: 'nv10_mente_manto_sombras',
    rotulo: 'Nv 10 Mente — Manto de Sombras de Dysenai',
    nivel: 10,
    tipo: 'fisico',
    armadura: 'Manto de Sombras de Dysenai',
    atributoDefesa: 14,
    atributoNatural: 8,
    pvRef: 60,
    ataque: { dados: 4, fixo: 3, atributo: 18 },
  },
  {
    id: 'nv5_magia_manto_estudioso',
    rotulo: 'Nv 5 Espírito — Manto do Estudioso',
    nivel: 5,
    tipo: 'magico',
    armadura: 'Manto do Estudioso',
    atributoDefesa: 12,
    atributoNatural: 12,
    pvRef: 40,
    ataque: { dados: 2, fixo: 5, atributo: 11 },
  },
  {
    id: 'nv5_magia_manto_arcano',
    rotulo: 'Nv 5 Espírito — Manto Arcano',
    nivel: 5,
    tipo: 'magico',
    armadura: 'Manto Arcano',
    atributoDefesa: 12,
    atributoNatural: 12,
    pvRef: 40,
    ataque: { dados: 2, fixo: 5, atributo: 11 },
  },
  {
    id: 'nv5_magia_capa_runas',
    rotulo: 'Nv 5 Espírito — Capa de Runas',
    nivel: 5,
    tipo: 'magico',
    armadura: 'Capa de Runas',
    atributoDefesa: 12,
    atributoNatural: 12,
    pvRef: 40,
    ataque: { dados: 2, fixo: 5, atributo: 11 },
  },
  {
    id: 'nv10_magia_manto_astral',
    rotulo: 'Nv 10 Espírito — Manto Astral de Dysenai',
    nivel: 10,
    tipo: 'magico',
    armadura: 'Manto Astral de Dysenai',
    atributoDefesa: 14,
    atributoNatural: 14,
    pvRef: 60,
    ataque: { dados: 4, fixo: 3, atributo: 18 },
  },
];

const round = (value: number, digits = 4) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

function diceCounts(count: number, sides: number): Map<number, number> {
  let distribution = new Map<number, number>([[0, 1]]);
  for (let i = 0; i < count; i += 1) {
    const next = new Map<number, number>();
    for (const [sum, ways] of distribution) {
      for (let face = 1; face <= sides; face += 1) {
        next.set(sum + face, (next.get(sum + face) ?? 0) + ways);
      }
    }
    distribution = next;
  }
  return distribution;
}

function hitChance(
  attackAttr: number,
  defense: number,
  dice: Map<number, number>,
  totalWays: number
): number {
  let ways = 0;
  for (const [roll, count] of dice) {
    if (roll + attackAttr >= defense) ways += count;
  }
  return ways / totalWays;
}

const d6x3 = diceCounts(3, 6);
const ways3d6 = [...d6x3.values()].reduce((sum, ways) => sum + ways, 0);

function computeSide(scenario: Scenario, stats: ArmorStats) {
  const external =
    scenario.tipo === 'fisico'
      ? stats.defFisica + (scenario.escudoDef ?? 0)
      : stats.defMagica;
  const defense = 10 + scenario.atributoDefesa + Math.min(5, Math.max(0, external));
  const reduction =
    scenario.tipo === 'fisico'
      ? stats.resFisica + Math.floor(scenario.atributoNatural / 4)
      : stats.resMagica + Math.floor(scenario.atributoNatural / 4);
  const attackDice = diceCounts(scenario.ataque.dados, 6);
  const totalWays = [...attackDice.values()].reduce((sum, ways) => sum + ways, 0);
  const chance = hitChance(
    scenario.ataque.atributo,
    defense,
    d6x3,
    ways3d6
  );
  let damageSum = 0;
  let floorWays = 0;
  for (const [sum, ways] of attackDice) {
    const incoming = sum + scenario.ataque.fixo;
    const result =
      scenario.tipo === 'fisico'
        ? legacyDamage(incoming, 'fisico', reduction, 0)
        : legacyDamage(incoming, 'elemental', 0, reduction);
    damageSum += result.final * ways;
    if (incoming - reduction < result.minimum) floorWays += ways;
  }
  const avgDamage = damageSum / totalWays;
  const dpr = chance * avgDamage;
  return {
    defesa: defense,
    reducao: reduction,
    chance_acerto: round(chance),
    dano_medio_por_acerto: round(avgDamage, 2),
    dano_medio_por_rodada: round(dpr, 2),
    rodadas_estimadas: dpr > 0 ? round(scenario.pvRef / dpr, 1) : null,
    chance_piso_1_3: round(floorWays / totalWays),
  };
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function summarize(rows: Array<{ antes: ReturnType<typeof computeSide>; depois: ReturnType<typeof computeSide> }>) {
  const side = (key: 'antes' | 'depois') => ({
    chance_acerto_media: average(rows.map((row) => row[key].chance_acerto)),
    dano_medio_por_acerto: average(
      rows.map((row) => row[key].dano_medio_por_acerto)
    ),
    dano_medio_por_rodada: average(
      rows.map((row) => row[key].dano_medio_por_rodada)
    ),
    rodadas_estimadas_medias: average(
      rows
        .map((row) => row[key].rodadas_estimadas ?? 0)
        .filter((value) => value > 0)
    ),
    chance_piso_1_3_media: average(rows.map((row) => row[key].chance_piso_1_3)),
  });
  return { antes: side('antes'), depois: side('depois') };
}

function buildReport() {
  const catalogo = Object.entries(ARMADURAS).map(([nome, armadura]) => {
    const item = OFFICIAL_ITEMS.find(
      (entry) => entry.category === 'armadura' && entry.name === nome
    );
    return {
      nome,
      preco: item?.price ?? null,
      atributo: item?.attribute ?? null,
      magico: Boolean(item?.isMagic),
      defesa_fisica: { antes: armadura.antes.defFisica, depois: armadura.depois.defFisica },
      resistencia_fisica: { antes: armadura.antes.resFisica, depois: armadura.depois.resFisica },
      defesa_magica: { antes: armadura.antes.defMagica, depois: armadura.depois.defMagica },
      resistencia_magica: { antes: armadura.antes.resMagica, depois: armadura.depois.resMagica },
    };
  });

  const cenarios = CENARIOS.map((scenario) => {
    const armor = ARMADURAS[scenario.armadura];
    if (!armor) throw new Error(`Armadura ausente no teste: ${scenario.armadura}`);
    return {
      id: scenario.id,
      rotulo: scenario.rotulo,
      nivel: scenario.nivel,
      tipo: scenario.tipo,
      armadura: scenario.armadura,
      escudo_def: scenario.escudoDef ?? 0,
      ataque: `${scenario.ataque.dados}d6 + ${scenario.ataque.fixo} (atributo ${scenario.ataque.atributo})`,
      pv_referencia: scenario.pvRef,
      antes: computeSide(scenario, armor.antes),
      depois: computeSide(scenario, armor.depois),
    };
  });

  const fisicos = cenarios.filter((row) => row.tipo === 'fisico');
  const magicos = cenarios.filter((row) => row.tipo === 'magico');

  return {
    meta: {
      versao: '4.0.0',
      titulo: 'Teste de recalibração das armaduras (v4.0)',
      modelo:
        'Um ataque por rodada, sem crítico, cura ou controle; defesa externa limitada a +5; piso de dano 1/3 mantido; escudos inalterados.',
      escudos: 'inalterados (snapshot conferido no teste)',
      limite_externo: '+5 mantido nesta rodada; possível remoção registrada para avaliação futura',
      ideias_futuras: [
        'Pacote Base 5: reduzir a constante de Defesa de 10 para 5, possivelmente restaurar a Resistência natural ÷2 e reavaliar o teto de +5.',
        'Avaliar a remoção da regra explícita do limite de +5, deixando os próprios valores de Defesa/Resistência dos itens (e preços/raridade) como freio.',
        'Reavaliar escudos em rodada própria, mantendo-os como estão neste teste.',
      ],
    },
    catalogo,
    cenarios,
    resumo: {
      todos: summarize(cenarios),
      fisico: summarize(fisicos),
      magico: summarize(magicos),
    },
  };
}

const report = buildReport();

describe('Recalibração das armaduras v4.0 — rodada 1 (baseline histórico)', () => {
  it('cataloga as 26 armaduras e confere os valores aplicados', () => {
    const armaduras = OFFICIAL_ITEMS.filter((item) => item.category === 'armadura');
    expect(armaduras).toHaveLength(26);
    expect(report.catalogo).toHaveLength(26);

    for (const [nome, expected] of Object.entries(ARMADURAS)) {
      const item = armaduras.find((entry) => entry.name === nome);
      expect(item, `armadura ausente: ${nome}`).toBeDefined();
      expect(item?.price).toBe(expected.price);
      expect(item?.res).toBe(expected.depois.resFisica);
      expect(item?.defBonus).toBe(expected.depois.defFisica);
      const effect = item?.effect ?? '';
      if (expected.depois.defFisica > 0) {
        expect(effect, nome).toMatch(
          new RegExp(`\\+${expected.depois.defFisica} (Defesa Física|Def)`)
        );
      }
      if (expected.depois.resFisica > 0) {
        expect(effect, nome).toMatch(
          new RegExp(`\\+${expected.depois.resFisica} Resist`)
        );
      }
      if (expected.depois.defMagica > 0) {
        expect(effect, nome).toMatch(
          new RegExp(`\\+${expected.depois.defMagica} Defesa Mágica`)
        );
      }
      if (expected.depois.resMagica > 0) {
        expect(effect, nome).toMatch(
          new RegExp(`\\+${expected.depois.resMagica} (Res|Resistência) Mágica`)
        );
      }
    }
  });

  it('aplica +1 a +5 de Defesa e Resistência modesta em todas as armaduras', () => {
    for (const [nome, armadura] of Object.entries(ARMADURAS)) {
      const defesa = Math.max(
        armadura.depois.defFisica,
        armadura.depois.defMagica
      );
      expect(defesa, `${nome} deveria ter Defesa +1..+5`).toBeGreaterThanOrEqual(1);
      expect(defesa, `${nome} passou de +5`).toBeLessThanOrEqual(5);
      expect(armadura.depois.resFisica, nome).toBeGreaterThanOrEqual(0);
      expect(armadura.depois.resFisica, nome).toBeLessThanOrEqual(5);
      expect(armadura.depois.resMagica, nome).toBeGreaterThanOrEqual(0);
      expect(armadura.depois.resMagica, nome).toBeLessThanOrEqual(5);
    }
  });

  it('diferencia a Capa de Runas do Manto da Floresta e corrige a Capa de Dysenai', () => {
    const capaRunas = OFFICIAL_ITEMS.find((item) => item.name === 'Capa de Runas')!;
    const mantoFloresta = OFFICIAL_ITEMS.find(
      (item) => item.name === 'Manto da Floresta'
    )!;
    expect(capaRunas.price).toBe(105);
    expect(capaRunas.price).toBeGreaterThan(mantoFloresta.price);
    expect(capaRunas.effect).toContain('+1 Resistência Mágica');
    expect(mantoFloresta.effect).not.toContain('Resistência Mágica');

    const capaDysenai = OFFICIAL_ITEMS.find((item) => item.name === 'Capa de Dysenai')!;
    expect(capaDysenai.price).toBe(1560);
    expect(capaDysenai.defBonus).toBe(5);
    expect(capaDysenai.res).toBe(5);
  });

  it('mede os cenários antes/depois e grava o relatório quando solicitado', () => {
    expect(report.cenarios).toHaveLength(16);
    const byId = (id: string) => report.cenarios.find((row) => row.id === id)!;

    const nv5Pesado = byId('nv5_pesado');
    expect(nv5Pesado.depois.defesa).toBeGreaterThan(nv5Pesado.antes.defesa);
    expect(nv5Pesado.depois.reducao).toBeLessThan(nv5Pesado.antes.reducao);
    expect(nv5Pesado.depois.chance_acerto).toBeLessThan(nv5Pesado.antes.chance_acerto);

    const nv5Escudo = byId('nv5_pesado_escudo');
    expect(nv5Escudo.depois.defesa).toBe(nv5Escudo.antes.defesa + 2);
    expect(nv5Escudo.depois.defesa).toBeLessThanOrEqual(10 + 10 + 5);

    const nv1Pesado = byId('nv1_pesado');
    expect(nv1Pesado.depois.defesa).toBe(nv1Pesado.antes.defesa + 1);
    expect(nv1Pesado.depois.reducao).toBe(nv1Pesado.antes.reducao - 1);

    const capa = byId('nv10_lendario_capa');
    expect(capa.depois.defesa).toBe(capa.antes.defesa + 5);
    expect(capa.depois.reducao).toBe(capa.antes.reducao - 5);

    const astral = byId('nv10_magia_manto_astral');
    expect(astral.depois.defesa).toBe(astral.antes.defesa);
    expect(astral.depois.reducao).toBeLessThan(astral.antes.reducao);

    for (const row of report.cenarios) {
      for (const side of ['antes', 'depois'] as const) {
        expect(row[side].defesa).toBeGreaterThan(0);
        expect(row[side].chance_acerto).toBeGreaterThan(0);
        expect(row[side].chance_acerto).toBeLessThanOrEqual(1);
        expect(row[side].dano_medio_por_acerto).toBeGreaterThan(0);
        expect(row[side].dano_medio_por_rodada).toBeGreaterThan(0);
        expect(row[side].rodadas_estimadas).toBeGreaterThan(0);
      }
    }

    expect(report.resumo.todos.antes.dano_medio_por_rodada).toBeGreaterThan(0);
    expect(report.resumo.todos.depois.dano_medio_por_rodada).toBeGreaterThan(0);

    if (process.env.WRITE_PLAYTEST_RESULTS === '1') {
      const outputPath =
        process.env.PLAYTEST_OUTPUT ??
        'qa/v4.0/resultados-armaduras-v400.json';
      mkdirSync(dirname(outputPath), { recursive: true });
      writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`);
    }
  });
});
