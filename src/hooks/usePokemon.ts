import { useState, useEffect, useCallback } from 'react';
import type { Pokemon } from '@/types/pokemon';
import seedData from '@/data/pokemon.json';

const CACHE_KEY = 'match-helper:pokemon-cache';
const CACHE_VERSION = 1;

interface CacheEntry {
  version: number;
  data: Record<number, Pokemon>;
}

function loadCache(): Record<number, Pokemon> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const entry: CacheEntry = JSON.parse(raw);
    if (entry.version !== CACHE_VERSION) return {};
    return entry.data;
  } catch {
    return {};
  }
}

function saveCache(data: Record<number, Pokemon>) {
  const entry: CacheEntry = { version: CACHE_VERSION, data };
  localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
}

// ─── Seed cache from bundled JSON ────────────────────────────────────────────
function initCache(): Record<number, Pokemon> {
  const existing = loadCache();
  let changed = false;

  seedData.pokemon.forEach((p) => {
    if (!existing[p.id]) {
      existing[p.id] = p as unknown as Pokemon;
      changed = true;
    }
  });

  if (changed) saveCache(existing);
  return existing;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function usePokemon() {
  const [cache, setCache] = useState<Record<number, Pokemon>>(initCache);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch a Pokémon by name or id from PokéAPI.
   * Returns the cached version if available.
   */
  const fetchPokemon = useCallback(
    async (nameOrId: string | number): Promise<Pokemon | null> => {
      const key = typeof nameOrId === 'number' ? nameOrId : nameOrId.toLowerCase();

      // Check by id first
      if (typeof key === 'number' && cache[key]) return cache[key];

      // Check by name
      const byName = Object.values(cache).find(
        (p) => p.name.toLowerCase() === String(key)
      );
      if (byName) return byName;

      // Fetch from PokéAPI
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${key}`);
        if (!res.ok) throw new Error(`Pokémon "${nameOrId}" not found.`);
        const data = await res.json();

        const mapped: Pokemon = {
          id: data.id,
          name: data.name.charAt(0).toUpperCase() + data.name.slice(1),
          types: data.types.map((t: { type: { name: string } }) =>
            t.type.name.charAt(0).toUpperCase() + t.type.name.slice(1)
          ) as Pokemon['types'],
          baseStats: {
            hp:      data.stats.find((s: { stat: { name: string } }) => s.stat.name === 'hp')?.base_stat ?? 0,
            attack:  data.stats.find((s: { stat: { name: string } }) => s.stat.name === 'attack')?.base_stat ?? 0,
            defense: data.stats.find((s: { stat: { name: string } }) => s.stat.name === 'defense')?.base_stat ?? 0,
            spAtk:   data.stats.find((s: { stat: { name: string } }) => s.stat.name === 'special-attack')?.base_stat ?? 0,
            spDef:   data.stats.find((s: { stat: { name: string } }) => s.stat.name === 'special-defense')?.base_stat ?? 0,
            speed:   data.stats.find((s: { stat: { name: string } }) => s.stat.name === 'speed')?.base_stat ?? 0,
          },
          abilities: data.abilities.map((a: { ability: { name: string } }) =>
            a.ability.name.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
          ),
          generation: 1, // PokeAPI returns this separately; good enough for now
        };

        const updated = { ...cache, [mapped.id]: mapped };
        setCache(updated);
        saveCache(updated);
        return mapped;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [cache]
  );

  return { cache, loading, error, fetchPokemon };
}
