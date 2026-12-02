import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { KhmerDivider } from '../common/KhmerOrnaments';
import { LuxuryImage } from '../common/LuxuryImage';
import { SectionReveal } from '../common/SectionReveal';

export function GallerySection() {
  const { gallery } = weddingConfig.images;
  const [activeIndex, setActiveIndex] = useState(null);
  const touchStartX = useRef(null);

  const isOpen = activeIndex !== null;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % gallery.length));
  }, [gallery.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? 0 : (prev - 1 + gallery.length) % gallery.length
    );
  }, [gallery.length]);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  // Keyboard Navigation (Escape, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, closeLightbox, goNext, goPrev]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  const activePhoto = activeIndex !== null ? gallery[activeIndex] : null;

  return (
    <section id="gallery" className="section-shell navy-royal-surface">
      <div className="section-inner">
        <SectionReveal>
          <div className="section-heading">
            <span className="eyebrow">Captured Moments</span>
            <h2>កម្រងរូបភាពអនុស្សាវរីយ៍</h2>
            <p className="en-subtitle">Timeless portraits of love, tradition, and celebration</p>
            <KhmerDivider maxWidth={280} />
          </div>
        </SectionReveal>

        {/* Responsive Gallery Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 'clamp(1rem, 2.5vw, 1.5rem)',
          }}
        >
          {gallery.map((item, idx) => (
            <SectionReveal key={item.id} delay={idx * 0.06}>
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View ${item.titleEn}`}
                style={{
                  position: 'relative',
                  width: '100%',
                  textAlign: 'left',
                  padding: '8px',
                  borderRadius: '20px',
                  background: 'linear-gradient(155deg, rgba(245,230,184,0.65) 0%, rgba(212,175,55,0.35) 100%)',
                  boxShadow: '0 18px 40px rgba(0, 0, 0, 0.35)',
                  transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  const img = e.currentTarget.querySelector('img');
                  if (img) img.style.transform = 'scale(1.07)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  const img = e.currentTarget.querySelector('img');
                  if (img) img.style.transform = 'scale(1)';
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    aspectRatio: '4 / 5',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    backgroundColor: '#0A1426',
                  }}
                >
                  <LuxuryImage
                    src={item.src}
                    alt={item.titleEn}
                    style={{ width: '100%', height: '100%' }}
                    imgStyle={{ objectPosition: 'center top' }}
                  />

                  {/* Gradient Caption Scrim */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(180deg, transparent 48%, rgba(7, 15, 29, 0.88) 100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      padding: '1.15rem',
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        background: 'rgba(11, 21, 40, 0.72)',
                        border: '1px solid rgba(212, 175, 55, 0.55)',
                        color: '#F5E6B8',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <Expand size={15} />
                    </span>
                    <span className="kh-serif" style={{ fontSize: '0.95rem', color: 'var(--gold-light)', fontWeight: 600 }}>
                      {item.titleKm}
                    </span>
                    <span className="en-serif" style={{ fontSize: '1.05rem', color: 'var(--ivory)' }}>
                      {item.titleEn}
                    </span>
                  </div>
                </div>
              </button>
            </SectionReveal>
          ))}
        </div>
      </div>

      {/* Full-Screen Interactive Lightbox */}
      <AnimatePresence>
        {isOpen && activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.titleEn}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={closeLightbox}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 140,
              background: 'rgba(5, 10, 20, 0.94)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 'clamp(0.75rem, 3vw, 2rem)',
            }}
          >
            {/* Top Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                top: 'max(14px, env(safe-area-inset-top))',
                left: 'max(16px, env(safe-area-inset-left))',
                right: 'max(16px, env(safe-area-inset-right))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                zIndex: 4,
              }}
            >
              <span
                className="en-display"
                style={{
                  fontSize: '0.82rem',
                  color: 'var(--gold-champagne)',
                  padding: '0.35rem 0.9rem',
                  borderRadius: '999px',
                  border: '1px solid rgba(212, 175, 55, 0.45)',
                  background: 'rgba(11, 21, 40, 0.72)',
                }}
              >
                {activeIndex + 1} / {gallery.length}
              </span>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close gallery lightbox"
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  background: 'rgba(18, 33, 60, 0.88)',
                  border: '1px solid rgba(212, 175, 55, 0.6)',
                  color: '#F5E6B8',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Image Stage */}
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '940px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
              }}
            >
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  background: 'rgba(18, 33, 60, 0.85)',
                  border: '1px solid rgba(212, 175, 55, 0.55)',
                  color: '#F5E6B8',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <ChevronLeft size={22} />
              </button>

              <AnimatePresence mode="wait">
                <motion.figure
                  key={activePhoto.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    margin: 0,
                  }}
                >
                  <img
                    src={activePhoto.src}
                    alt={activePhoto.titleEn}
                    style={{
                      maxHeight: '72dvh',
                      maxWidth: '100%',
                      width: 'auto',
                      borderRadius: '16px',
                      border: '2px solid rgba(212, 175, 55, 0.65)',
                      boxShadow: '0 24px 64px rgba(0, 0, 0, 0.7)',
                      objectFit: 'contain',
                    }}
                  />
                  <figcaption style={{ textAlign: 'center', marginTop: '0.95rem' }}>
                    <p className="kh-serif" style={{ fontSize: '1.05rem', color: '#F5E6B8', fontWeight: 600 }}>
                      {activePhoto.titleKm}
                    </p>
                    <p className="en-serif" style={{ fontSize: '1.15rem', color: '#FFFDF9' }}>
                      {activePhoto.titleEn}
                    </p>
                    <p className="kh-body" style={{ fontSize: '0.84rem', color: 'rgba(230,201,122,0.8)' }}>
                      {activePhoto.captionKm}
                    </p>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  background: 'rgba(18, 33, 60, 0.85)',
                  border: '1px solid rgba(212, 175, 55, 0.55)',
                  color: '#F5E6B8',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <ChevronRight size={22} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
