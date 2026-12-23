/** Bônus fixos de PV e PP concedidos na criação de personagem (v4.0). */
export const CREATION_PV_BONUS = 5;
export const CREATION_PP_BONUS = 5;

/** Divisor da Resistência natural por atributo (v4.0: mantém cenário A). */
export const NATURAL_RESISTANCE_DIVISOR = 2;

/**
 * Resistência natural derivada do atributo, sempre arredondada para baixo.
 * - Corpo ÷ 2 = Resistência Física natural
 * - Espírito ÷ 2 = Resistência Mágica natural
 */
export function calculateNaturalResistance(attribute: number): number {
  const value = Number(attribute);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.floor(value / NATURAL_RESISTANCE_DIVISOR);
}

/**
 * Soma a Resistência natural (atributo ÷ 2) à redução de armadura/escudo/itens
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
