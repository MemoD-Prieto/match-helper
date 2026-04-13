import type {
  DamageCalcInput,
  DamageCalcResult,
  StatBoosts,
  WeatherCondition,
  TerrainCondition,
} from '@/types/pokemon';
import { getEffectiveness } from './typeChart';

// ─── Stat-boost multiplier table ─────────────────────────────────────────────
const BOOST_MULT: Record<number, number> = {
  [-6]: 2 / 8, [-5]: 2 / 7, [-4]: 2 / 6, [-3]: 2 / 5, [-2]: 2 / 4,
  [-1]: 2 / 3, [0]: 1, [1]: 3 / 2, [2]: 4 / 2, [3]: 5 / 2,
  [4]: 6 / 2, [5]: 7 / 2, [6]: 8 / 2,
};

function boostMult(stage: number): number {
  return BOOST_MULT[Math.max(-6, Math.min(6, stage))] ?? 1;
}

// ─── Weather modifier ─────────────────────────────────────────────────────────
function weatherMod(
  weather: WeatherCondition,
  moveType: string
): number {
  if (weather === 'sun'  && moveType === 'Fire')  return 1.5;
  if (weather === 'sun'  && moveType === 'Water') return 0.5;
  if (weather === 'rain' && moveType === 'Water') return 1.5;
  if (weather === 'rain' && moveType === 'Fire')  return 0.5;
  return 1;
}

// ─── Terrain modifier ─────────────────────────────────────────────────────────
function terrainMod(
  terrain: TerrainCondition,
  moveType: string,
  isGrounded: boolean
): number {
  if (!isGrounded) return 1;
  if (terrain === 'electric' && moveType === 'Electric') return 1.3;
  if (terrain === 'grassy'   && moveType === 'Grass')    return 1.3;
  if (terrain === 'psychic'  && moveType === 'Psychic')  return 1.3;
  if (terrain === 'misty'    && moveType === 'Dragon')   return 0.5;
  return 1;
}

/**
 * Gen 9 damage formula (simplified — does not include all edge-cases such as
 * screens, abilities, or held items, which are added in the full version).
 *
 * Formula:  ((((2×Level/5+2) × Power × A/D) / 50) + 2) × Modifiers
 * All 16 random rolls (85–100%) are returned so callers can show a range.
 */
export function calculateDamage(input: DamageCalcInput): DamageCalcResult {
  const {
    attacker, defender, move,
    attackerBoosts = {},
    defenderBoosts = {},
    weather = 'none',
    terrain = 'none',
    isCritical = false,
  } = input;

  if (!move.power) {
    return { minDamage: 0, maxDamage: 0, minPercent: 0, maxPercent: 0, averageDamage: 0, averagePercent: 0, isKO: false, rolls: [] };
  }

  const level = 50; // Standard competitive level

  // Effective attack/defense stats
  const isPhysical = move.category === 'Physical';
  const atkStat = isPhysical
    ? attacker.baseStats.attack  * boostMult((attackerBoosts as Partial<StatBoosts>).attack  ?? 0)
    : attacker.baseStats.spAtk  * boostMult((attackerBoosts as Partial<StatBoosts>).spAtk  ?? 0);
  const defStat = isPhysical
    ? defender.baseStats.defense * boostMult((defenderBoosts as Partial<StatBoosts>).defense ?? 0)
    : defender.baseStats.spDef  * boostMult((defenderBoosts as Partial<StatBoosts>).spDef  ?? 0);

  // Base damage before modifiers
  const baseDamage = Math.floor(
    (Math.floor((2 * level) / 5 + 2) * move.power * (atkStat / defStat)) / 50 + 2
  );

  // STAB
  const hasStab = attacker.types.includes(move.type as never);
  const stabMult = hasStab ? 1.5 : 1;

  // Type effectiveness
  const typeEff = getEffectiveness(move.type as never, defender.types as never[]);

  // Weather & terrain (treat non-Flying, non-Balloon as grounded)
  const isGrounded = !defender.types.includes('Flying' as never);
  const wMod = weatherMod(weather, move.type);
  const tMod = terrainMod(terrain, move.type, isGrounded);

  // Critical hit (ignore negative boosts on attacker, ignore positive on defender in Gen 9)
  const critMult = isCritical ? 1.5 : 1;

  // 16 damage rolls (random factor 0.85 to 1.00 in steps of 0.01)
  const rolls: number[] = [];
  for (let r = 85; r <= 100; r++) {
    const roll = Math.floor(baseDamage * stabMult * typeEff * wMod * tMod * critMult * (r / 100));
    rolls.push(roll);
  }

  const defenderHp = defender.baseStats.hp * 2 + 204; // approximate max HP at Lv50 (no EVs/IVs)
  const minD = rolls[0];
  const maxD = rolls[rolls.length - 1];
  const avgD = Math.round(rolls.reduce((a, b) => a + b, 0) / rolls.length);

  return {
    minDamage: minD,
    maxDamage: maxD,
    averageDamage: avgD,
    minPercent: parseFloat(((minD / defenderHp) * 100).toFixed(1)),
    maxPercent: parseFloat(((maxD / defenderHp) * 100).toFixed(1)),
    averagePercent: parseFloat(((avgD / defenderHp) * 100).toFixed(1)),
    isKO: minD >= defenderHp,
    rolls,
  };
}
