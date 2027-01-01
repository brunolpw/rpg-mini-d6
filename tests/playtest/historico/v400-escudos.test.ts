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
 * Regra histórica da rodada 2: piso de dano 1/3 (congelada aqui para o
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
 * Rodada 2 do teste v4.0: remoção do teto externo de +5 e recalibração dos
 * escudos na mesma régua de raridade/preço das armaduras.
 *
 * Compara três estados nos mesmos cenários:
 * - rodada_1: teto externo de +5 + escudos antigos (baseline da rodada 1);
 * - sem_teto_escudos_antigos: sem teto, ainda com os escudos antigos;
 * - rodada_2: sem teto + escudos rebalanceados.
 *
 * Modelo simplificado: um ataque por rodada, sem crítico, cura, controle
 * ou bônus externos que não sejam armadura/escudo. Gera JSON em
 * qa/v4.0/resultados-escudos-v400.json quando WRITE_PLAYTEST_RESULTS=1.
 */

interface DefenseStats {
  defFisica: number;
  resFisica: number;
  defMagica: number;
  resMagica: number;
}

interface ShieldStats {
  defFisica: number;
  resFisica: number;
  defMagica: number;
}

interface ShieldExpectation {
  price: number;
  antes: ShieldStats;
  depois: ShieldStats;
}

const ESCUDOS: Record<string, ShieldExpectation> = {
  'Escudo Madeira': {
    price: 15,
    antes: { defFisica: 1, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 1, resFisica: 0, defMagica: 0 },
  },
  'Escudo Torre': {
    price: 80,
    antes: { defFisica: 3, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 2, resFisica: 0, defMagica: 0 },
  },
  'Escudo de Casca': {
    price: 95,
    antes: { defFisica: 2, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 2, resFisica: 0, defMagica: 0 },
  },
  'Escudo do Cruzado': {
    price: 130,
    antes: { defFisica: 2, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 2, resFisica: 0, defMagica: 0 },
  },
  'Escudo de Batalha': {
    price: 195,
    antes: { defFisica: 3, resFisica: 1, defMagica: 0 },
    depois: { defFisica: 3, resFisica: 1, defMagica: 0 },
  },
  'Escudo Espelhado': {
    price: 390,
    antes: { defFisica: 2, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 3, resFisica: 0, defMagica: 0 },
  },
  'Escudo De Vidro': {
    price: 455,
    antes: { defFisica: 4, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 4, resFisica: 0, defMagica: 0 },
  },
  'Escudo De Mithril': {
    price: 585,
    antes: { defFisica: 5, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 4, resFisica: 0, defMagica: 0 },
  },
  'Proteção de Dysenai': {
    price: 1950,
    antes: { defFisica: 7, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 5, resFisica: 0, defMagica: 0 },
  },
  'Broquel Leve': {
    price: 20,
    antes: { defFisica: 1, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 1, resFisica: 0, defMagica: 0 },
  },
  'Adaga de Parada (Main-gauche)': {
    price: 25,
    antes: { defFisica: 1, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 1, resFisica: 0, defMagica: 0 },
  },
  'Capa de Duelo': {
    price: 45,
    antes: { defFisica: 1, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 1, resFisica: 0, defMagica: 0 },
  },
  'Broquel Entalhado': {
    price: 20,
    antes: { defFisica: 1, resFisica: 0, defMagica: 0 },
    depois: { defFisica: 1, resFisica: 0, defMagica: 0 },
  },
  'Símbolo Sagrado Fortificado': {
    price: 60,
    antes: { defFisica: 1, resFisica: 0, defMagica: 1 },
    depois: { defFisica: 1, resFisica: 0, defMagica: 1 },
  },
  'Tomo Guardião': {
    price: 155,
    antes: { defFisica: 0, resFisica: 0, defMagica: 2 },
    depois: { defFisica: 0, resFisica: 0, defMagica: 3 },
  },
};

const ARMADURAS: Record<string, DefenseStats> = {
  'Couro Trabalhado': { defFisica: 1, resFisica: 1, defMagica: 0, resMagica: 0 },
  'Cota de Malha': { defFisica: 2, resFisica: 3, defMagica: 0, resMagica: 0 },
  Placas: { defFisica: 3, resFisica: 4, defMagica: 0, resMagica: 0 },
  Mithril: { defFisica: 4, resFisica: 3, defMagica: 0, resMagica: 2 },
  'Capa de Dysenai': { defFisica: 5, resFisica: 5, defMagica: 0, resMagica: 5 },
  'Manto Noturno': { defFisica: 3, resFisica: 0, defMagica: 0, resMagica: 0 },
  'Manto de Sombras de Dysenai': {
    defFisica: 5,
    resFisica: 1,
    defMagica: 0,
    resMagica: 0,
  },
  'Manto do Estudioso': { defFisica: 0, resFisica: 0, defMagica: 3, resMagica: 0 },
  'Manto Arcano': { defFisica: 0, resFisica: 0, defMagica: 2, resMagica: 1 },
  'Capa de Runas': { defFisica: 0, resFisica: 0, defMagica: 2, resMagica: 1 },
  'Manto Astral de Dysenai': {
    defFisica: 0,
    resFisica: 0,
    defMagica: 5,
    resMagica: 1,
  },
};

const ZERO_SHIELD: ShieldStats = { defFisica: 0, resFisica: 0, defMagica: 0 };

interface Scenario {
  id: string;
  rotulo: string;
  nivel: 1 | 5 | 10;
  tipo: 'fisico' | 'magico';
  armadura: string;
  escudo?: string;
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
    escudo: 'Escudo Madeira',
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
    escudo: 'Escudo Torre',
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
    escudo: 'Escudo Torre',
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
  {
    id: 'nv5_placas_batalha',
    rotulo: 'Nv 5 raro — Placas + Escudo de Batalha',
    nivel: 5,
    tipo: 'fisico',
    armadura: 'Placas',
    escudo: 'Escudo de Batalha',
    atributoDefesa: 10,
    atributoNatural: 10,
    pvRef: 40,
    ataque: { dados: 2, fixo: 6, atributo: 12 },
  },
  {
    id: 'nv5_placas_espelhado',
    rotulo: 'Nv 5 raro — Placas + Escudo Espelhado',
    nivel: 5,
    tipo: 'fisico',
    armadura: 'Placas',
    escudo: 'Escudo Espelhado',
    atributoDefesa: 10,
    atributoNatural: 10,
    pvRef: 40,
    ataque: { dados: 2, fixo: 6, atributo: 12 },
  },
  {
    id: 'nv10_placas_mithril_escudo',
    rotulo: 'Nv 10 raro — Placas + Escudo De Mithril',
    nivel: 10,
    tipo: 'fisico',
    armadura: 'Placas',
    escudo: 'Escudo De Mithril',
    atributoDefesa: 12,
    atributoNatural: 12,
    pvRef: 60,
    ataque: { dados: 4, fixo: 3, atributo: 18 },
  },
  {
    id: 'nv10_placas_vidro',
    rotulo: 'Nv 10 raro — Placas + Escudo De Vidro',
    nivel: 10,
    tipo: 'fisico',
    armadura: 'Placas',
    escudo: 'Escudo De Vidro',
    atributoDefesa: 12,
    atributoNatural: 12,
    pvRef: 60,
    ataque: { dados: 4, fixo: 3, atributo: 18 },
  },
  {
    id: 'nv10_placas_protecao_dysenai',
    rotulo: 'Nv 10 lendário — Placas + Proteção de Dysenai',
    nivel: 10,
    tipo: 'fisico',
    armadura: 'Placas',
    escudo: 'Proteção de Dysenai',
    atributoDefesa: 12,
    atributoNatural: 12,
    pvRef: 60,
    ataque: { dados: 4, fixo: 3, atributo: 18 },
  },
  {
    id: 'nv10_capa_dysenai_protecao',
    rotulo: 'Nv 10 lendário — Capa de Dysenai + Proteção de Dysenai',
    nivel: 10,
    tipo: 'fisico',
    armadura: 'Capa de Dysenai',
    escudo: 'Proteção de Dysenai',
    atributoDefesa: 12,
    atributoNatural: 12,
    pvRef: 60,
    ataque: { dados: 4, fixo: 3, atributo: 18 },
  },
  {
    id: 'nv10_sombras_batalha',
    rotulo: 'Nv 10 Mente — Manto de Sombras + Escudo de Batalha',
    nivel: 10,
    tipo: 'fisico',
    armadura: 'Manto de Sombras de Dysenai',
    escudo: 'Escudo de Batalha',
    atributoDefesa: 14,
    atributoNatural: 8,
    pvRef: 60,
    ataque: { dados: 4, fixo: 3, atributo: 18 },
  },
  {
    id: 'nv10_astral_tomo_magia',
    rotulo: 'Nv 10 Espírito — Manto Astral + Tomo Guardião (só Def. Mágica)',
    nivel: 10,
    tipo: 'magico',
    armadura: 'Manto Astral de Dysenai',
    escudo: 'Tomo Guardião',
    atributoDefesa: 14,
    atributoNatural: 14,
    pvRef: 60,
    ataque: { dados: 4, fixo: 3, atributo: 18 },
  },
];

type StateKey = 'rodada_1' | 'sem_teto_escudos_antigos' | 'rodada_2';

const ROUND = (value: number, digits = 4) => {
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

function shieldFor(scenario: Scenario, state: StateKey): ShieldStats {
  if (!scenario.escudo) return ZERO_SHIELD;
  const shield = ESCUDOS[scenario.escudo];
  if (!shield) throw new Error(`Escudo ausente no teste: ${scenario.escudo}`);
  return state === 'rodada_2' ? shield.depois : shield.antes;
}

function computeSide(scenario: Scenario, state: StateKey) {
  const armor = ARMADURAS[scenario.armadura];
  if (!armor) throw new Error(`Armadura ausente no teste: ${scenario.armadura}`);
  const shield = shieldFor(scenario, state);
  const externalRaw =
    scenario.tipo === 'fisico'
      ? armor.defFisica + shield.defFisica
      : armor.defMagica + shield.defMagica;
  const external =
    state === 'rodada_1' ? Math.min(5, Math.max(0, externalRaw)) : Math.max(0, externalRaw);
  const defense = 10 + scenario.atributoDefesa + external;
  const reduction =
    scenario.tipo === 'fisico'
      ? armor.resFisica + shield.resFisica + Math.floor(scenario.atributoNatural / 4)
      : armor.resMagica + Math.floor(scenario.atributoNatural / 4);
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
    externo: external,
    defesa: defense,
    reducao: reduction,
    chance_acerto: ROUND(chance),
    dano_medio_por_acerto: ROUND(avgDamage, 2),
    dano_medio_por_rodada: ROUND(dpr, 2),
    rodadas_estimadas: dpr > 0 ? ROUND(scenario.pvRef / dpr, 1) : null,
    chance_piso_1_3: ROUND(floorWays / totalWays),
  };
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return ROUND(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function summarizeState(
  rows: Array<Record<StateKey, ReturnType<typeof computeSide>>>,
  state: StateKey
) {
  return {
    chance_acerto_media: average(rows.map((row) => row[state].chance_acerto)),
    dano_medio_por_acerto: average(
      rows.map((row) => row[state].dano_medio_por_acerto)
    ),
    dano_medio_por_rodada: average(
      rows.map((row) => row[state].dano_medio_por_rodada)
    ),
    rodadas_estimadas_medias: average(
      rows
        .map((row) => row[state].rodadas_estimadas ?? 0)
        .filter((value) => value > 0)
    ),
    chance_piso_1_3_media: average(rows.map((row) => row[state].chance_piso_1_3)),
  };
}

function summarize(
  rows: Array<Record<StateKey, ReturnType<typeof computeSide>>>
) {
  return {
    rodada_1: summarizeState(rows, 'rodada_1'),
    sem_teto_escudos_antigos: summarizeState(rows, 'sem_teto_escudos_antigos'),
    rodada_2: summarizeState(rows, 'rodada_2'),
  };
}

function buildReport() {
  const catalogo = Object.entries(ESCUDOS).map(([nome, escudo]) => {
    const item = OFFICIAL_ITEMS.find(
      (entry) => entry.category === 'escudo' && entry.name === nome
    );
    return {
      nome,
      preco: item?.price ?? null,
      atributo: item?.attribute ?? null,
      magico: Boolean(item?.isMagic),
      defesa_fisica: { antes: escudo.antes.defFisica, depois: escudo.depois.defFisica },
      resistencia_fisica: {
        antes: escudo.antes.resFisica,
        depois: escudo.depois.resFisica,
      },
      defesa_magica: { antes: escudo.antes.defMagica, depois: escudo.depois.defMagica },
    };
  });

  const cenarios = CENARIOS.map((scenario) => ({
    id: scenario.id,
    rotulo: scenario.rotulo,
    nivel: scenario.nivel,
    tipo: scenario.tipo,
    armadura: scenario.armadura,
    escudo: scenario.escudo ?? null,
    ataque: `${scenario.ataque.dados}d6 + ${scenario.ataque.fixo} (atributo ${scenario.ataque.atributo})`,
    pv_referencia: scenario.pvRef,
    rodada_1: computeSide(scenario, 'rodada_1'),
    sem_teto_escudos_antigos: computeSide(scenario, 'sem_teto_escudos_antigos'),
    rodada_2: computeSide(scenario, 'rodada_2'),
  }));

  const fisicos = cenarios.filter((row) => row.tipo === 'fisico');
  const magicos = cenarios.filter((row) => row.tipo === 'magico');

  return {
    meta: {
      versao: '4.0.0',
      titulo: 'Remoção do teto externo e recalibração dos escudos (v4.0 — rodada 2)',
      modelo:
        'Um ataque por rodada, sem crítico, cura ou controle; piso de dano 1/3 mantido; três estados comparados.',
      estados: {
        rodada_1: 'Teto externo de +5 ativo e escudos antigos (baseline da rodada 1).',
        sem_teto_escudos_antigos: 'Sem teto externo, ainda com os escudos antigos.',
        rodada_2: 'Sem teto externo e escudos rebalanceados por raridade/preço.',
      },
      limite_externo: 'removido; itens oficiais calibrados até +5 por item',
      escudos: '15 escudos rebalanceados; Tomo Guardião concede apenas +3 Defesa Mágica',
      ideias_futuras: [
        'Avaliar se itens raros/lendários de níveis altos justificam subir a régua por item de +5 para +7 ou +10.',
        'Pacote Base 5: reduzir a constante de Defesa de 10 para 5, possivelmente restaurar a Resistência natural ÷2 e reavaliar os itens.',
        'Revisar focos e acessórios que concedem Defesa Mágica (ex.: Anel Escudo, Livro Arcano) em rodada própria.',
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

describe('Remoção do teto +5 e recalibração dos escudos v4.0 — rodada 2', () => {
  it('cataloga os 15 escudos e confere os valores aplicados', () => {
    const escudos = OFFICIAL_ITEMS.filter((item) => item.category === 'escudo');
    expect(escudos).toHaveLength(15);
    expect(escudos).toHaveLength(Object.keys(ESCUDOS).length);

    for (const [nome, expected] of Object.entries(ESCUDOS)) {
      const item = escudos.find((entry) => entry.name === nome);
      expect(item, `escudo ausente: ${nome}`).toBeDefined();
      expect(item?.price).toBe(expected.price);
      expect(item?.defBonus).toBe(expected.depois.defFisica);
      const effect = item?.effect ?? '';
      if (expected.depois.defFisica > 0) {
        expect(effect, nome).toMatch(
          new RegExp(`\\+${expected.depois.defFisica} Defesa Física`)
        );
      } else {
        expect(effect, nome).not.toContain('Defesa Física');
      }
      if (expected.depois.defMagica > 0) {
        expect(effect, nome).toMatch(
          new RegExp(`\\+${expected.depois.defMagica} Defesa Mágica|\\+${expected.depois.defMagica} Def mágica`)
        );
      }
      if (expected.depois.resFisica > 0) {
        expect(effect, nome).toMatch(
          new RegExp(`\\+${expected.depois.resFisica} Resistência Física`)
        );
      }
    }
  });

  it('aplica a régua de +1 a +5 por item, sem podar escudos depois', () => {
    for (const [nome, escudo] of Object.entries(ESCUDOS)) {
      const defesa = Math.max(
        escudo.depois.defFisica,
        escudo.depois.defMagica
      );
      expect(defesa, `${nome} deveria ter Defesa +1..+5`).toBeGreaterThanOrEqual(1);
      expect(defesa, `${nome} passou de +5`).toBeLessThanOrEqual(5);
    }
    const protecao = OFFICIAL_ITEMS.find(
      (item) => item.name === 'Proteção de Dysenai'
    )!;
    expect(protecao.defBonus).toBe(5);
  });

  it('trata o Tomo Guardião como item apenas de Defesa Mágica', () => {
    const tomo = OFFICIAL_ITEMS.find((item) => item.name === 'Tomo Guardião')!;
    expect(tomo.category).toBe('escudo');
    expect(tomo.defBonus).toBe(0);
    expect(tomo.effect).toBe(
      '+3 Defesa Mágica; pode gastar 1 PP como Reação para absorver 1d6 de dano mágico'
    );
  });

  it('mede os cenários nos três estados e grava o relatório quando solicitado', () => {
    expect(report.cenarios).toHaveLength(24);
    const byId = (id: string) => report.cenarios.find((row) => row.id === id)!;

    const nv5Escudo = byId('nv5_pesado_escudo');
    expect(nv5Escudo.rodada_1.externo).toBe(5);
    expect(nv5Escudo.sem_teto_escudos_antigos.externo).toBe(5);
    expect(nv5Escudo.rodada_2.externo).toBe(4);
    expect(nv5Escudo.rodada_1.defesa).toBe(25);
    expect(nv5Escudo.rodada_2.defesa).toBe(24);

    const nv5Espelhado = byId('nv5_placas_espelhado');
    expect(nv5Espelhado.rodada_1.externo).toBe(5);
    expect(nv5Espelhado.sem_teto_escudos_antigos.externo).toBe(5);
    expect(nv5Espelhado.rodada_2.externo).toBe(6);
    expect(nv5Espelhado.rodada_2.defesa).toBe(26);

    const nv10Dysenai = byId('nv10_placas_protecao_dysenai');
    expect(nv10Dysenai.rodada_1.externo).toBe(5);
    expect(nv10Dysenai.sem_teto_escudos_antigos.externo).toBe(10);
    expect(nv10Dysenai.rodada_2.externo).toBe(8);
    expect(nv10Dysenai.rodada_1.defesa).toBe(27);
    expect(nv10Dysenai.rodada_2.defesa).toBe(30);

    const capaDysenai = byId('nv10_capa_dysenai_protecao');
    expect(capaDysenai.rodada_1.externo).toBe(5);
    expect(capaDysenai.sem_teto_escudos_antigos.externo).toBe(12);
    expect(capaDysenai.rodada_2.externo).toBe(10);
    expect(capaDysenai.rodada_2.defesa).toBe(32);

    const astral = byId('nv10_magia_manto_astral');
    expect(astral.rodada_2.defesa).toBe(astral.rodada_1.defesa);

    const astralTomo = byId('nv10_astral_tomo_magia');
    expect(astralTomo.rodada_1.externo).toBe(5);
    expect(astralTomo.sem_teto_escudos_antigos.externo).toBe(7);
    expect(astralTomo.rodada_2.externo).toBe(8);
    expect(astralTomo.rodada_2.defesa).toBe(32);

    for (const row of report.cenarios) {
      for (const state of [
        'rodada_1',
        'sem_teto_escudos_antigos',
        'rodada_2',
      ] as const) {
        for (const key of [
          'externo',
          'defesa',
          'reducao',
          'chance_acerto',
          'dano_medio_por_acerto',
          'dano_medio_por_rodada',
          'rodadas_estimadas',
          'chance_piso_1_3',
        ] as const) {
          expect(row[state][key], `${row.id}.${state}.${key}`).toBeGreaterThanOrEqual(0);
        }
        expect(row[state].defesa).toBeGreaterThan(0);
        expect(row[state].chance_acerto).toBeGreaterThan(0);
        expect(row[state].chance_acerto).toBeLessThanOrEqual(1);
        expect(row[state].dano_medio_por_acerto).toBeGreaterThan(0);
        expect(row[state].dano_medio_por_rodada).toBeGreaterThan(0);
        expect(row[state].rodadas_estimadas).toBeGreaterThan(0);
      }
    }

    for (const recorte of [report.resumo.todos, report.resumo.fisico, report.resumo.magico]) {
      for (const state of [
        'rodada_1',
        'sem_teto_escudos_antigos',
        'rodada_2',
      ] as const) {
        expect(recorte[state].dano_medio_por_rodada).toBeGreaterThan(0);
      }
    }

    if (process.env.WRITE_PLAYTEST_RESULTS === '1') {
      const outputPath =
        process.env.PLAYTEST_OUTPUT ??
        'qa/v4.0/resultados-escudos-v400.json';
      mkdirSync(dirname(outputPath), { recursive: true });
      writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`);
    }
  });
});
