import { useState } from 'react';
import { useBattle } from '@/hooks/useBattle';
import BattleTracker from '@/components/BattleTracker';
import DamageCalculator from '@/components/DamageCalculator';
import PokemonSearch from '@/pages/PokemonSearch';
import TypeChartPage from '@/pages/TypeChart';
import type { Pokemon } from '@/types/pokemon';
import './App.css';

type Tab = 'battle' | 'search' | 'damage' | 'types';

const TABS: { id: Tab; label: string }[] = [
  { id: 'battle', label: '⚔️ Battle' },
  { id: 'search', label: '🔍 Search' },
  { id: 'damage', label: '💥 Damage' },
  { id: 'types',  label: '🗂️ Types' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('battle');
  const [selectedAttacker, setSelectedAttacker] = useState<Pokemon | undefined>();
  const [selectedDefender, setSelectedDefender] = useState<Pokemon | undefined>();

  const {
    battle,
    nextTurn,
    setWeather,
    setTerrain,
    addToTeam,
    updateSlotHp,
    setStatus,
    updateBoost,
  } = useBattle();

  function handleAddToTeam(side: 'player' | 'opponent', pokemon: Pokemon) {
    addToTeam(side, pokemon);
    setActiveTab('battle');
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__title">
          <span role="img" aria-label="pokéball">🔴</span> Match Helper
        </div>
        <nav className="app-tabs">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              className={`tab-btn ${activeTab === id ? 'tab-btn--active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main">
        {activeTab === 'battle' && (
          <BattleTracker
            battle={battle}
            onNextTurn={nextTurn}
            onUpdateHp={updateSlotHp}
            onSetStatus={setStatus}
            onUpdateBoost={updateBoost}
            onSetWeather={setWeather}
            onSetTerrain={setTerrain}
          />
        )}
        {activeTab === 'search' && (
          <PokemonSearch onAddToTeam={handleAddToTeam} />
        )}
        {activeTab === 'damage' && (
          <DamageCalculator
            attacker={selectedAttacker}
            defender={selectedDefender}
            weather={battle.weather}
            terrain={battle.terrain}
          />
        )}
        {activeTab === 'types' && <TypeChartPage />}
      </main>

      {/* Quick-pick attacker/defender for damage tab */}
      {activeTab === 'damage' && (
        <aside className="damage-quick-pick">
          <p>Pick attacker/defender from battle teams:</p>
          <div className="quick-pick-row">
            <span>Attacker:</span>
            {[...battle.playerTeam, ...battle.opponentTeam].map((s, i) => (
              <button
                key={i}
                className={`quick-btn ${selectedAttacker?.id === s.pokemon.id ? 'quick-btn--selected' : ''}`}
                onClick={() => setSelectedAttacker(s.pokemon)}
              >
                {s.pokemon.name}
              </button>
            ))}
          </div>
          <div className="quick-pick-row">
            <span>Defender:</span>
            {[...battle.playerTeam, ...battle.opponentTeam].map((s, i) => (
              <button
                key={i}
                className={`quick-btn ${selectedDefender?.id === s.pokemon.id ? 'quick-btn--selected' : ''}`}
                onClick={() => setSelectedDefender(s.pokemon)}
              >
                {s.pokemon.name}
              </button>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}
