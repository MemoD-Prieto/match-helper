import { useState } from 'react';
import type { Pokemon, Move, WeatherCondition, TerrainCondition } from '@/types/pokemon';
import { calculateDamage } from '@/utils/damageCalc';
import movesData from '@/data/moves.json';

interface Props {
  attacker?: Pokemon;
  defender?: Pokemon;
  weather?: WeatherCondition;
  terrain?: TerrainCondition;
}

export default function DamageCalculator({ attacker, defender, weather = 'none', terrain = 'none' }: Props) {
  const [selectedMove, setSelectedMove] = useState<Move | null>(null);
  const [isCritical, setIsCritical] = useState(false);
  const [atkBoost, setAtkBoost] = useState(0);
  const [defBoost, setDefBoost] = useState(0);

  const moves = movesData.moves as Move[];

  const result =
    attacker && defender && selectedMove
      ? calculateDamage({
          attacker, defender, move: selectedMove,
          attackerBoosts: { attack: atkBoost, spAtk: atkBoost },
          defenderBoosts: { defense: defBoost, spDef: defBoost },
          weather, terrain, isCritical,
        })
      : null;

  return (
    <div className="damage-calc">
      <h3>Damage Calculator</h3>
      {(!attacker || !defender) && (
        <p className="hint">Select an attacker and a defender from the battle tracker to calculate damage.</p>
      )}

      {attacker && defender && (
        <>
          <div className="damage-calc__inputs">
            <label>
              Move
              <select
                value={selectedMove?.id ?? ''}
                onChange={(e) => {
                  const mv = moves.find((m) => m.id === Number(e.target.value)) ?? null;
                  setSelectedMove(mv);
                }}
              >
                <option value="">— select move —</option>
                {moves.filter((m) => m.power).map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.type} / {m.category})</option>
                ))}
              </select>
            </label>

            <label>
              Atk boost
              <select value={atkBoost} onChange={(e) => setAtkBoost(Number(e.target.value))}>
                {[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6].map((n) => (
                  <option key={n} value={n}>{n >= 0 ? '+' : ''}{n}</option>
                ))}
              </select>
            </label>

            <label>
              Def boost
              <select value={defBoost} onChange={(e) => setDefBoost(Number(e.target.value))}>
                {[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6].map((n) => (
                  <option key={n} value={n}>{n >= 0 ? '+' : ''}{n}</option>
                ))}
              </select>
            </label>

            <label className="checkbox-label">
              <input type="checkbox" checked={isCritical} onChange={(e) => setIsCritical(e.target.checked)} />
              Critical hit
            </label>
          </div>

          {result && (
            <div className="damage-calc__result">
              <p>
                <strong>{attacker.name}</strong> [{selectedMove?.name}] →{' '}
                <strong>{defender.name}</strong>
              </p>
              <p className="damage-range">
                {result.minPercent}% – {result.maxPercent}%
                <span className="avg"> (avg {result.averagePercent}%)</span>
              </p>
              {result.isKO && <p className="ko-badge">⚡ Guaranteed KO</p>}
              {!result.isKO && result.maxPercent >= 100 && (
                <p className="ko-badge ko-badge--possible">Possible KO</p>
              )}
              <details>
                <summary>All 16 rolls</summary>
                <p className="rolls">{result.rolls.join(', ')}</p>
              </details>
            </div>
          )}
        </>
      )}
    </div>
  );
}
