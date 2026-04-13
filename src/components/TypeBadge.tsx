import type { PokemonType } from '@/types/pokemon';
import { typeColor } from '@/utils/typeChart';

interface Props {
  type: PokemonType;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: { fontSize: '0.65rem', padding: '2px 6px' },
  md: { fontSize: '0.8rem',  padding: '3px 10px' },
  lg: { fontSize: '1rem',    padding: '4px 14px' },
};

export default function TypeBadge({ type, size = 'md' }: Props) {
  const bg = typeColor(type);
  const { fontSize, padding } = sizeClasses[size];

  return (
    <span
      style={{
        backgroundColor: bg,
        color: '#fff',
        fontWeight: 700,
        borderRadius: '4px',
        display: 'inline-block',
        textShadow: '0 1px 2px rgba(0,0,0,0.4)',
        fontSize,
        padding,
        letterSpacing: '0.03em',
        textTransform: 'uppercase',
      }}
    >
      {type}
    </span>
  );
}
