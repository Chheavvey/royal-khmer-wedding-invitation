import { useState } from 'react';
import { Sparkles } from 'lucide-react';

/**
 * Graceful image container with loading shimmer and royal fallback if image path is missing.
 */
export function LuxuryImage({
  src,
  alt,
  className = '',
  style = {},
  imgStyle = {},
  fallbackLabel = '',
}) {
  const [status, setStatus] = useState('loading');

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(145deg, #2d390e 0%, #4b5f19 100%)',
        ...style,
      }}
    >
      {status === 'loading' && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(110deg, rgba(45,57,14,0.9) 25%, rgba(168,197,53,0.22) 50%, rgba(45,57,14,0.9) 75%)',
            backgroundSize: '200% 100%',
            animation: 'goldShimmerFlow 2.2s linear infinite',
          }}
        />
      )}

      {status === 'error' ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            textAlign: 'center',
            color: 'var(--gold-light)',
            gap: '0.65rem',
          }}
        >
          <Sparkles size={28} color="#D4AF37" />
          <span className="en-serif" style={{ fontSize: '1rem', opacity: 0.85 }}>
            {fallbackLabel || alt}
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: status === 'loaded' ? 1 : 0,
            transition: 'opacity 0.6s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
            ...imgStyle,
          }}
        />
      )}
    </div>
  );
}
