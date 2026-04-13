import typeData from '@/data/types.json';
import TypeBadge from '@/components/TypeBadge';
import type { PokemonType } from '@/types/pokemon';

const TYPES = typeData.types as PokemonType[];
const CHART = typeData.chart as Record<PokemonType, Record<PokemonType, number>>;

function cellColor(val: number): string {
  if (val === 0)   return '#2d3436';
  if (val === 0.5) return '#d63031';
  if (val === 2)   return '#00b894';
  if (val === 4)   return '#00cec9';
  return '#636e72';
}

export default function TypeChartPage() {
  return (
    <div className="type-chart-page">
      <h2>Type Chart</h2>
      <p className="hint">Row = attacking type. Column = defending type.</p>
      <div className="type-chart-scroll">
        <table className="type-chart-table">
          <thead>
            <tr>
              <th>Atk ↓ / Def →</th>
              {TYPES.map((t) => (
                <th key={t}>
                  <TypeBadge type={t} size="sm" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TYPES.map((atk) => (
              <tr key={atk}>
                <td><TypeBadge type={atk} size="sm" /></td>
                {TYPES.map((def) => {
                  const val = CHART[atk][def] ?? 1;
                  return (
                    <td key={def} style={{ backgroundColor: cellColor(val), color: '#fff', textAlign: 'center' }}>
                      {val === 1 ? '' : val === 0 ? '✕' : `${val}×`}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="type-chart-legend">
        <span style={{ background: cellColor(0) }}>✕ Immune</span>
        <span style={{ background: cellColor(0.5) }}>½× Resist</span>
        <span style={{ background: cellColor(2) }}>2× Super</span>
        <span style={{ background: cellColor(4) }}>4× Double</span>
      </div>
    </div>
  );
}
