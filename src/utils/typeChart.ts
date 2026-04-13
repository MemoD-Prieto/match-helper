import typeData from '@/data/types.json';
import type { PokemonType, TypeEffectiveness } from '@/types/pokemon';

const chart = typeData.chart as Record<PokemonType, Record<PokemonType, number>>;

/**
 * Returns the effectiveness multiplier of an attacking type against one
 * defending type (e.g. Fire vs Grass → 2).
 */
export function getSingleEffectiveness(
  attackingType: PokemonType,
  defendingType: PokemonType
): TypeEffectiveness {
  return (chart[attackingType]?.[defendingType] ?? 1) as TypeEffectiveness;
}

/**
 * Returns the combined effectiveness multiplier of an attacking type against
 * one or two defending types (accounts for dual-typing).
 */
export function getEffectiveness(
  attackingType: PokemonType,
  defendingTypes: PokemonType[]
): TypeEffectiveness {
  const result = defendingTypes.reduce(
    (acc, defType) => acc * getSingleEffectiveness(attackingType, defType),
    1
  );
  return result as TypeEffectiveness;
}

/**
 * Returns a human-readable label for an effectiveness multiplier.
 */
export function effectivenessLabel(eff: TypeEffectiveness): string {
  switch (eff) {
    case 0:    return 'Immune (0×)';
    case 0.25: return 'Very resistant (¼×)';
    case 0.5:  return 'Resistant (½×)';
    case 1:    return 'Neutral (1×)';
    case 2:    return 'Super effective (2×)';
    case 4:    return 'Double super effective (4×)';
    default:   return `${eff}×`;
  }
}

/**
 * For a given defending type combo, returns all attacking types grouped by
 * effectiveness (useful for building a weakness table).
 */
export function getWeaknessTable(
  defendingTypes: PokemonType[]
): Record<TypeEffectiveness, PokemonType[]> {
  const table: Record<TypeEffectiveness, PokemonType[]> = {
    0: [], 0.25: [], 0.5: [], 1: [], 2: [], 4: [],
  };

  (typeData.types as PokemonType[]).forEach((atk) => {
    const eff = getEffectiveness(atk, defendingTypes);
    table[eff].push(atk);
  });

  return table;
}

/** Returns the hex colour for a given Pokémon type. */
export function typeColor(type: PokemonType): string {
  return (typeData.colors as Record<PokemonType, string>)[type] ?? '#888';
}
