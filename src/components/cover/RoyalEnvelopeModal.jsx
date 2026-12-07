import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { weddingConfig } from '../../config/weddingConfig';
import { KbachCorner } from '../common/KhmerOrnaments';

/**
 * Multi-stage 3D Royal Khmer Envelope Opening Sequence:
 * 1. Envelope enters cleanly centered with glowing gold wax seal
 * 2. Wax seal dissolves & 3D top triangular flap rotates open smoothly
 * 3. Gilded ivory invitation card glides upward out of the envelope pocket
 * 4. Cinematic golden light wash transitions into the Wedding Details page
 */
export function RoyalEnvelopeModal({ isOpen, onComplete, guestName = '' }) {
  const [stage, setStage] = useState('idle');
  const { couple, dateTime, meta } = weddingConfig;

  useEffect(() => {
    if (!isOpen) {
      setStage('idle');
      return undefined;
    }

    setStage('appear');
    const t1 = setTimeout(() => setStage('flapOpen'), 620);
    const t2 = setTimeout(() => setStage('cardOut'), 1220);
    const t3 = setTimeout(() => setStage('cinematicOut'), 2350);
    const t4 = setTimeout(() => onComplete(), 2920);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [isOpen, onComplete]);

  const isFlapOpen = stage === 'flapOpen' || stage === 'cardOut' || stage === 'cinematicOut';
  const isCardOut = stage === 'cardOut' || stage === 'cinematicOut';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Opening Royal Wedding Invitation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
            background:
              'radial-gradient(circle at center, rgba(65, 82, 22, 0.98) 0%, rgba(30, 38, 9, 0.99) 75%)',
            overflow: 'hidden',
          }}
        >
          {/* Ambient golden spotlight behind envelope */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: stage === 'cinematicOut' ? 4.5 : isCardOut ? 1.35 : 1,
              opacity: stage === 'cinematicOut' ? 0.95 : 0.45,
            }}
            transition={{ duration: 0.75, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              width: '320px',
              height: '320px',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(245,230,184,0.42) 0%, rgba(212,175,55,0.16) 45%, transparent 72%)',
              filter: 'blur(18px)',
              pointerEvents: 'none',
            }}
          />

          {/* 3D Envelope Perspective Stage */}
          <motion.div
            initial={{ scale: 0.88, y: 24, opacity: 0 }}
            animate={{
              scale: stage === 'cinematicOut' ? 1.08 : 1,
              y: stage === 'cinematicOut' ? -14 : 0,
              opacity: stage === 'cinematicOut' ? 0 : 1,
            }}
            transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'relative',
              width: 'min(90vw, 400px)',
              height: '264px',
              perspective: '1400px',
              marginTop: '3.5rem',
            }}
          >
            {/* Envelope Back Inner Lining */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '14px',
                background: 'linear-gradient(160deg, #4b5f19 0%, #28330c 100%)',
                border: '1.5px solid rgba(212, 175, 55, 0.7)',
                boxShadow: '0 28px 65px rgba(0, 0, 0, 0.65), 0 0 40px rgba(212, 175, 55, 0.18)',
              }}
            />

            {/* Sliding Ivory Royal Invitation Card */}
            <motion.div
              initial={{ y: 12, scale: 0.94 }}
              animate={{
                y: isCardOut ? -142 : 12,
                scale: isCardOut ? 1.03 : 0.94,
              }}
              transition={{ duration: 0.88, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: 'absolute',
                left: '16px',
                right: '16px',
                top: '14px',
                height: '232px',
                borderRadius: '10px',
                background: 'linear-gradient(180deg, #FFFDF9 0%, #F4ECDD 100%)',
                border: '2px solid #D4AF37',
                boxShadow: '0 14px 36px rgba(30, 38, 9, 0.45)',
                padding: '1.15rem 1.25rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                zIndex: isCardOut ? 6 : 2,
                overflow: 'hidden',
              }}
            >
              <div style={{ position: 'absolute', top: '6px', left: '6px' }}>
                <KbachCorner position="top-left" size={34} />
              </div>
              <div style={{ position: 'absolute', top: '6px', right: '6px' }}>
                <KbachCorner position="top-right" size={34} />
              </div>

              <p
                className="kh-serif"
                style={{
                  fontSize: '0.82rem',
                  color: '#9C761F',
                  marginTop: '0.25rem',
                  fontWeight: 700,
                }}
              >
                {meta.titleKm}
              </p>
              <h3
                className="kh-display"
                style={{
                  fontSize: '1.15rem',
                  color: '#2D390E',
                  margin: '0.35rem 0 0.25rem',
                }}
              >
                {couple.groom.shortNameKm} &amp; {couple.bride.shortNameKm}
              </h3>
              {guestName && (
                <p
                  className="kh-serif"
                  style={{
                    fontSize: '0.82rem',
                    color: '#415216',
                    fontWeight: 700,
                    marginBottom: '0.15rem',
                    maxWidth: '100%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  ជូនចំពោះ៖ {guestName}
                </p>
              )}
              <span
                className="kh-serif"
                style={{
                  marginTop: '0.35rem',
                  padding: '0.25rem 0.95rem',
                  borderRadius: '999px',
                  border: '1px solid rgba(212, 175, 55, 0.5)',
                  fontSize: '0.78rem',
                  color: '#7A5B14',
                  fontWeight: 600,
                }}
              >
                {dateTime.displayDateKm}
              </span>
            </motion.div>

            {/* Front Envelope Pocket Flaps (Left, Right, Bottom V-fold meeting cleanly at center) */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '14px',
                overflow: 'hidden',
                zIndex: 4,
                pointerEvents: 'none',
              }}
            >
              <svg viewBox="0 0 400 264" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
                <defs>
                  <linearGradient id="envLeft" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#668023" />
                    <stop offset="100%" stopColor="#3B4B13" />
                  </linearGradient>
                  <linearGradient id="envBottom" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="#2D390E" />
                    <stop offset="100%" stopColor="#728E27" />
                  </linearGradient>
                </defs>
                <polygon points="0,0 202,132 0,264" fill="url(#envLeft)" stroke="rgba(212,175,55,0.4)" strokeWidth="1" />
                <polygon points="400,0 198,132 400,264" fill="url(#envLeft)" stroke="rgba(212,175,55,0.4)" strokeWidth="1" />
                <polygon points="0,264 200,122 400,264" fill="url(#envBottom)" stroke="rgba(212,175,55,0.6)" strokeWidth="1.3" />
              </svg>
            </div>

            {/* 3D Animated Top Envelope Flap */}
            <motion.div
              initial={{ rotateX: 0 }}
              animate={{
                rotateX: isFlapOpen ? -175 : 0,
              }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '146px',
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
                zIndex: isCardOut ? 1 : 5,
                pointerEvents: 'none',
              }}
            >
              <svg
                viewBox="0 0 400 146"
                preserveAspectRatio="none"
                style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.42))' }}
              >
                <defs>
                  <linearGradient id="topFlapGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C9A2A" />
                    <stop offset="100%" stopColor="#455817" />
                  </linearGradient>
                </defs>
                <polygon
                  points="2,2 398,2 200,142"
                  fill="url(#topFlapGrad)"
                  stroke="#D4AF37"
                  strokeWidth="1.6"
                />
              </svg>
            </motion.div>

            {/* Centered Wrapper keeps translate(-50%, -50%) independent of Framer Motion's scale */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 7,
                pointerEvents: 'none',
              }}
            >
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{
                  scale: stage === 'appear' ? 1 : 0.45,
                  opacity: stage === 'appear' ? 1 : 0,
                }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle at 32% 30%, #FFF2C2 0%, #D4AF37 52%, #8F6B17 100%)',
                  border: '2px solid #F9EBBD',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5), 0 0 22px rgba(212, 175, 55, 0.65)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <span
                  className="kh-serif"
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color: '#1E2609',
                  }}
                >
                  {meta.monogramKm}
                </span>
              </motion.div>
            </div>
          </motion.div>

          {/* Status Caption & Skip Action */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === 'cinematicOut' ? 0 : 0.88 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="kh-body"
            style={{
              marginTop: '2.2rem',
              color: '#F5E6B8',
              fontSize: '0.95rem',
              textAlign: 'center',
              letterSpacing: '0.02em',
            }}
          >
            កំពុងបើកសំបុត្រសិរីមង្គល...
          </motion.p>

          <button
            type="button"
            onClick={onComplete}
            className="kh-body"
            style={{
              marginTop: '0.85rem',
              color: 'rgba(230, 201, 122, 0.78)',
              fontSize: '0.82rem',
              textDecoration: 'underline',
              textUnderlineOffset: '4px',
            }}
          >
            ចូលមើលធៀបការ →
          </button>

          {/* Golden Cinematic Dissolve Wash */}
          {stage === 'cinematicOut' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55 }}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'radial-gradient(circle, #FFFDF9 0%, #F5E6B8 65%, #D4AF37 100%)',
                zIndex: 130,
                pointerEvents: 'none',
              }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
