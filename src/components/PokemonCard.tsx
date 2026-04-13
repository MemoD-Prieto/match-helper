import { useState } from 'react';
import type { Pokemon } from '@/types/pokemon';
import TypeBadge from './TypeBadge';
import { getWeaknessTable } from '@/utils/typeChart';

interface Props {
  pokemon: Pokemon;
  showWeaknesses?: boolean;
}

const statLabels: [keyof Pokemon['baseStats'], string][] = [
  ['hp', 'HP'], ['attack', 'Atk'], ['defense', 'Def'],
  ['spAtk', 'Sp.A'], ['spDef', 'Sp.D'], ['speed', 'Spe'],
];

function statBarColor(value: number): string {
  if (value < 50)  return '#e74c3c';
  if (value < 80)  return '#e67e22';
  if (value < 100) return '#f1c40f';
  if (value < 120) return '#2ecc71';
  return '#27ae60';
}

export default function PokemonCard({ pokemon, showWeaknesses = false }: Props) {
  const [open, setOpen] = useState(showWeaknesses);
  const weaknesses = getWeaknessTable(pokemon.types);
  const total = Object.values(pokemon.baseStats).reduce((a, b) => a + b, 0);

  return (
    <div className="pokemon-card">
      <header className="pokemon-card__header">
        <img
          src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
          alt={pokemon.name}
          width={80}
          height={80}
          loading="lazy"
        />
        <div>
          <h3 className="pokemon-card__name">
            #{String(pokemon.id).padStart(4, '0')} {pokemon.name}
          </h3>
          <div className="pokemon-card__types">
            {pokemon.types.map((t) => (
              <TypeBadge key={t} type={t} size="sm" />
            ))}
          </div>
          <p className="pokemon-card__abilities">
            {pokemon.abilities.join(' / ')}
          </p>
        </div>
      </header>

      {/* Base stats */}
      <section className="pokemon-card__stats">
        {statLabels.map(([key, label]) => {
          const value = pokemon.baseStats[key];
          return (
            <div key={key} className="stat-row">
              <span className="stat-row__label">{label}</span>
              <span className="stat-row__value">{value}</span>
              <div className="stat-row__bar-bg">
                <div
                  className="stat-row__bar-fill"
                  style={{
                    width: `${Math.min(100, (value / 255) * 100)}%`,
                    backgroundColor: statBarColor(value),
                  }}
                />
              </div>
            </div>
          );
        })}
        <p className="pokemon-card__bst">BST {total}</p>
      </section>

      {/* Weakness table toggle */}
      <button
        className="pokemon-card__toggle"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        {open ? 'Hide' : 'Show'} type matchups
      </button>

      {open && (
        <section className="pokemon-card__weaknesses">
          {([4, 2, 0.5, 0.25, 0] as const).map((eff) => {
            const types = weaknesses[eff];
            if (!types.length) return null;
            const label =
              eff === 4   ? '4× (double super eff.)' :
              eff === 2   ? '2× (super eff.)' :
              eff === 0.5 ? '½× (resistant)' :
              eff === 0.25 ? '¼× (very resistant)' :
              '0× (immune)';
            return (
              <div key={eff} className="weakness-row">
                <span className="weakness-row__label">{label}</span>
                <div className="weakness-row__badges">
                  {types.map((t) => <TypeBadge key={t} type={t} size="sm" />)}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
