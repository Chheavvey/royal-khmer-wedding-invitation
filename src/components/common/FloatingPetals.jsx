import { useMemo } from 'react';

/**
 * Lightweight GPU-accelerated falling jasmine petals & golden light motes.
 * Uses pure CSS keyframes with randomized delays/drifts for smooth 60fps performance.
 */
export function FloatingPetals({ count = 14, includeMotes = true }) {
  const petals = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const left = ((i * 7.3 + 5) % 94) + 2;
      const delay = -((i * 1.9) % 14);
      const duration = 11 + (i % 6) * 2.2;
      const size = 12 + (i % 4) * 4;
      const drift = (i % 2 === 0 ? 1 : -1) * (24 + (i % 5) * 12);
      const isGold = i % 3 === 0;
      return { id: i, left, delay, duration, size, drift, isGold };
    });
  }, [count]);

  const motes = useMemo(() => {
    if (!includeMotes) return [];
    return Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: (i * 8.7 + 4) % 96,
      top: (i * 13.1 + 8) % 88,
      delay: (i * 0.7) % 4,
      duration: 3.4 + (i % 4) * 0.9,
      size: 3 + (i % 3) * 2,
    }));
  }, [includeMotes]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      {petals.map((petal) => (
        <span
          key={petal.id}
          style={{
            position: 'absolute',
            top: '-24px',
            left: `${petal.left}%`,
            width: `${petal.size}px`,
            height: `${petal.size * 1.25}px`,
            '--drift-x': `${petal.drift}px`,
            animation: `petalFall ${petal.duration}s linear ${petal.delay}s infinite`,
            willChange: 'transform, opacity',
          }}
        >
          <svg viewBox="0 0 24 30" fill="none" style={{ width: '100%', height: '100%' }}>
            <path
              d="M12 1 C19 6 22 16 17 24 C14 28 10 28 7 24 C2 16 5 6 12 1 Z"
              fill={petal.isGold ? 'rgba(245, 230, 184, 0.78)' : 'rgba(255, 250, 240, 0.85)'}
              stroke="rgba(212, 175, 55, 0.45)"
              strokeWidth="0.8"
            />
          </svg>
        </span>
      ))}

      {motes.map((mote) => (
        <span
          key={`mote-${mote.id}`}
          style={{
            position: 'absolute',
            left: `${mote.left}%`,
            top: `${mote.top}%`,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            borderRadius: '50%',
            background: 'radial-gradient(circle, #FFF8DC 0%, #D4AF37 60%, transparent 100%)',
            boxShadow: '0 0 10px rgba(212, 175, 55, 0.7)',
            animation: `moteTwinkle ${mote.duration}s ease-in-out ${mote.delay}s infinite`,
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </div>
  );
}
