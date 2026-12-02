import { motion, useScroll, useTransform } from 'framer-motion';
import { Calendar, Sparkles } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { FloatingPetals } from '../common/FloatingPetals';
import {
  JasmineGarland,
  KbachCorner,
  KhmerDivider,
  KhmerLotusCrest,
} from '../common/KhmerOrnaments';

export function WelcomeSection() {
  const { meta, couple, dateTime, messages, images } = weddingConfig;
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 650], [0, 90]);

  return (
    <section
      id="welcome"
      className="navy-royal-surface"
      style={{
        position: 'relative',
        padding: 'clamp(5.5rem, 10vw, 8.5rem) clamp(1rem, 4vw, 2rem) clamp(4rem, 7vw, 6rem)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle Parallax Background Photo */}
      <motion.div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-8% 0',
          y: bgY,
          zIndex: 0,
        }}
      >
        <img
          src={images.coverBackground}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.24,
            filter: 'saturate(1.1) brightness(0.7)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(7,15,29,0.85) 0%, rgba(11,21,40,0.72) 50%, rgba(11,21,40,0.98) 100%)',
          }}
        />
      </motion.div>

      <FloatingPetals count={10} includeMotes />

      <JasmineGarland
        side="left"
        className="animate-float-gentle"
        style={{
          position: 'absolute',
          top: '3.2rem',
          left: 0,
          width: 'clamp(90px, 14vw, 175px)',
          opacity: 0.55,
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      <div className="section-inner" style={{ maxWidth: '860px' }}>
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'relative',
            padding: 'clamp(2.2rem, 5vw, 4rem) clamp(1.25rem, 4.5vw, 3.25rem)',
            borderRadius: '28px',
            background: 'rgba(12, 23, 44, 0.72)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            border: '1.5px solid rgba(212, 175, 55, 0.52)',
            boxShadow: '0 26px 70px rgba(0, 0, 0, 0.45), inset 0 0 0 1px rgba(245, 230, 184, 0.14)',
            textAlign: 'center',
          }}
        >
          <div style={{ position: 'absolute', top: 10, left: 10 }}>
            <KbachCorner position="top-left" size={62} />
          </div>
          <div style={{ position: 'absolute', top: 10, right: 10 }}>
            <KbachCorner position="top-right" size={62} />
          </div>
          <div style={{ position: 'absolute', bottom: 10, left: 10 }}>
            <KbachCorner position="bottom-left" size={62} />
          </div>
          <div style={{ position: 'absolute', bottom: 10, right: 10 }}>
            <KbachCorner position="bottom-right" size={62} />
          </div>

          <div style={{ display: 'grid', placeItems: 'center', marginBottom: '0.65rem' }}>
            <KhmerLotusCrest size={58} />
          </div>

          <p
            className="en-display"
            style={{
              fontSize: '0.76rem',
              letterSpacing: '0.28em',
              color: 'var(--gold-champagne)',
              marginBottom: '0.35rem',
            }}
          >
            {messages.welcomeTitleEn}
          </p>

          <h1
            className="kh-display"
            style={{
              fontSize: 'clamp(1.25rem, 3.3vw, 1.9rem)',
              color: 'var(--gold-light)',
              marginBottom: '0.85rem',
            }}
          >
            {messages.welcomeTitleKm}
          </h1>

          <div
            className="kh-display gold-gradient-text"
            style={{
              fontSize: 'clamp(1.4rem, 4.2vw, 2.35rem)',
              lineHeight: 1.95,
            }}
          >
            {couple.groom.nameKm} <span style={{ fontSize: '0.85em', margin: '0 0.3rem' }}>&amp;</span>{' '}
            {couple.bride.nameKm}
          </div>

          <p
            className="en-serif"
            style={{
              fontSize: 'clamp(1.35rem, 3.2vw, 2.1rem)',
              fontWeight: 600,
              color: 'var(--ivory)',
              marginTop: '0.15rem',
            }}
          >
            {couple.groom.nameEn}{' '}
            <span style={{ color: 'var(--gold-royal)', fontStyle: 'italic' }}>&amp;</span>{' '}
            {couple.bride.nameEn}
          </p>

          <KhmerDivider maxWidth={320} />

          {/* Date Banner */}
          <div
            style={{
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.2rem',
              padding: '0.75rem 1.75rem',
              borderRadius: '16px',
              background: 'rgba(212, 175, 55, 0.1)',
              border: '1px solid rgba(212, 175, 55, 0.42)',
              marginBottom: '1.5rem',
            }}
          >
            <span
              className="kh-serif"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: 'clamp(0.96rem, 2.5vw, 1.12rem)',
                color: 'var(--gold-light)',
                fontWeight: 600,
              }}
            >
              <Calendar size={17} color="#D4AF37" />
              {dateTime.displayDateKm}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'rgba(245, 230, 184, 0.78)' }}>
              {dateTime.displayLunarKm}
            </span>
            <span
              className="en-display"
              style={{ fontSize: '0.74rem', color: 'var(--gold-champagne)', marginTop: '0.15rem' }}
            >
              {dateTime.displayDateEn} • {dateTime.displayTimeEn}
            </span>
          </div>

          {/* Romantic Khmer & English Welcome Text */}
          <p
            className="kh-body"
            style={{
              maxWidth: '660px',
              margin: '0 auto 1rem',
              fontSize: 'clamp(0.95rem, 2.2vw, 1.05rem)',
              color: 'rgba(250, 246, 238, 0.92)',
              lineHeight: 2,
            }}
          >
            {messages.welcomeBodyKm}
          </p>

          <p
            className="en-serif"
            style={{
              maxWidth: '600px',
              margin: '0 auto 1.4rem',
              fontSize: 'clamp(1.05rem, 2.2vw, 1.2rem)',
              fontStyle: 'italic',
              color: 'rgba(230, 201, 122, 0.88)',
            }}
          >
            {messages.welcomeBodyEn}
          </p>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontSize: '0.84rem',
              color: 'var(--gold-champagne)',
              paddingTop: '0.4rem',
            }}
          >
            <Sparkles size={15} />
            <span className="kh-serif">{messages.blessingQuoteKm}</span>
            <Sparkles size={15} />
          </div>

          <p
            className="en-display"
            style={{
              marginTop: '0.6rem',
              fontSize: '0.72rem',
              color: 'rgba(212, 175, 55, 0.72)',
            }}
          >
            {meta.hashtag}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
