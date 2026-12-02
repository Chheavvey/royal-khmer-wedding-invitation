import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { weddingConfig } from '../../config/weddingConfig';
import { KbachCorner, KhmerLotusCrest } from '../common/KhmerOrnaments';

/**
 * Multi-stage 3D Royal Khmer Envelope Opening Sequence:
 * 1. Envelope fades in with glowing wax seal
 * 2. Wax seal unlocks & top triangular flap rotates open in 3D perspective
 * 3. Gilded ivory invitation card slides smoothly out of the envelope pocket
 * 4. Cinematic golden light dissolve transitions into the Wedding Details page
 */
export function RoyalEnvelopeModal({ isOpen, onComplete }) {
  const [stage, setStage] = useState('idle');
  const { couple, dateTime, meta } = weddingConfig;

  useEffect(() => {
    if (!isOpen) {
      setStage('idle');
      return undefined;
    }

    setStage('appear');
    const t1 = setTimeout(() => setStage('flapOpen'), 420);
    const t2 = setTimeout(() => setStage('cardOut'), 1050);
    const t3 = setTimeout(() => setStage('cinematicOut'), 2150);
    const t4 = setTimeout(() => onComplete(), 2720);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [isOpen, onComplete]);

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
          transition={{ duration: 0.45 }}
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
              'radial-gradient(circle at center, rgba(22, 39, 71, 0.96) 0%, rgba(7, 15, 29, 0.99) 75%)',
            overflow: 'hidden',
          }}
        >
          {/* Ambient golden spotlight behind envelope */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: stage === 'cinematicOut' ? 4.5 : stage === 'cardOut' ? 1.35 : 1,
              opacity: stage === 'cinematicOut' ? 0.95 : 0.48,
            }}
            transition={{ duration: 0.75, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              width: '320px',
              height: '320px',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(245,230,184,0.45) 0%, rgba(212,175,55,0.18) 45%, transparent 72%)',
              filter: 'blur(18px)',
              pointerEvents: 'none',
            }}
          />

          {/* 3D Envelope Perspective Stage */}
          <motion.div
            initial={{ scale: 0.82, y: 36, opacity: 0 }}
            animate={{
              scale: stage === 'cinematicOut' ? 1.12 : 1,
              y: stage === 'cinematicOut' ? -18 : 0,
              opacity: stage === 'cinematicOut' ? 0 : 1,
            }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'relative',
              width: 'min(90vw, 400px)',
              height: '264px',
              perspective: '1300px',
              marginTop: '3.5rem',
            }}
          >
            {/* Envelope Back Inner Lining */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '14px',
                background: 'linear-gradient(160deg, #10203b 0%, #091224 100%)',
                border: '1.5px solid rgba(212, 175, 55, 0.65)',
                boxShadow: '0 28px 65px rgba(0, 0, 0, 0.65), 0 0 40px rgba(212, 175, 55, 0.18)',
              }}
            />

            {/* Sliding Ivory Royal Invitation Card */}
            <motion.div
              initial={{ y: 12, scale: 0.92, opacity: 0.95 }}
              animate={{
                y: stage === 'cardOut' || stage === 'cinematicOut' ? -136 : 8,
                scale: stage === 'cardOut' || stage === 'cinematicOut' ? 1.03 : 0.93,
                opacity: 1,
              }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'absolute',
                left: '16px',
                right: '16px',
                top: '14px',
                height: '232px',
                borderRadius: '10px',
                background: 'linear-gradient(180deg, #FFFDF9 0%, #F4ECDD 100%)',
                border: '2px solid #D4AF37',
                boxShadow: '0 14px 36px rgba(7, 15, 29, 0.45)',
                padding: '1.15rem 1.25rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                zIndex: stage === 'cardOut' || stage === 'cinematicOut' ? 6 : 2,
                overflow: 'hidden',
              }}
            >
              <div style={{ position: 'absolute', top: '6px', left: '6px' }}>
                <KbachCorner position="top-left" size={34} />
              </div>
              <div style={{ position: 'absolute', top: '6px', right: '6px' }}>
                <KbachCorner position="top-right" size={34} />
              </div>

              <KhmerLotusCrest size={38} />
              <p
                className="en-display"
                style={{
                  fontSize: '0.68rem',
                  color: '#9C761F',
                  marginTop: '0.25rem',
                  fontWeight: 700,
                }}
              >
                {meta.titleEn}
              </p>
              <h3
                className="kh-display"
                style={{
                  fontSize: '1.05rem',
                  color: '#0B1528',
                  margin: '0.2rem 0 0.1rem',
                }}
              >
                {couple.groom.shortNameKm} &amp; {couple.bride.shortNameKm}
              </h3>
              <p
                className="en-serif"
                style={{
                  fontSize: '1.18rem',
                  fontWeight: 600,
                  color: '#12213C',
                }}
              >
                {couple.groom.shortNameEn} &amp; {couple.bride.shortNameEn}
              </p>
              <span
                style={{
                  marginTop: '0.45rem',
                  padding: '0.2rem 0.85rem',
                  borderRadius: '999px',
                  border: '1px solid rgba(212, 175, 55, 0.5)',
                  fontSize: '0.72rem',
                  color: '#7A5B14',
                  fontWeight: 600,
                }}
              >
                {dateTime.displayDateShortEn}
              </span>
            </motion.div>

            {/* Front Envelope Pocket Flaps (Left, Right, Bottom V-fold) */}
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
                    <stop offset="0%" stopColor="#16294B" />
                    <stop offset="100%" stopColor="#0D1A31" />
                  </linearGradient>
                  <linearGradient id="envBottom" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="#0A1426" />
                    <stop offset="100%" stopColor="#1A2F54" />
                  </linearGradient>
                </defs>
                <polygon points="0,0 208,142 0,264" fill="url(#envLeft)" stroke="rgba(212,175,55,0.35)" strokeWidth="1" />
                <polygon points="400,0 192,142 400,264" fill="url(#envLeft)" stroke="rgba(212,175,55,0.35)" strokeWidth="1" />
                <polygon points="0,264 200,118 400,264" fill="url(#envBottom)" stroke="rgba(212,175,55,0.55)" strokeWidth="1.3" />
              </svg>
            </div>

            {/* 3D Animated Top Envelope Flap */}
            <motion.div
              initial={{ rotateX: 0 }}
              animate={{
                rotateX: stage === 'appear' || stage === 'idle' ? 0 : -175,
              }}
              transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '150px',
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
                zIndex: stage === 'cardOut' || stage === 'cinematicOut' ? 1 : 5,
                pointerEvents: 'none',
              }}
            >
              <svg viewBox="0 0 400 150" preserveAspectRatio="none" style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.4))' }}>
                <defs>
                  <linearGradient id="topFlapGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1E3660" />
                    <stop offset="100%" stopColor="#0E1D38" />
                  </linearGradient>
                </defs>
                <polygon
                  points="2,2 398,2 200,146"
                  fill="url(#topFlapGrad)"
                  stroke="#D4AF37"
                  strokeWidth="1.6"
                />
              </svg>
            </motion.div>

            {/* Royal Gold Wax Seal */}
            <motion.div
              animate={{
                scale: stage === 'appear' ? [0.9, 1.04, 1] : 0.4,
                opacity: stage === 'appear' ? 1 : 0,
              }}
              transition={{ duration: 0.4 }}
              style={{
                position: 'absolute',
                left: '50%',
                top: '126px',
                transform: 'translate(-50%, -50%)',
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                background: 'radial-gradient(circle at 32% 30%, #FFF2C2 0%, #D4AF37 52%, #8F6B17 100%)',
                border: '2px solid #F9EBBD',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5), 0 0 22px rgba(212, 175, 55, 0.65)',
                display: 'grid',
                placeItems: 'center',
                zIndex: 7,
                pointerEvents: 'none',
              }}
            >
              <span
                className="en-display"
                style={{
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  color: '#0B1528',
                  letterSpacing: '0.06em',
                }}
              >
                {meta.monogram}
              </span>
            </motion.div>
          </motion.div>

          {/* Status Caption & Skip Action */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === 'cinematicOut' ? 0 : 0.85 }}
            transition={{ delay: 0.2 }}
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
            style={{
              marginTop: '0.85rem',
              color: 'rgba(230, 201, 122, 0.72)',
              fontSize: '0.78rem',
              fontFamily: 'var(--font-en-sans)',
              textDecoration: 'underline',
              textUnderlineOffset: '4px',
            }}
          >
            Enter Invitation →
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
