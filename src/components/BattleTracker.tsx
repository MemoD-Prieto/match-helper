import type { BattleState, BattleSlot } from '@/types/pokemon';
import TypeBadge from './TypeBadge';

interface Props {
  battle: BattleState;
  onNextTurn: () => void;
  onUpdateHp: (side: 'player' | 'opponent', index: number, hp: number) => void;
  onSetStatus: (side: 'player' | 'opponent', index: number, status: BattleSlot['status']) => void;
  onUpdateBoost: (side: 'player' | 'opponent', index: number, stat: keyof BattleSlot['boosts'], delta: number) => void;
  onSetWeather: (w: BattleState['weather']) => void;
  onSetTerrain: (t: BattleState['terrain']) => void;
}

const STATUS_COLORS: Record<BattleSlot['status'], string> = {
  none: 'transparent', burn: '#e74c3c', freeze: '#74b9ff',
  paralysis: '#fdcb6e', poison: '#a29bfe', badpoison: '#6c5ce7',
  sleep: '#636e72',
};

function SlotRow({
  slot, side, index, onUpdateHp, onSetStatus, onUpdateBoost,
}: {
  slot: BattleSlot;
  side: 'player' | 'opponent';
  index: number;
  onUpdateHp: Props['onUpdateHp'];
  onSetStatus: Props['onSetStatus'];
  onUpdateBoost: Props['onUpdateBoost'];
}) {
  const hpPct = slot.maxHp > 0 ? (slot.currentHp / slot.maxHp) * 100 : 0;
  const hpColor = hpPct > 50 ? '#2ecc71' : hpPct > 25 ? '#f1c40f' : '#e74c3c';
  const BOOST_STATS: Array<keyof BattleSlot['boosts']> = ['attack', 'defense', 'spAtk', 'spDef', 'speed'];
  const BOOST_LABELS = ['Atk', 'Def', 'SpA', 'SpD', 'Spe'];

  return (
    <div className={`slot-row ${slot.isFainted ? 'slot-row--fainted' : ''}`}>
      <img
        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${slot.pokemon.id}.png`}
        alt={slot.pokemon.name}
        width={48}
        height={48}
      />
      <div className="slot-row__info">
        <strong>{slot.pokemon.name}</strong>
        <div style={{ display: 'flex', gap: 4 }}>
          {slot.pokemon.types.map((t) => <TypeBadge key={t} type={t} size="sm" />)}
        </div>
      </div>

      {/* HP bar */}
      <div className="slot-row__hp">
        <div className="hp-bar-bg">
          <div className="hp-bar-fill" style={{ width: `${hpPct}%`, backgroundColor: hpColor }} />
        </div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <button onClick={() => onUpdateHp(side, index, slot.currentHp - 10)}>−10</button>
          <span>{slot.currentHp}/{slot.maxHp}</span>
          <button onClick={() => onUpdateHp(side, index, slot.currentHp + 10)}>+10</button>
        </div>
      </div>

      {/* Status */}
      <select
        value={slot.status}
        onChange={(e) => onSetStatus(side, index, e.target.value as BattleSlot['status'])}
        style={{ backgroundColor: STATUS_COLORS[slot.status], color: slot.status === 'none' ? 'inherit' : '#fff' }}
      >
        {['none','burn','freeze','paralysis','poison','badpoison','sleep'].map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      {/* Stat boosts */}
      <div className="slot-row__boosts">
        {BOOST_STATS.map((stat, i) => (
          <div key={stat} className="boost-ctrl">
            <button onClick={() => onUpdateBoost(side, index, stat, -1)}>−</button>
            <span title={stat}>{BOOST_LABELS[i]} {slot.boosts[stat] >= 0 ? '+' : ''}{slot.boosts[stat]}</span>
            <button onClick={() => onUpdateBoost(side, index, stat, 1)}>+</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BattleTracker({ battle, onNextTurn, onUpdateHp, onSetStatus, onUpdateBoost, onSetWeather, onSetTerrain }: Props) {
  return (
    <div className="battle-tracker">
      <header className="battle-tracker__header">
        <h2>Turn {battle.turn}</h2>
        <button className="btn-primary" onClick={onNextTurn}>Next turn →</button>
        <label>
          Weather&nbsp;
          <select value={battle.weather} onChange={(e) => onSetWeather(e.target.value as BattleState['weather'])}>
            {['none','sun','rain','sand','hail'].map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
        </label>
        <label>
          Terrain&nbsp;
          <select value={battle.terrain} onChange={(e) => onSetTerrain(e.target.value as BattleState['terrain'])}>
            {['none','electric','grassy','misty','psychic'].map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
      </header>

      <div className="battle-tracker__sides">
        <section className="battle-side">
          <h3>My Team</h3>
          {battle.playerTeam.length === 0 && <p className="empty-hint">Add Pokémon from the search tab.</p>}
          {battle.playerTeam.map((slot, i) => (
            <SlotRow key={i} slot={slot} side="player" index={i}
              onUpdateHp={onUpdateHp} onSetStatus={onSetStatus} onUpdateBoost={onUpdateBoost} />
          ))}
        </section>

        <section className="battle-side battle-side--opponent">
          <h3>Opponent</h3>
          {battle.opponentTeam.length === 0 && <p className="empty-hint">Add their Pokémon as you spot them.</p>}
          {battle.opponentTeam.map((slot, i) => (
            <SlotRow key={i} slot={slot} side="opponent" index={i}
              onUpdateHp={onUpdateHp} onSetStatus={onSetStatus} onUpdateBoost={onUpdateBoost} />
          ))}
        </section>
      </div>
    </div>
  );
}
