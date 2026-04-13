// ─── Pokémon Core Types ───────────────────────────────────────────────────────

export type PokemonType =
  | 'Normal' | 'Fire' | 'Water' | 'Electric' | 'Grass' | 'Ice'
  | 'Fighting' | 'Poison' | 'Ground' | 'Flying' | 'Psychic' | 'Bug'
  | 'Rock' | 'Ghost' | 'Dragon' | 'Dark' | 'Steel' | 'Fairy';

export type MoveCategory = 'Physical' | 'Special' | 'Status';

export type StatusCondition = 'burn' | 'freeze' | 'paralysis' | 'poison' | 'badpoison' | 'sleep' | 'none';

export type WeatherCondition = 'sun' | 'rain' | 'sand' | 'hail' | 'none';

export type TerrainCondition = 'electric' | 'grassy' | 'misty' | 'psychic' | 'none';

// ─── Base Stat Block ──────────────────────────────────────────────────────────

export interface BaseStats {
  hp: number;
  attack: number;
  defense: number;
  spAtk: number;
  spDef: number;
  speed: number;
}

// ─── Move ─────────────────────────────────────────────────────────────────────

export interface Move {
  id: number;
  name: string;
  type: PokemonType;
  category: MoveCategory;
  power: number | null;
  accuracy: number | null;
  pp: number;
  description: string;
  priority: number;
  /** Effects that may be relevant mid-battle */
  effect?: string;
}

// ─── Pokémon ──────────────────────────────────────────────────────────────────

export interface Pokemon {
  id: number;
  name: string;
  types: [PokemonType] | [PokemonType, PokemonType];
  baseStats: BaseStats;
  abilities: string[];
  /** Common held items seen in competitive play */
  commonItems?: string[];
  /** Most used moves in competitive formats */
  commonMoves?: string[];
  generation: number;
  isLegendary?: boolean;
  isParadox?: boolean;
}

// ─── Battle Slot ──────────────────────────────────────────────────────────────

export interface BattleSlot {
  pokemon: Pokemon;
  currentHp: number;
  maxHp: number;
  status: StatusCondition;
  boosts: StatBoosts;
  usedMoves: string[];
  isActive: boolean;
  isFainted: boolean;
  item?: string;
  ability?: string;
}

export interface StatBoosts {
  attack: number;    // -6 to +6
  defense: number;
  spAtk: number;
  spDef: number;
  speed: number;
  accuracy: number;
  evasion: number;
}

// ─── Battle State ─────────────────────────────────────────────────────────────

export interface BattleState {
  format: 'Singles' | 'Doubles' | 'VGC';
  turn: number;
  weather: WeatherCondition;
  terrain: TerrainCondition;
  playerTeam: BattleSlot[];
  opponentTeam: BattleSlot[];
  notes: string;
}

// ─── Damage Calculation ───────────────────────────────────────────────────────

export interface DamageCalcInput {
  attacker: Pokemon;
  defender: Pokemon;
  move: Move;
  attackerBoosts?: Partial<StatBoosts>;
  defenderBoosts?: Partial<StatBoosts>;
  weather?: WeatherCondition;
  terrain?: TerrainCondition;
  isCritical?: boolean;
  hasStab?: boolean;
}

export interface DamageCalcResult {
  minDamage: number;
  maxDamage: number;
  minPercent: number;
  maxPercent: number;
  averageDamage: number;
  averagePercent: number;
  isKO: boolean;
  rolls: number[];
}

// ─── Type Chart ───────────────────────────────────────────────────────────────

export type TypeEffectiveness = 0 | 0.25 | 0.5 | 1 | 2 | 4;

export interface TypeMatchup {
  attackingType: PokemonType;
  defendingTypes: PokemonType[];
  effectiveness: TypeEffectiveness;
}
