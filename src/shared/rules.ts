/** Bônus fixos de PV e PP concedidos na criação de personagem (v4.0). */
export const CREATION_PV_BONUS = 5;
export const CREATION_PP_BONUS = 5;

/** Divisor da Resistência natural por atributo (v4.0: decisão V1, floor(atributo ÷ 4)). */
export const NATURAL_RESISTANCE_DIVISOR = 4;

export type PrimaryAttribute = 'corpo' | 'mente' | 'espirito';
export type DefenseAttribute = 'corpo' | 'mente';

/**
 * Atributo usado na Defesa Física:
 * - classes cujo atributo principal é Mente (Ladino, Ranger, Bardo) usam Mente;
 * - as demais usam Corpo;
 * - se a classe de Mente estiver usando armadura de Corpo, volta a usar Corpo.
 */
export function physicalDefenseAttribute(
  primary: PrimaryAttribute,
  armorAttribute?: string | null
): DefenseAttribute {
  const blocksMente = Boolean(
    armorAttribute && armorAttribute.split('/').includes('corpo')
  );
  if (primary === 'mente' && !blocksMente) return 'mente';
  return 'corpo';
}

export function calculatePhysicalDefense(
  primary: PrimaryAttribute,
  corpo: number,
  mente: number,
  externalBonus: number,
  armorAttribute?: string | null
): { attribute: DefenseAttribute; base: number; external: number; total: number } {
  const attribute = physicalDefenseAttribute(primary, armorAttribute);
  const base = attribute === 'mente' ? Number(mente) || 0 : Number(corpo) || 0;
  const external = Number(externalBonus) || 0;
  return { attribute, base, external, total: 10 + base + external };
}

/**
 * Resistência natural derivada do atributo, sempre arredondada para baixo.
 * - Corpo ÷ 4 = Resistência Física natural
 * - Espírito ÷ 4 = Resistência Mágica natural
 */
export function calculateNaturalResistance(attribute: number): number {
  const value = Number(attribute);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.floor(value / NATURAL_RESISTANCE_DIVISOR);
}

/**
 * Soma a Resistência natural (atributo ÷ 4) à redução de armadura/escudo/itens
 * e ao maior bônus de poder/traço já informado em `baseReduction`.
 */
export function calculateTotalPhysicalResistance(
  baseReduction: number,
  corpo: number
): number {
  return Math.max(0, Number(baseReduction) || 0) + calculateNaturalResistance(corpo);
}

export function calculateTotalMagicResistance(
  baseReduction: number,
  espirito: number
): number {
  return Math.max(0, Number(baseReduction) || 0) + calculateNaturalResistance(espirito);
}
