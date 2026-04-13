import { useState } from 'react';
import type { Pokemon } from '@/types/pokemon';
import { usePokemon } from '@/hooks/usePokemon';
import PokemonCard from '@/components/PokemonCard';

interface Props {
  onAddToTeam?: (side: 'player' | 'opponent', pokemon: Pokemon) => void;
}

export default function PokemonSearch({ onAddToTeam }: Props) {
  const { loading, error, fetchPokemon } = usePokemon();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<Pokemon | null>(null);

  async function handleSearch() {
    if (!query.trim()) return;
    const p = await fetchPokemon(query.trim().toLowerCase());
    setResult(p);
  }

  return (
    <div className="pokemon-search">
      <h2>Pokémon Search</h2>
      <div className="search-bar">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Name or Pokédex number…"
          aria-label="Search Pokémon"
        />
        <button className="btn-primary" onClick={handleSearch} disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="search-result">
          <PokemonCard pokemon={result} showWeaknesses />
          {onAddToTeam && (
            <div className="add-buttons">
              <button className="btn-secondary" onClick={() => onAddToTeam('player', result)}>
                + Add to My Team
              </button>
              <button className="btn-outline" onClick={() => onAddToTeam('opponent', result)}>
                + Add to Opponent
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
