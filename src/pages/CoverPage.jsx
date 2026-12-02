import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MailOpen, Sparkles } from 'lucide-react';
import { weddingConfig } from '../config/weddingConfig';
import { useMusic } from '../context/MusicContext';
import { FloatingPetals } from '../components/common/FloatingPetals';
import { LuxuryImage } from '../components/common/LuxuryImage';
import {
  JasmineGarland,
  KbachCorner,
  KhmerDivider,
  KhmerLotusCrest,
} from '../components/common/KhmerOrnaments';
import { RoyalEnvelopeModal } from '../components/cover/RoyalEnvelopeModal';
import './CoverPage.css';

const textReveal = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
});

export function CoverPage() {
  const navigate = useNavigate();
  const { startMusic } = useMusic();
  const [isOpeningEnvelope, setIsOpeningEnvelope] = useState(false);

  const { meta, couple, dateTime, messages, images } = weddingConfig;

  const handleOpenInvitation = () => {
    startMusic();
    setIsOpeningEnvelope(true);
  };

  const handleEnvelopeComplete = useCallback(() => {
    navigate('/invitation');
  }, [navigate]);

  return (
    <main className="cover-page">
      {/* Background Photo with Ken Burns Slow Zoom */}
      <div className="cover-bg-layer" aria-hidden="true">
        <img
          src={images.coverBackground}
          alt=""
          className="cover-bg-image animate-ken-burns"
        />
      </div>
      <div className="cover-scrim" aria-hidden="true" />

      {/* Falling Jasmine Petals & Twinkling Gold Motes */}
      <FloatingPetals count={14} includeMotes />

      {/* Floating Botanical Corner Garlands */}
      <JasmineGarland side="left" className="cover-garland cover-garland--left animate-float-gentle" />
      <JasmineGarland side="right" className="cover-garland cover-garland--right animate-float-gentle" />

      {/* Main Royal Ornamental Invitation Cover Card */}
      <motion.section
        aria-label="Wedding Invitation Cover"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{
          opacity: isOpeningEnvelope ? 0 : 1,
          scale: isOpeningEnvelope ? 0.95 : 1,
        }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="cover-card-frame"
      >
        <div className="cover-corner cover-corner--tl">
          <KbachCorner position="top-left" size={68} />
        </div>
        <div className="cover-corner cover-corner--tr">
          <KbachCorner position="top-right" size={68} />
        </div>
        <div className="cover-corner cover-corner--bl">
          <KbachCorner position="bottom-left" size={68} />
        </div>
        <div className="cover-corner cover-corner--br">
          <KbachCorner position="bottom-right" size={68} />
        </div>

        {/* Crest & Khmer Ceremony Title */}
        <motion.div {...textReveal(0.1)} style={{ display: 'grid', placeItems: 'center' }}>
          <KhmerLotusCrest size={54} />
        </motion.div>

        <motion.p
          {...textReveal(0.2)}
          className="en-display gold-gradient-text"
          style={{
            fontSize: 'clamp(0.8rem, 2.2vw, 0.96rem)',
            fontWeight: 700,
            marginTop: '0.5rem',
          }}
        >
          {meta.titleEn}
        </motion.p>

        <motion.h1
          {...textReveal(0.28)}
          className="kh-display"
          style={{
            fontSize: 'clamp(1.2rem, 3.6vw, 1.75rem)',
            color: 'var(--gold-light)',
            marginTop: '0.25rem',
          }}
        >
          {meta.titleKm}
        </motion.h1>

        {/* Couple Arched Royal Portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.95, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="cover-portrait-wrap"
        >
          <div className="cover-portrait-aura animate-pulse-aura" aria-hidden="true" />
          <div className="cover-portrait-inner">
            <LuxuryImage
              src={images.couplePortrait}
              alt={`${couple.groom.nameEn} and ${couple.bride.nameEn}`}
              style={{ width: '100%', height: '100%' }}
              imgStyle={{ objectPosition: 'center top' }}
              fallbackLabel={`${couple.groom.shortNameEn} & ${couple.bride.shortNameEn}`}
            />
          </div>
        </motion.div>

        {/* Groom & Bride Names in Khmer and Luxury Serif */}
        <motion.div {...textReveal(0.45)}>
          <div
            className="kh-display gold-gradient-text"
            style={{
              fontSize: 'clamp(1.22rem, 3.5vw, 1.75rem)',
              lineHeight: 1.9,
            }}
          >
            {couple.groom.nameKm} <span style={{ fontSize: '0.88em', margin: '0 0.25rem' }}>♥</span>{' '}
            {couple.bride.nameKm}
          </div>
          <div
            className="en-serif"
            style={{
              fontSize: 'clamp(1.3rem, 3.4vw, 1.9rem)',
              fontWeight: 600,
              color: 'var(--ivory)',
              letterSpacing: '0.03em',
            }}
          >
            {couple.groom.nameEn}{' '}
            <span style={{ color: 'var(--gold-royal)', fontStyle: 'italic' }}>&amp;</span>{' '}
            {couple.bride.nameEn}
          </div>
        </motion.div>

        <KhmerDivider maxWidth={280} />

        {/* Wedding Date Pill */}
        <motion.div {...textReveal(0.55)} className="cover-date-badge">
          <span className="kh-serif" style={{ fontSize: '0.95rem', color: 'var(--gold-light)' }}>
            {dateTime.displayDateKm}
          </span>
          <span
            className="en-display"
            style={{ fontSize: '0.72rem', color: 'var(--gold-champagne)', letterSpacing: '0.18em' }}
          >
            {dateTime.displayDateEn}
          </span>
        </motion.div>

        {/* Khmer Greeting Message */}
        <motion.p {...textReveal(0.65)} className="cover-greeting kh-body">
          {messages.coverGreetingKm}
        </motion.p>

        {/* Royal Gold Open Invitation Button */}
        <motion.div {...textReveal(0.75)}>
          <button
            type="button"
            onClick={handleOpenInvitation}
            className="btn-royal-gold"
            aria-label="Open Royal Wedding Invitation"
          >
            <MailOpen size={19} strokeWidth={2.2} />
            <span className="kh-body" style={{ fontWeight: 700, fontSize: '1rem' }}>
              {messages.coverButtonKm}
            </span>
            <span
              className="en-sans"
              style={{
                fontSize: '0.75rem',
                opacity: 0.8,
                borderLeft: '1px solid rgba(7,15,29,0.28)',
                paddingLeft: '0.6rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              <Sparkles size={13} />
              Open
            </span>
          </button>
        </motion.div>
      </motion.section>

      {/* Realistic 3D Envelope Opening Overlay */}
      <RoyalEnvelopeModal
        isOpen={isOpeningEnvelope}
        onComplete={handleEnvelopeComplete}
      />
    </main>
  );
}
