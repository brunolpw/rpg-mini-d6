import {
  CLASSES,
  RACES,
  type ClassInfo,
  type RaceInfo,
} from '../../../src/data/gameData';
import { OFFICIAL_ITEMS, type GameItem } from '../../../src/data/itemsData';
import { rollDie } from '../../../src/shared/dice';
import {
  CREATION_PP_BONUS,
  CREATION_PV_BONUS,
  calculateNaturalResistance,
  calculatePhysicalDefense,
  calculateTotalMagicResistance,
  calculateTotalPhysicalResistance,
} from '../../../src/shared/rules';
import { normalizeKey, normalizeText } from './manual';
import { CLASS_POWERS } from './queries';

export type AttributeKey = 'corpo' | 'mente' | 'espirito';
const ATTRIBUTE_KEYS: AttributeKey[] = ['corpo', 'mente', 'espirito'];

const SUGGESTED_KIT_BY_CLASS: Record<string, string[]> = {
  barbaro: ['Couro Simples', 'Martelo de Guerra'],
  guerreiro: ['Couro Trabalhado', 'Espada Curta', 'Escudo Madeira'],
  paladino: ['Couro Simples', 'Maça Cerimonial', 'Escudo Madeira'],
  mago: ['Cajado Arcano', 'Adaga'],
  druida: ['Manto da Floresta', 'Foice Druídica'],
  clerigo: ['Couro Simples', 'Maça Cerimonial', 'Escudo Madeira'],
  ladino: ['Traje de Infiltração', 'Rapieira'],
  ranger: ['Traje de Infiltração', 'Arco Curto', 'Adaga'],
  bardo: ['Colete de Couro Leve', 'Rapieira', 'Alaúde de Aventureiro', 'Adaga'],
};

function clampAttribute(value: number): number {
  return Math.max(4, Math.min(10, value));
}

function pickRandom<T>(items: T[]): T {
  return items[rollDie(items.length) - 1];
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = rollDie(index + 1) - 1;
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function resolveRace(name?: string): RaceInfo | undefined {
  if (!name) return undefined;
  const key = normalizeKey(name);
  const race = RACES.find(
    (entry) =>
      normalizeKey(entry.id) === key || normalizeKey(entry.name) === key
  );
  if (!race) {
    throw new Error(
      `Raça não encontrada: "${name}". Disponíveis: ${RACES.map((r) => r.name).join(', ')}.`
    );
  }
  return race;
}

function resolveClass(name?: string): ClassInfo | undefined {
  if (!name) return undefined;
  const key = normalizeKey(name);
  const cls = CLASSES.find(
    (entry) =>
      normalizeKey(entry.id) === key || normalizeKey(entry.name) === key
  );
  if (!cls) {
    throw new Error(
      `Classe não encontrada: "${name}". Disponíveis: ${CLASSES.map((c) => c.name).join(', ')}.`
    );
  }
  return cls;
}

function findItemByReference(reference: string): GameItem | undefined {
  const key = normalizeKey(reference);
  return OFFICIAL_ITEMS.find(
    (item) =>
      normalizeKey(item.id) === key || normalizeKey(item.name) === key
  );
}

export function initialPowersCount(classId: string, raceId: string): number {
  const cls = CLASSES.find((entry) => entry.id === classId);
  return (cls?.initialPowers ?? 2) + (raceId === 'elfo' ? 1 : 0);
}

function humanAllowedAttributes(cls: ClassInfo): AttributeKey[] {
  return ATTRIBUTE_KEYS.filter((attr) => cls.baseMod[attr] <= 0);
}

export interface GenerateNpcInput {
  nome?: string;
  raca?: string;
  classe?: string;
  bonus_humano?: AttributeKey;
  poderes?: string[];
  equipamento?: string[];
  conceito?: string;
  aparencia?: string;
  personalidade?: string;
  motivacao?: string;
  segredo?: string;
}

export interface CharacterBuildInput {
  nome: string;
  nivel: 1;
  raca: string;
  classe: string;
  bonus_humano?: AttributeKey;
  atributos: Record<AttributeKey, number>;
  pv: number;
  pp: number;
  poderes: string[];
  equipamento: string[];
}

function buildPowersSelection(
  cls: ClassInfo,
  race: RaceInfo,
  requested?: string[]
): Array<{
  nome: string;
  tipo: string;
  pp: string;
  efeito: string;
  nivel_1: string;
  nivel_2: string;
  nivel_3: string;
  extra_elfo?: boolean;
}> {
  const available = CLASS_POWERS[cls.id] ?? [];
  if (available.length === 0) {
    throw new Error(`Não há poderes catalogados para a classe ${cls.name}.`);
  }
  const required = initialPowersCount(cls.id, race.id);

  const toOutput = (
    power: (typeof available)[number],
    extraElf = false
  ) => ({
    nome: power.name,
    tipo: power.type,
    pp: power.pp,
    efeito: power.effect,
    nivel_1: power.level1,
    nivel_2: power.level2,
    nivel_3: power.level3,
    ...(extraElf ? { extra_elfo: true } : {}),
  });

  if (requested && requested.length > 0) {
    const normalizedNames = requested.map((name) => normalizeText(name));
    if (new Set(normalizedNames).size !== normalizedNames.length) {
      throw new Error('A lista de poderes contém poderes duplicados.');
    }
    if (requested.length !== required) {
      throw new Error(
        `${race.name} ${cls.name} deve começar com exatamente ${required} poder(es) de nível 1 (${cls.initialPowers} da classe${race.id === 'elfo' ? ' + 1 ativo extra do Elfo' : ''}).`
      );
    }
    const resolved = requested.map((name) => {
      const key = normalizeText(name);
      const power = available.find(
        (entry) => normalizeText(entry.name) === key
      );
      if (!power) {
        throw new Error(
          `Poder "${name}" não existe na classe ${cls.name}. Disponíveis: ${available.map((p) => p.name).join(', ')}.`
        );
      }
      return power;
    });
    if (race.id === 'elfo') {
      const activeCount = resolved.filter(
        (power) => normalizeText(power.type) === 'ativa'
      ).length;
      if (activeCount === 0) {
        throw new Error(
          'O poder extra do Elfo deve ser obrigatoriamente um poder ativo.'
        );
      }
    }
    return resolved.map((power) => toOutput(power));
  }

  const shuffled = shuffle(available);
  const chosen = shuffled.slice(0, cls.initialPowers);
  if (race.id === 'elfo') {
    const activePowers = available.filter(
      (power) => normalizeText(power.type) === 'ativa'
    );
    if (activePowers.length === 0) {
      throw new Error(
        `A classe ${cls.name} não possui poderes ativos para o bônus do Elfo.`
      );
    }
    const used = new Set(chosen.map((power) => power.name));
    const availableActive = activePowers.filter((p) => !used.has(p.name));
    const pool = availableActive.length > 0 ? availableActive : activePowers;
    const extra = pickRandom(pool);
    return [
      ...chosen.map((power) => toOutput(power)),
      toOutput(extra, true),
    ];
  }
  return chosen.map((power) => toOutput(power));
}

function resolveEquipment(
  cls: ClassInfo,
  requested?: string[]
): { items: GameItem[]; errors: string[] } {
  const errors: string[] = [];
  const references =
    requested && requested.length > 0
      ? requested
      : SUGGESTED_KIT_BY_CLASS[cls.id] ?? [];
  const items: GameItem[] = [];
  for (const reference of references) {
    const item = findItemByReference(reference);
    if (!item) {
      errors.push(`Item não encontrado no catálogo oficial: "${reference}".`);
      continue;
    }
    items.push(item);
  }
  return { items, errors };
}

function equipmentSummary(items: GameItem[]) {
  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);
  const armor = items.find((item) => item.category === 'armadura');
  const shieldOrFocus = items.find(
    (item) => item.category === 'escudo' || item.category === 'foco'
  );
  const externalDefenseBonus =
    (armor?.defBonus ?? 0) + (shieldOrFocus?.defBonus ?? 0);
  const armorRes = Math.max(0, armor?.res ?? 0);
  const shieldRes = Math.max(0, shieldOrFocus?.res ?? 0);
  const armorMagicDefBonus = Math.max(0, armor?.magicDefBonus ?? 0);
  const shieldMagicDefBonus = Math.max(0, shieldOrFocus?.magicDefBonus ?? 0);
  const armorMagicResBonus = Math.max(0, armor?.magicResBonus ?? 0);
  const shieldMagicResBonus = Math.max(0, shieldOrFocus?.magicResBonus ?? 0);
  return {
    totalPrice,
    remainingGold: 100 - totalPrice,
    armor,
    shieldOrFocus,
    externalDefenseBonus,
    armorRes,
    shieldRes,
    armorMagicDefBonus,
    shieldMagicDefBonus,
    armorMagicResBonus,
    shieldMagicResBonus,
    magicDefenseBonus: armorMagicDefBonus + shieldMagicDefBonus,
    magicResBonus: armorMagicResBonus + shieldMagicResBonus,
  };
}

export function validateCharacterInput(raw: Record<string, unknown>) {
  const errors: string[] = [];
  const warnings: string[] = [];

  const name =
    typeof raw.nome === 'string'
      ? raw.nome.trim()
      : typeof raw.name === 'string'
        ? raw.name.trim()
        : '';
  if (!name) errors.push('Campo obrigatório ausente: nome.');

  const levelRaw = raw.nivel ?? raw.level ?? 1;
  const level = Number(levelRaw);
  if (level !== 1) {
    errors.push(
      'Este validador cobre a criação oficial de nível 1. Para níveis superiores use progressao_nivel e as regras de NP/atributo do manual.'
    );
  }

  const raceName =
    typeof raw.raca === 'string'
      ? raw.raca
      : typeof raw.race === 'string'
        ? raw.race
        : typeof raw.raceId === 'string'
          ? raw.raceId
          : '';
  const className =
    typeof raw.classe === 'string'
      ? raw.classe
      : typeof raw.class === 'string'
        ? raw.class
        : typeof raw.classId === 'string'
          ? raw.classId
          : '';
  let race: RaceInfo | undefined;
  let cls: ClassInfo | undefined;
  try {
    race = resolveRace(raceName);
  } catch (error) {
    errors.push(error instanceof Error ? error.message : String(error));
  }
  try {
    cls = resolveClass(className);
  } catch (error) {
    errors.push(error instanceof Error ? error.message : String(error));
  }
  if (!raceName) errors.push('Campo obrigatório ausente: raca.');
  if (!className) errors.push('Campo obrigatório ausente: classe.');

  const attributesRaw =
    raw.atributos && typeof raw.atributos === 'object'
      ? (raw.atributos as Record<string, unknown>)
      : raw.attributes && typeof raw.attributes === 'object'
        ? (raw.attributes as Record<string, unknown>)
        : (raw as Record<string, unknown>);
  const attributes: Partial<Record<AttributeKey, number>> = {};
  for (const attr of ATTRIBUTE_KEYS) {
    const value = Number(attributesRaw[attr]);
    if (!Number.isInteger(value)) {
      errors.push(`Atributo ${attr} ausente ou inválido.`);
    } else {
      attributes[attr] = value;
    }
  }

  let humanBonusAttr: AttributeKey | undefined;
  const humanCandidate = raw.bonus_humano ?? raw.humanBonusAttr;
  if (race?.id === 'humano') {
    if (
      humanCandidate === 'corpo' ||
      humanCandidate === 'mente' ||
      humanCandidate === 'espirito'
    ) {
      humanBonusAttr = humanCandidate;
    } else {
      errors.push(
        'Para Humano, informe bonus_humano ("corpo", "mente" ou "espirito").'
      );
    }
    if (humanBonusAttr && cls && cls.baseMod[humanBonusAttr] > 0) {
      errors.push(
        `O +1 do Humano não pode ir para ${humanBonusAttr}, pois a classe ${cls.name} já concede bônus nesse atributo.`
      );
    }
  } else if (humanCandidate !== undefined && humanCandidate !== null) {
    warnings.push('bonus_humano só se aplica à raça Humano; foi ignorado.');
  }

  const expected: {
    atributos: Record<AttributeKey, { minimo: number; maximo: number }>;
    pv?: { minimo: number; maximo: number };
    pp?: { minimo: number; maximo: number };
    poderes: string[];
    poderes_obrigatorios: number;
  } = {
    atributos: {
      corpo: { minimo: 4, maximo: 10 },
      mente: { minimo: 4, maximo: 10 },
      espirito: { minimo: 4, maximo: 10 },
    },
    poderes: [],
    poderes_obrigatorios: 0,
  };

  if (race && cls) {
    for (const attr of ATTRIBUTE_KEYS) {
      const raceBonus =
        race.bonus[attr] +
        (race.id === 'humano' && humanBonusAttr === attr ? 1 : 0);
      const rawMin = 5 + 1 + cls.baseMod[attr] + raceBonus;
      const rawMax = 5 + 2 + cls.baseMod[attr] + raceBonus;
      const minAllowed = clampAttribute(rawMin);
      const maxAllowed = clampAttribute(rawMax);
      expected.atributos[attr] = { minimo: minAllowed, maximo: maxAllowed };
      const value = attributes[attr];
      if (value !== undefined) {
        if (value < 4 || value > 10) {
          errors.push(
            `Atributo ${attr} = ${value} fora do limite de criação (4–10).`
          );
        } else if (value < minAllowed || value > maxAllowed) {
          errors.push(
            `Atributo ${attr} = ${value} incompatível com ${race.name} ${cls.name}: esperado entre ${minAllowed} e ${maxAllowed} (base 5 + Mm 1–2 + classe ${cls.baseMod[attr] >= 0 ? '+' : ''}${cls.baseMod[attr]} + raça ${raceBonus >= 0 ? '+' : ''}${raceBonus}).`
          );
        }
      }
    }

    const totalCorpo = attributes.corpo;
    const totalEspirito = attributes.espirito;
    if (totalCorpo !== undefined) {
      expected.pv = {
        minimo: totalCorpo + 2 + cls.pvBonus + (cls.pvDice === 2 ? 1 : -1) + CREATION_PV_BONUS,
        maximo: totalCorpo + 4 + cls.pvBonus + (cls.pvDice === 2 ? 1 : -1) + CREATION_PV_BONUS,
      };
      const pv = Number(raw.pv ?? raw.pvMax);
      if (!Number.isInteger(pv)) {
        errors.push('Campo obrigatório ausente ou inválido: pv.');
      } else if (pv < expected.pv.minimo || pv > expected.pv.maximo) {
        errors.push(
          `PV ${pv} fora da faixa possível para ${cls.name} (${cls.pvFormula} + ${CREATION_PV_BONUS} de criação): ${expected.pv.minimo}–${expected.pv.maximo}.`
        );
      }
    }
    if (totalEspirito !== undefined) {
      expected.pp = {
        minimo: totalEspirito + 2 + cls.ppBonus + (cls.ppDice === 2 ? 1 : -1) + CREATION_PP_BONUS,
        maximo: totalEspirito + 4 + cls.ppBonus + (cls.ppDice === 2 ? 1 : -1) + CREATION_PP_BONUS,
      };
      const pp = Number(raw.pp ?? raw.ppMax);
      if (!Number.isInteger(pp)) {
        errors.push('Campo obrigatório ausente ou inválido: pp.');
      } else if (pp < expected.pp.minimo || pp > expected.pp.maximo) {
        errors.push(
          `PP ${pp} fora da faixa possível para ${cls.name} (${cls.ppFormula} + ${CREATION_PP_BONUS} de criação): ${expected.pp.minimo}–${expected.pp.maximo}.`
        );
      }
    }

    const available = CLASS_POWERS[cls.id] ?? [];
    const required = initialPowersCount(cls.id, race.id);
    expected.poderes_obrigatorios = required;
    expected.poderes = available.map((power) => power.name);
    const rawPowers = raw.poderes ?? raw.powers;
    const powerNames: string[] = [];
    if (!Array.isArray(rawPowers)) {
      errors.push('Campo obrigatório ausente: poderes (lista de nomes).');
    } else {
      for (const entry of rawPowers) {
        if (typeof entry === 'string') {
          powerNames.push(entry.trim());
        } else if (entry && typeof entry === 'object') {
          const record = entry as Record<string, unknown>;
          const value = record.nome ?? record.name;
          if (typeof value === 'string') powerNames.push(value.trim());
        }
      }
      if (powerNames.length !== required) {
        errors.push(
          `Quantidade de poderes inválida: ${powerNames.length}; ${race.name} ${cls.name} deve ter ${required} (${cls.initialPowers} da classe${race.id === 'elfo' ? ' + 1 ativo extra do Elfo' : ''}).`
        );
      }
      const normalizedNames = powerNames.map((power) => normalizeText(power));
      if (new Set(normalizedNames).size !== normalizedNames.length) {
        errors.push('Há poderes duplicados na lista.');
      }
      let activeCount = 0;
      for (const powerName of powerNames) {
        const key = normalizeText(powerName);
        const power = available.find(
          (entry) => normalizeText(entry.name) === key
        );
        if (!power) {
          errors.push(
            `Poder "${powerName}" não pertence à classe ${cls.name}.`
          );
        } else if (normalizeText(power.type) === 'ativa') {
          activeCount += 1;
        }
      }
      if (race.id === 'elfo' && activeCount === 0) {
        errors.push(
          'O poder extra do Elfo deve ser obrigatoriamente um poder ativo.'
        );
      }
    }
  }

  const equipmentRaw = raw.equipamento ?? raw.equipment;
  const equipmentNames: string[] = [];
  if (equipmentRaw !== undefined && !Array.isArray(equipmentRaw)) {
    errors.push('equipamento deve ser uma lista de nomes ou ids de itens.');
  } else if (Array.isArray(equipmentRaw)) {
    for (const entry of equipmentRaw) {
      if (typeof entry === 'string') {
        equipmentNames.push(entry.trim());
      } else if (entry && typeof entry === 'object') {
        const record = entry as Record<string, unknown>;
        const value = record.nome ?? record.name ?? record.id;
        if (typeof value === 'string') equipmentNames.push(value.trim());
      }
    }
  }

  const resolvedEquipment: GameItem[] = [];
  for (const name of equipmentNames) {
    const item = findItemByReference(name);
    if (!item) {
      errors.push(`Item de equipamento não encontrado no catálogo oficial: "${name}".`);
    } else {
      resolvedEquipment.push(item);
    }
  }

  if (resolvedEquipment.length > 0) {
    const armorCount = resolvedEquipment.filter(
      (item) => item.category === 'armadura'
    ).length;
    if (armorCount > 1) {
      errors.push('Só é possível equipar 1 armadura.');
    }
    const shieldOrFocusCount = resolvedEquipment.filter(
      (item) => item.category === 'escudo' || item.category === 'foco'
    ).length;
    if (shieldOrFocusCount > 1) {
      errors.push('Só é possível equipar 1 escudo ou foco.');
    }
    const weapons = resolvedEquipment.filter(
      (item) => item.category === 'arma'
    );
    const oneHanded = weapons.filter((item) => !item.isTwoHanded);
    const twoHanded = weapons.filter((item) => item.isTwoHanded);
    if (twoHanded.length > 1) {
      errors.push('Só é possível equipar 1 arma de duas mãos.');
    }
    if (twoHanded.length > 0 && oneHanded.length > 0) {
      warnings.push(
        'Há uma arma de duas mãos e outra de uma mão no equipamento: as duas mãos ficam ocupadas pela arma de duas mãos; a outra fica como arma reserva (os kits iniciais oficiais, como o do Ranger, incluem essa combinação).'
      );
    }
    if (oneHanded.length > 2) {
      errors.push('É possível equipar no máximo 2 armas de uma mão.');
    }
    if (
      twoHanded.length > 0 &&
      shieldOrFocusCount > 0 &&
      !(
        cls?.id === 'barbaro' &&
        powerNamesIncludes(raw.poderes ?? raw.powers)
      )
    ) {
      warnings.push(
        'Arma de duas mãos com escudo/foco: as duas mãos ficam ocupadas pela arma; confirme se algum poder da classe permite (ex.: Força Bruta do Bárbaro).'
      );
    }
    const totalPrice = resolvedEquipment.reduce(
      (sum, item) => sum + item.price,
      0
    );
    if (totalPrice > 100) {
      errors.push(
        `Equipamento custa ${totalPrice} PO, acima do orçamento inicial de 100 PO (excedeu ${totalPrice - 100} PO).`
      );
    }
  }

  const summary = equipmentSummary(resolvedEquipment);
  return {
    ok: errors.length === 0,
    erros: errors,
    avisos: warnings,
    resumo: {
      nome: name || undefined,
      nivel: level,
      raca: race ? { id: race.id, nome: race.name } : undefined,
      classe: cls ? { id: cls.id, nome: cls.name } : undefined,
      bonus_humano: humanBonusAttr,
      atributos: {
        informados: attributes,
        faixas_permitidas: expected.atributos,
      },
      pv: expected.pv,
      pp: expected.pp,
      poderes: {
        obrigatorios: expected.poderes_obrigatorios,
        disponiveis: expected.poderes,
      },
      equipamento: {
        itens: resolvedEquipment.map((item) => ({
          id: item.id,
          nome: item.name,
          categoria: item.category,
          preco: item.price,
        })),
        total_gasto: summary.totalPrice,
        restante: summary.remainingGold,
      },
    },
    fonte: {
      secoes: [
        { secao: 'Criação de personagem', ancora: 'criação-de-personagem' },
        { secao: 'Raças', ancora: 'raças' },
        { secao: 'Classes', ancora: 'classes' },
      ],
    },
  };
}

function powerNamesIncludes(powersRaw: unknown): boolean {
  if (!Array.isArray(powersRaw)) return false;
  return powersRaw.some((entry) => {
    const name =
      typeof entry === 'string'
        ? entry
        : entry && typeof entry === 'object'
          ? String((entry as Record<string, unknown>).nome ?? (entry as Record<string, unknown>).name ?? '')
          : '';
    return normalizeText(name) === 'forca bruta';
  });
}

export function generateNpc(input: GenerateNpcInput) {
  const race = resolveRace(input.raca) ?? pickRandom(RACES);
  const cls = resolveClass(input.classe) ?? pickRandom(CLASSES);

  let humanBonusAttr: AttributeKey | undefined;
  if (race.id === 'humano') {
    if (input.bonus_humano) {
      if (!ATTRIBUTE_KEYS.includes(input.bonus_humano)) {
        throw new Error('bonus_humano deve ser corpo, mente ou espirito.');
      }
      if (cls.baseMod[input.bonus_humano] > 0) {
        throw new Error(
          `O +1 do Humano não pode ir para ${input.bonus_humano}, pois a classe ${cls.name} já concede bônus nesse atributo.`
        );
      }
      humanBonusAttr = input.bonus_humano;
    } else {
      humanBonusAttr = pickRandom(humanAllowedAttributes(cls));
    }
  }

  const attributeDetails = {} as Record<
    AttributeKey,
    {
      base: number;
      dado_mm: number;
      bonus_mm: number;
      modificador_classe: number;
      bonus_raca: number;
      total_bruto: number;
      total: number;
    }
  >;
  const finalAttributes = {} as Record<AttributeKey, number>;

  for (const attr of ATTRIBUTE_KEYS) {
    const face = rollDie();
    const mmBonus = face >= 4 ? 2 : 1;
    const classMod = cls.baseMod[attr];
    const raceBonus =
      race.bonus[attr] +
      (race.id === 'humano' && humanBonusAttr === attr ? 1 : 0);
    const rawTotal = 5 + mmBonus + classMod + raceBonus;
    const total = clampAttribute(rawTotal);
    attributeDetails[attr] = {
      base: 5,
      dado_mm: face,
      bonus_mm: mmBonus,
      modificador_classe: classMod,
      bonus_raca: raceBonus,
      total_bruto: rawTotal,
      total,
    };
    finalAttributes[attr] = total;
  }

  const powers = buildPowersSelection(cls, race, input.poderes);
  const equipmentResult = resolveEquipment(cls, input.equipamento);
  if (equipmentResult.errors.length > 0) {
    throw new Error(equipmentResult.errors.join(' '));
  }
  const equipment = equipmentResult.items;
  const equipmentInfo = equipmentSummary(equipment);

  const pvDice = [rollDie(), rollDie()];
  const pvAdjust = cls.pvBonus + (cls.pvDice === 2 ? 1 : -1);
  const pvRollTotal =
    pvDice.reduce((sum, face) => sum + (face >= 4 ? 2 : 1), 0) + pvAdjust;
  const pvMax = Math.max(
    1,
    finalAttributes.corpo + pvRollTotal + CREATION_PV_BONUS
  );
  const ppDice = [rollDie(), rollDie()];
  const ppAdjust = cls.ppBonus + (cls.ppDice === 2 ? 1 : -1);
  const ppRollTotal =
    ppDice.reduce((sum, face) => sum + (face >= 4 ? 2 : 1), 0) + ppAdjust;
  const ppMax = Math.max(
    1,
    finalAttributes.espirito + ppRollTotal + CREATION_PP_BONUS
  );

  const naturalPhysRes = calculateNaturalResistance(finalAttributes.corpo);
  const naturalMagicRes = calculateNaturalResistance(finalAttributes.espirito);
  const totalPhysRes = calculateTotalPhysicalResistance(
    equipmentInfo.armorRes + equipmentInfo.shieldRes,
    finalAttributes.corpo
  );
  const totalMagicRes = calculateTotalMagicResistance(
    equipmentInfo.magicResBonus,
    finalAttributes.espirito
  );

  const physicalDefense = calculatePhysicalDefense(
    cls.primaryAttr,
    finalAttributes.corpo,
    finalAttributes.mente,
    equipmentInfo.externalDefenseBonus,
    equipmentInfo.armor?.attribute
  );
  const defFisica = physicalDefense.total;
  const defMagica =
    10 + finalAttributes.espirito + equipmentInfo.magicDefenseBonus;
  const movement = 5 + (cls.id === 'barbaro' ? 1 : 0);

  const personagem: CharacterBuildInput = {
    nome: input.nome?.trim() || 'NPC sem nome',
    nivel: 1,
    raca: race.id,
    classe: cls.id,
    ...(humanBonusAttr ? { bonus_humano: humanBonusAttr } : {}),
    atributos: finalAttributes,
    pv: pvMax,
    pp: ppMax,
    poderes: powers.map((power) => power.nome),
    equipamento: equipment.map((item) => item.name),
  };

  const validation = validateCharacterInput(
    personagem as unknown as Record<string, unknown>
  );

  const narrativa = {
    conceito: input.conceito,
    aparencia: input.aparencia,
    personalidade: input.personalidade,
    motivacao: input.motivacao,
    segredo: input.segredo,
    observacao:
      'Campos narrativos são livres e não alteram a mecânica; o nome e a história podem ser definidos pela IA cliente com o usuário.',
  };

  return {
    personagem,
    detalhes: {
      raca: {
        id: race.id,
        nome: race.name,
        descricao: race.description,
        traco: { nome: race.traitName, texto: race.trait },
      },
      classe: {
        id: cls.id,
        nome: cls.name,
        estilo: cls.style,
        descricao: cls.description,
        traco: { nome: cls.naturalTraitName, texto: cls.naturalTrait },
        formulas: { pv: cls.pvFormula, pp: cls.ppFormula },
      },
      atributos: attributeDetails,
      bonus_humano: humanBonusAttr,
      pv: {
        maximo: pvMax,
        atual: pvMax,
        formula: cls.pvFormula,
        bonus_criacao: CREATION_PV_BONUS,
        formula_total: `${cls.pvFormula} + ${CREATION_PV_BONUS} de criação`,
        rolagem_mm: pvDice,
        bonus_classe: cls.pvBonus,
        calculo: `${finalAttributes.corpo} + 2Mm[${pvDice.join(', ')}] + ${pvAdjust} + ${CREATION_PV_BONUS} = ${pvMax}`,
      },
      pp: {
        maximo: ppMax,
        atual: ppMax,
        formula: cls.ppFormula,
        bonus_criacao: CREATION_PP_BONUS,
        formula_total: `${cls.ppFormula} + ${CREATION_PP_BONUS} de criação`,
        rolagem_mm: ppDice,
        bonus_classe: cls.ppBonus,
        calculo: `${finalAttributes.espirito} + 2Mm[${ppDice.join(', ')}] + ${ppAdjust} + ${CREATION_PP_BONUS} = ${ppMax}`,
      },
      defesa_fisica: defFisica,
      atributo_defesa_fisica: physicalDefense.attribute,
      bonus_externo_defesa_fisica_aplicado: physicalDefense.external,
      defesa_magica: defMagica,
      bonus_externo_defesa_magica: equipmentInfo.magicDefenseBonus,
      bonus_defesa_magica_armadura: equipmentInfo.armorMagicDefBonus,
      bonus_defesa_magica_escudo_foco: equipmentInfo.shieldMagicDefBonus,
      resistencia_fisica: totalPhysRes,
      resistencia_fisica_armadura: equipmentInfo.armorRes,
      resistencia_fisica_escudo_foco: equipmentInfo.shieldRes,
      resistencia_fisica_natural: naturalPhysRes,
      resistencia_magica: totalMagicRes,
      resistencia_magica_natural: naturalMagicRes,
      resistencia_magica_armadura: equipmentInfo.armorMagicResBonus,
      resistencia_magica_escudo_foco: equipmentInfo.shieldMagicResBonus,
      bonus_externo_resistencia_magica: equipmentInfo.magicResBonus,
      bonus_externo_defesa: equipmentInfo.externalDefenseBonus,
      bonus_externo_defesa_aplicado: equipmentInfo.externalDefenseBonus,
      deslocamento: movement,
      iniciativa: `3d6 + Mente (${finalAttributes.mente})`,
      poderes: powers,
      equipamento: equipment.map((item) => ({
        id: item.id,
        nome: item.name,
        categoria: item.category,
        atributo: item.attribute,
        maos: item.hands,
        magico: Boolean(item.isMagic),
        efeito: item.effect,
        preco: item.price,
        res: item.res,
        bonus_defesa: item.defBonus,
        bonus_defesa_magica: item.magicDefBonus,
        bonus_resistencia_magica: item.magicResBonus,
        descricao: item.description,
      })),
      ouro: {
        inicial: 100,
        gasto: equipmentInfo.totalPrice,
        restante: equipmentInfo.remainingGold,
      },
      observacoes: [
        'Resistência natural = floor(Corpo ÷ 4) física e floor(Espírito ÷ 4) mágica; soma como categoria separada com armadura, itens e o maior bônus de poder/traço.',
        'Defesa física = 10 + atributo de defesa + bônus externos (armadura, escudo, itens e poderes), sem teto externo; os itens oficiais são calibrados até +5 por item.',
        'Defesa Mágica = 10 + Espírito + bônus externos (armadura de Espírito, escudo/foco e poderes), sem teto externo; os bônus estruturados dos itens equipados são somados automaticamente.',
        'Efeitos textuais não estruturados e poderes continuam manuais na ficha; os campos manuais de bônus mágico são extras e fichas antigas são migradas para as regras atuais (itens oficiais reconciliados, bônus automáticos recalculados e extras legados zerados).',
        'Bônus externo de defesa física somado integralmente; não há limite externo de +5.',
      ],
    },
    validacao: validation,
    narrativa,
    fonte: {
      secoes: [
        { secao: 'Criação de personagem', ancora: 'criação-de-personagem' },
        { secao: 'Raças', ancora: 'raças', subsecao: race.name },
        { secao: 'Classes', ancora: 'classes', subsecao: cls.name },
      ],
    },
  };
}
