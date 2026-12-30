import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MailOpen } from 'lucide-react';
import { weddingConfig } from '../config/weddingConfig';
import { useGuest } from '../context/GuestContext';
import { useMusic } from '../context/MusicContext';
import { FloatingPetals } from '../components/common/FloatingPetals';
import {
  JasmineGarland,
  KbachCorner,
  KhmerDivider,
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
  const { guestName, guestSlug, isLoadingGuest, recordOpen } = useGuest();
  const [isOpeningEnvelope, setIsOpeningEnvelope] = useState(false);
  const [coverStatus, setCoverStatus] = useState('preview');

  const { meta, couple, dateTime, messages, images } = weddingConfig;
  const heroBgSrc = images.coverHeroImage || images.couplePortrait || images.coverBackground;
  // Size the photo for object-fit: cover, including the overscan and slow zoom.
  const heroSrcSet = coverStatus === 'ready'
    ? `${images.coverHeroMobile} 1080w, ${heroBgSrc} 1600w, ${images.coverHeroHd} 2000w`
    : undefined;

  const handleOpenInvitation = () => {
    if (isOpeningEnvelope) return;
    startMusic();
    setIsOpeningEnvelope(true);
    recordOpen();
  };

  const handleEnvelopeComplete = useCallback(() => {
    navigate(guestSlug ? `/invitation?guest=${guestSlug}` : '/invitation');
  }, [navigate, guestSlug]);

  return (
    <main className="cover-page">
      {/* Full-Screen Couple Background Photo with Ken Burns Slow Zoom */}
      <div className="cover-bg-layer" aria-hidden="true">
        <img
          src={images.coverHeroMobile || heroBgSrc}
          srcSet={heroSrcSet}
          sizes="max(112vw, 79vh)"
          onLoad={coverStatus === 'preview' ? () => setCoverStatus('ready') : undefined}
          onError={() => setCoverStatus('fallback')}
          fetchPriority={heroSrcSet ? 'low' : 'high'}
          alt={`${couple.groom.nameKm} និង ${couple.bride.nameKm}`}
          className="cover-bg-image animate-ken-burns"
        />
      </div>
      <div className="cover-scrim" aria-hidden="true" />

      {/* Falling Jasmine Petals & Twinkling Gold Motes */}
      <FloatingPetals count={14} includeMotes />

      {/* Floating Botanical Corner Garlands */}
      <JasmineGarland side="left" className="cover-garland cover-garland--left animate-float-gentle" />
      <JasmineGarland side="right" className="cover-garland cover-garland--right animate-float-gentle" />

      {/* Main Royal Ornamental Open-Window Invitation Frame */}
      <motion.section
        aria-label="ក្របសំបុត្រអញ្ជើញ"
        initial={guestSlug ? false : { opacity: 0, scale: 0.96 }}
        animate={{
          opacity: isOpeningEnvelope ? 0 : 1,
          scale: isOpeningEnvelope ? 0.95 : 1,
        }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="cover-card-frame"
      >
        <div className="cover-corner cover-corner--tl">
          <KbachCorner position="top-left" size={64} />
        </div>
        <div className="cover-corner cover-corner--tr">
          <KbachCorner position="top-right" size={64} />
        </div>
        <div className="cover-corner cover-corner--bl">
          <KbachCorner position="bottom-left" size={64} />
        </div>
        <div className="cover-corner cover-corner--br">
          <KbachCorner position="bottom-right" size={64} />
        </div>

        {/* Top Title */}
        <div className="cover-top-header">
          <motion.h1
            {...textReveal(0.22)}
            className="kh-display"
            style={{
              fontSize: 'clamp(1.45rem, 3.8vw, 1.85rem)',
              color: 'var(--gold-light)',
              marginTop: '0.2rem',
            }}
          >
            {meta.titleKm}
          </motion.h1>
          <motion.p
            {...textReveal(0.3)}
            className="kh-serif"
            style={{
              fontSize: 'clamp(0.86rem, 2.2vw, 1rem)',
              color: 'var(--gold-champagne)',
              marginTop: '0.15rem',
            }}
          >
            {/* {meta.subtitleKm} */}
          </motion.p>
        </div>

        {/* Open Center Window leaving the Couple Portrait & Angkor Wat unobstructed */}
        <div className="cover-photo-window" aria-hidden="true" />

        {/* Bottom Translucent Gold-Trimmed Couple Details & CTA */}
        <div className="cover-bottom-content">
          <div
            className="kh-display champagne-shimmer-text"
            style={{
              fontSize: 'clamp(1.3rem, 3.8vw, 1.85rem)',
              lineHeight: 1.9,
              color: '#FFFFFF',
              textShadow: '0 2px 14px rgba(20, 26, 6, 0.45), 0 0 20px rgba(255, 255, 255, 0.2)',
            }}
          >
            {couple.groom.nameKm}{' '}
            <span style={{ fontSize: '0.98em', margin: '0 0.28rem', WebkitTextFillColor: '#f1d0d0' }}>♥</span>{' '}
            {couple.bride.nameKm}
          </div>

          <KhmerDivider maxWidth={260} />

          {/* Reserve the name line while the first lookup is in flight. */}
          {(guestName || isLoadingGuest) && (
            <div className="cover-guest-badge">
              <span className="kh-serif cover-guest-badge__label">សូមគោរពអញ្ជើញ</span>
              <strong className="cover-guest-badge__name" aria-live="polite" aria-busy={!guestName}>
                {guestName ? guestName.split(/(\p{Script=Khmer}+)/u).map((part, index) =>
                  /\p{Script=Latin}/u.test(part) ? <span key={index} lang="en">{part}</span> : part
                ) : <span aria-hidden="true">…</span>}
              </strong>
            </div>
          )}
           {/* Wedding Date Pill */}
          <motion.div {...textReveal(0.55)} className="cover-date-badge">
            <span className="kh-serif " style={{ fontSize: '0.96rem', color: 'var(--gold-light)' }}>
              {dateTime.displayDateKm}
            </span>
            {/* <span className="kh-body" style={{ fontSize: '0.78rem', color: 'var(--gold-champagne)' }}>
              {dateTime.displayTimeKm}
            </span> */}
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
              aria-label="បើកសំបុត្រអញ្ជើញ"
            >
              <MailOpen size={19} strokeWidth={2.2} />
              <span className="kh-body" style={{ fontWeight: 700, fontSize: '1rem' }}>
                {messages.coverButtonKm}
              </span>
            </button>
          </motion.div>
        </div>
      </motion.section>

      {/* Realistic 3D Envelope Opening Overlay */}
      <RoyalEnvelopeModal
        isOpen={isOpeningEnvelope}
        onComplete={handleEnvelopeComplete}
        guestName={guestName}
      />
    </main>
  );
}
