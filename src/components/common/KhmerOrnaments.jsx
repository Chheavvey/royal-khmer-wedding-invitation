import { useId } from 'react';

/**
 * Traditional Khmer Kbach Corner Flourish (Filigree Lotus & Flame Motif)
 */
export function KbachCorner({ position = 'top-left', size = 78, className = '' }) {
  const gradId = useId();
  const transformMap = {
    'top-left': 'scale(1, 1)',
    'top-right': 'scale(-1, 1)',
    'bottom-left': 'scale(1, -1)',
    'bottom-right': 'scale(-1, -1)',
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ transform: transformMap[position] || 'none' }}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5E6B8" />
          <stop offset="48%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9C761F" />
        </linearGradient>
      </defs>
      {/* Outer Frame Lines */}
      <path
        d="M8 110 V18 C8 12.477 12.477 8 18 8 H110"
        stroke={`url(#${gradId})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16 96 V22 C16 18.686 18.686 16 22 16 H96"
        stroke={`url(#${gradId})`}
        strokeWidth="1"
        strokeOpacity="0.72"
      />
      {/* Corner Kbach Flame Curl */}
      <path
        d="M16 16 C28 16 32 26 24 34 C19 39 14 35 16 28 C18 22 28 20 38 20 C48 20 52 12 62 12 C56 20 46 26 36 26 C28 26 24 34 24 44 C24 54 16 58 12 68 C19 62 24 54 24 44"
        stroke={`url(#${gradId})`}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Stylized Angkor Lotus Petal Cluster */}
      <path
        d="M22 22 C31 24 36 31 35 40 C27 38 22 31 22 22 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.22"
        stroke={`url(#${gradId})`}
        strokeWidth="1.2"
      />
      <circle cx="14" cy="14" r="3" fill={`url(#${gradId})`} />
      <circle cx="48" cy="16" r="1.8" fill={`url(#${gradId})`} />
      <circle cx="16" cy="48" r="1.8" fill={`url(#${gradId})`} />
      {/* Secondary Scrollwork */}
      <path
        d="M66 16 C75 16 79 11 86 13 C82 18 76 20 70 19"
        stroke={`url(#${gradId})`}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M16 66 C16 75 11 79 13 86 C18 82 20 76 19 70"
        stroke={`url(#${gradId})`}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Royal Khmer Lotus Crest Emblem (used above titles & on wax seals)
 */
export function KhmerLotusCrest({ size = 56, className = '' }) {
  const gradId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F9EBBD" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9C761F" />
        </linearGradient>
      </defs>
      {/* Halo ring */}
      <circle cx="40" cy="40" r="34" stroke={`url(#${gradId})`} strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.65" />
      <circle cx="40" cy="40" r="29" stroke={`url(#${gradId})`} strokeWidth="1.2" strokeOpacity="0.85" />
      {/* Center Lotus Spire (Kbach Chan) */}
      <path
        d="M40 12 C44 21 47 28 45 36 C43 42 40 46 40 46 C40 46 37 42 35 36 C33 28 36 21 40 12 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.28"
        stroke={`url(#${gradId})`}
        strokeWidth="1.5"
      />
      {/* Left & Right Lotus Petals */}
      <path
        d="M36 45 C27 42 20 35 19 25 C28 27 34 34 37 42"
        fill={`url(#${gradId})`}
        fillOpacity="0.2"
        stroke={`url(#${gradId})`}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M44 45 C53 42 60 35 61 25 C52 27 46 34 43 42"
        fill={`url(#${gradId})`}
        fillOpacity="0.2"
        stroke={`url(#${gradId})`}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Outer Lower Petals */}
      <path
        d="M35 48 C24 49 16 45 13 38 C21 38 29 41 35 46"
        stroke={`url(#${gradId})`}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M45 48 C56 49 64 45 67 38 C59 38 51 41 45 46"
        stroke={`url(#${gradId})`}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Pedestal Base */}
      <path
        d="M24 54 H56 M29 58 H51 M36 62 H44"
        stroke={`url(#${gradId})`}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="40" cy="30" r="2.2" fill={`url(#${gradId})`} />
    </svg>
  );
}

/**
 * Ornamental Khmer Divider with animated gold filigree lines & central diamond lotus
 */
export function KhmerDivider({ width = '100%', maxWidth = 340, className = '' }) {
  const gradId = useId();
  return (
    <div
      className={className}
      style={{
        width,
        maxWidth,
        margin: '1.1rem auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 360 32" fill="none" style={{ width: '100%', height: 'auto' }}>
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
            <stop offset="30%" stopColor="#D4AF37" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#F9EBBD" stopOpacity="1" />
            <stop offset="70%" stopColor="#D4AF37" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="8" y1="16" x2="146" y2="16" stroke={`url(#${gradId})`} strokeWidth="1.3" />
        <line x1="214" y1="16" x2="352" y2="16" stroke={`url(#${gradId})`} strokeWidth="1.3" />
        {/* Left & Right Curl Filigree */}
        <path
          d="M146 16 C138 10 130 10 126 16 C130 22 138 22 146 16 Z"
          stroke="#D4AF37"
          strokeWidth="1.2"
          fill="#D4AF37"
          fillOpacity="0.18"
        />
        <path
          d="M214 16 C222 10 230 10 234 16 C230 22 222 22 214 16 Z"
          stroke="#D4AF37"
          strokeWidth="1.2"
          fill="#D4AF37"
          fillOpacity="0.18"
        />
        {/* Central Royal Diamond & Lotus */}
        <path
          d="M180 4 L191 16 L180 28 L169 16 Z"
          fill="#D4AF37"
          fillOpacity="0.22"
          stroke="#D4AF37"
          strokeWidth="1.4"
        />
        <path
          d="M180 8 C183 12 184 16 180 24 C176 16 177 12 180 8 Z"
          fill="#F5E6B8"
        />
        <circle cx="158" cy="16" r="2.2" fill="#D4AF37" />
        <circle cx="202" cy="16" r="2.2" fill="#D4AF37" />
      </svg>
    </div>
  );
}

/**
 * Jasmine & Orchid Botanical Corner Garland (SVG floral accent)
 */
export function JasmineGarland({ side = 'left', className = '', style = {} }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{
        transform: side === 'right' ? 'scaleX(-1)' : undefined,
        ...style,
      }}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="180" y2="180">
          <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#F5E6B8" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      {/* Curved Vine */}
      <path
        d="M12 162 C26 112 52 68 118 26 C138 14 156 12 170 14"
        stroke="#D4AF37"
        strokeOpacity="0.55"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M36 138 C56 120 82 110 112 112"
        stroke="#D4AF37"
        strokeOpacity="0.4"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      {/* Leaves */}
      <path d="M44 102 C30 92 26 78 34 68 C44 76 48 90 44 102 Z" fill="#D4AF37" fillOpacity="0.22" stroke="#D4AF37" strokeOpacity="0.55" />
      <path d="M76 68 C64 56 62 42 72 34 C82 44 82 58 76 68 Z" fill="#D4AF37" fillOpacity="0.22" stroke="#D4AF37" strokeOpacity="0.55" />
      <path d="M110 42 C116 28 128 22 140 26 C134 38 122 44 110 42 Z" fill="#D4AF37" fillOpacity="0.22" stroke="#D4AF37" strokeOpacity="0.55" />
      {/* Jasmine Blossoms */}
      {[
        { cx: 58, cy: 84, r: 10 },
        { cx: 94, cy: 50, r: 12 },
        { cx: 136, cy: 26, r: 8.5 },
        { cx: 30, cy: 126, r: 9 },
      ].map((flower, idx) => (
        <g key={idx} transform={`translate(${flower.cx}, ${flower.cy})`}>
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse
              key={angle}
              cx="0"
              cy={-flower.r * 0.58}
              rx={flower.r * 0.34}
              ry={flower.r * 0.62}
              fill={`url(#${gradId})`}
              transform={`rotate(${angle})`}
            />
          ))}
          <circle cx="0" cy="0" r={flower.r * 0.25} fill="#D4AF37" />
        </g>
      ))}
    </svg>
  );
}
