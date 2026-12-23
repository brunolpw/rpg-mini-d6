export type DamageType =
  | 'fisico'
  | 'elemental'
  | 'mistico'
  | 'psiquico'
  | 'radiante';

export interface DamageResult {
  final: number;
  minimum: number;
  reduction: number;
}

/**
 * Regra oficial de dano do Mini-d6:
 * - Físico usa Resistência Física (armadura).
 * - Elemental e Místico usam Resistência Mágica.
 * - Psíquico e Radiante usam metade da Resistência Mágica (arredondada para baixo).
 * - Todo ataque que acerta causa pelo menos 1 de dano após a redução.
 */
export function calculateDamage(
  incoming: number,
  type: DamageType,
  armorRes: number,
  magicRes: number
): DamageResult {
  if (incoming <= 0) {
    return { final: 0, minimum: 0, reduction: 0 };
  }
  const minimum = 1;
  const reduction =
    type === 'fisico'
      ? armorRes
      : type === 'psiquico' || type === 'radiante'
        ? Math.floor(magicRes / 2)
        : magicRes;
  return {
    final: Math.max(minimum, incoming - reduction),
    minimum,
    reduction,
  };
}
