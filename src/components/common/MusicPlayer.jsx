import { Music, Pause, Play } from 'lucide-react';
import { useMusic } from '../../context/MusicContext';
import { weddingConfig } from '../../config/weddingConfig';
import './MusicPlayer.css';

/**
 * Persistent floating Royal Gold music controller visible across all pages.
 */
export function MusicPlayer() {
  const { isPlaying, toggleMusic } = useMusic();
  const { trackTitleKm, trackTitleEn } = weddingConfig.music;

  return (
    <div className="music-player-wrap">
      <button
        type="button"
        onClick={toggleMusic}
        aria-label={isPlaying ? 'Pause wedding music' : 'Play wedding music'}
        title={isPlaying ? 'Pause music' : 'Play music'}
        className="music-player-btn"
        style={{
          boxShadow: isPlaying
            ? '0 10px 30px rgba(7, 15, 29, 0.45), 0 0 20px rgba(212, 175, 55, 0.3)'
            : '0 10px 28px rgba(7, 15, 29, 0.38)',
        }}
      >
        {/* Rotating Disc / Play Icon */}
        <span
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #F5E6B8 0%, #D4AF37 55%, #9C761F 100%)',
            color: '#070F1D',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            animation: isPlaying ? 'spinSlow 8s linear infinite' : 'none',
          }}
        >
          {isPlaying ? <Pause size={15} strokeWidth={2.5} /> : <Play size={15} strokeWidth={2.5} style={{ marginLeft: '2px' }} />}
        </span>

        {/* Track Title (compact pill on small phones, full label on >= 520px) */}
        <span className="music-player-meta">
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 600,
              color: '#F5E6B8',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '100%',
            }}
          >
            {trackTitleKm}
          </span>
          <span
            style={{
              fontSize: '0.64rem',
              color: 'rgba(230, 201, 122, 0.78)',
              fontFamily: 'var(--font-en-sans)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '100%',
            }}
          >
            {isPlaying ? trackTitleEn : 'Tap for Music'}
          </span>
        </span>

        {/* Animated Equalizer Bars */}
        <span
          aria-hidden="true"
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: '2.5px',
            height: '16px',
            paddingLeft: '2px',
          }}
        >
          {isPlaying ? (
            [0, 1, 2, 3].map((bar) => (
              <span
                key={bar}
                style={{
                  width: '2.5px',
                  height: '100%',
                  borderRadius: '2px',
                  background: '#D4AF37',
                  transformOrigin: 'bottom',
                  animation: `eqBounce ${0.65 + bar * 0.14}s ease-in-out ${bar * 0.12}s infinite`,
                }}
              />
            ))
          ) : (
            <Music size={15} color="#D4AF37" />
          )}
        </span>
      </button>
    </div>
  );
}
