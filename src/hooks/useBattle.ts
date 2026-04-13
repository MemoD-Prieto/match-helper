import { useState, useCallback } from 'react';
import type { BattleState, BattleSlot, Pokemon, StatusCondition } from '@/types/pokemon';

const DEFAULT_BOOSTS = {
  attack: 0, defense: 0, spAtk: 0, spDef: 0,
  speed: 0, accuracy: 0, evasion: 0,
};

function createSlot(pokemon: Pokemon): BattleSlot {
  // Approximate max HP at level 50, neutral nature, no EVs
  const maxHp = Math.floor(pokemon.baseStats.hp * 2 * 0.5 + 60 + 10);
  return {
    pokemon,
    currentHp: maxHp,
    maxHp,
    status: 'none',
    boosts: { ...DEFAULT_BOOSTS },
    usedMoves: [],
    isActive: false,
    isFainted: false,
  };
}

const INITIAL_STATE: BattleState = {
  format: 'Singles',
  turn: 1,
  weather: 'none',
  terrain: 'none',
  playerTeam: [],
  opponentTeam: [],
  notes: '',
};

export function useBattle() {
  const [battle, setBattle] = useState<BattleState>(INITIAL_STATE);

  const resetBattle = useCallback(() => setBattle(INITIAL_STATE), []);

  const nextTurn = useCallback(() => {
    setBattle((prev) => ({ ...prev, turn: prev.turn + 1 }));
  }, []);

  const setWeather = useCallback((weather: BattleState['weather']) => {
    setBattle((prev) => ({ ...prev, weather }));
  }, []);

  const setTerrain = useCallback((terrain: BattleState['terrain']) => {
    setBattle((prev) => ({ ...prev, terrain }));
  }, []);

  const addToTeam = useCallback(
    (side: 'player' | 'opponent', pokemon: Pokemon) => {
      const key = side === 'player' ? 'playerTeam' : 'opponentTeam';
      setBattle((prev) => {
        if (prev[key].length >= 6) return prev;
        return { ...prev, [key]: [...prev[key], createSlot(pokemon)] };
      });
    },
    []
  );

  const removeFromTeam = useCallback(
    (side: 'player' | 'opponent', index: number) => {
      const key = side === 'player' ? 'playerTeam' : 'opponentTeam';
      setBattle((prev) => ({
        ...prev,
        [key]: prev[key].filter((_, i) => i !== index),
      }));
    },
    []
  );

  const updateSlotHp = useCallback(
    (side: 'player' | 'opponent', index: number, hp: number) => {
      const key = side === 'player' ? 'playerTeam' : 'opponentTeam';
      setBattle((prev) => {
        const team = [...prev[key]];
        team[index] = {
          ...team[index],
          currentHp: Math.max(0, Math.min(team[index].maxHp, hp)),
          isFainted: hp <= 0,
        };
        return { ...prev, [key]: team };
      });
    },
    []
  );

  const setStatus = useCallback(
    (side: 'player' | 'opponent', index: number, status: StatusCondition) => {
      const key = side === 'player' ? 'playerTeam' : 'opponentTeam';
      setBattle((prev) => {
        const team = [...prev[key]];
        team[index] = { ...team[index], status };
        return { ...prev, [key]: team };
      });
    },
    []
  );

  const updateBoost = useCallback(
    (
      side: 'player' | 'opponent',
      index: number,
      stat: keyof BattleSlot['boosts'],
      delta: number
    ) => {
      const key = side === 'player' ? 'playerTeam' : 'opponentTeam';
      setBattle((prev) => {
        const team = [...prev[key]];
        const current = team[index].boosts[stat];
        team[index] = {
          ...team[index],
          boosts: {
            ...team[index].boosts,
            [stat]: Math.max(-6, Math.min(6, current + delta)),
          },
        };
        return { ...prev, [key]: team };
      });
    },
    []
  );

  const setNotes = useCallback((notes: string) => {
    setBattle((prev) => ({ ...prev, notes }));
  }, []);

  return {
    battle,
    resetBattle,
    nextTurn,
    setWeather,
    setTerrain,
    addToTeam,
    removeFromTeam,
    updateSlotHp,
    setStatus,
    updateBoost,
    setNotes,
  };
}
