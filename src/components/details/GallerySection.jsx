import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, Pause, Play, X } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { useInViewReveal } from '../../hooks/useInViewReveal';
import { KhmerDivider } from '../common/KhmerOrnaments';
import { LuxuryImage } from '../common/LuxuryImage';
import { SectionReveal } from '../common/SectionReveal';
import './GallerySection.css';

const CAROUSEL_INTERVAL_MS = 3_000;
const LIGHTBOX_INTERVAL_MS = 6_000;

// Asymmetric Polaroid scrapbook presets (rotation angles & subtle ornaments)
const POLAROID_LAYOUT_PRESETS = [
  { desktopRotate: -4.5, mobileRotate: -1.8, ornament: 'bow-left' },
  { desktopRotate: 3.2, mobileRotate: 1.6, ornament: 'tape' },
  { desktopRotate: -2.4, mobileRotate: -1.5, ornament: 'pin' },
  { desktopRotate: 4, mobileRotate: 1.8, ornament: 'tape' },
  { desktopRotate: -3.2, mobileRotate: -1.6, ornament: 'bow-right' },
  { desktopRotate: 2.8, mobileRotate: 1.5, ornament: 'pin' },
];

function GoldRibbonBow({ className = '' }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 64 54"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF4CC" />
          <stop offset="48%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8F6B17" />
        </linearGradient>
      </defs>
      {/* Left & Right Silk Tails */}
      <path
        d="M31 24 C25 34 19 42 13 49 L21 47 L28 31"
        fill={`url(#${gradId})`}
        stroke="#F9EBBD"
        strokeWidth="0.9"
      />
      <path
        d="M33 24 C39 34 45 42 51 49 L43 47 L36 31"
        fill={`url(#${gradId})`}
        stroke="#F9EBBD"
        strokeWidth="0.9"
      />
      {/* Left & Right Bow Loops */}
      <path
        d="M30 22 C18 8 4 12 7 24 C9 32 22 30 30 24 Z"
        fill={`url(#${gradId})`}
        stroke="#FFF4CC"
        strokeWidth="1.1"
      />
      <path
        d="M34 22 C46 8 60 12 57 24 C55 32 42 30 34 24 Z"
        fill={`url(#${gradId})`}
        stroke="#FFF4CC"
        strokeWidth="1.1"
      />
      {/* Center Silk Knot */}
      <ellipse
        cx="32"
        cy="23"
        rx="5.5"
        ry="5"
        fill="#F5E6B8"
        stroke="#9C761F"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function KhmerFloralCorner({ className = '' }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 140 140"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF2C6" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9A7318" />
        </linearGradient>
      </defs>
      {/* Flowing Gold Vine */}
      <path
        d="M14 126 C18 76 46 32 126 16"
        stroke={`url(#${gradId})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M22 104 C40 94 52 84 62 66"
        stroke={`url(#${gradId})`}
        strokeWidth="1.1"
        strokeOpacity="0.8"
      />
      {/* Khmer Lotus / Jasmine Petals */}
      <path
        d="M44 46 C34 32 36 18 48 16 C54 26 52 38 44 46 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.28"
        stroke={`url(#${gradId})`}
        strokeWidth="1.2"
      />
      <path
        d="M44 46 C28 42 18 48 18 60 C30 62 40 56 44 46 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.24"
        stroke={`url(#${gradId})`}
        strokeWidth="1.2"
      />
      <path
        d="M78 30 C72 18 78 8 88 10 C92 20 86 28 78 30 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.22"
        stroke={`url(#${gradId})`}
        strokeWidth="1.1"
      />
      <circle cx="45" cy="45" r="3.4" fill="#F5E6B8" />
      <circle cx="96" cy="22" r="2.2" fill="#D4AF37" />
      <circle cx="24" cy="92" r="2.2" fill="#D4AF37" />
    </svg>
  );
}

function GoldStar({ size = 16, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6 Z" />
    </svg>
  );
}

function LightboxPhoto({ photo }) {
  const [loaded, setLoaded] = useState(false);
  const alt = photo.altKm ?? photo.titleKm;
  const showPreview = photo.previewSrc && !loaded;

  return (
    <>
      {showPreview && (
        <img
          className="gallery-lightbox-image"
          src={photo.previewSrc}
          srcSet={photo.previewSrcSet}
          alt={alt}
        />
      )}
      <img
        className="gallery-lightbox-image"
        src={photo.src}
        alt={alt}
        hidden={showPreview}
        decoding="async"
        onLoad={() => setLoaded(true)}
      />
    </>
  );
}

export function GallerySection() {
  const { gallery, carouselGallery = [] } = weddingConfig.images;
  const [allLightboxPhotos, setAllLightboxPhotos] = useState([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const [isLightboxPaused, setIsLightboxPaused] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const touchStartX = useRef(null);
  const carouselTouchX = useRef(null);
  const { ref: carouselRef, isVisible: carouselVisible } = useInViewReveal({ once: false });
  const prefersReducedMotion = useReducedMotion();

  const isOpen = activeIndex !== null;

  // The carousel loops through its own slides. The scrapbook also includes the other photos.
  const openLightbox = (index, photos, extras = []) => {
    const sources = new Set(photos.map((photo) => photo.src));
    setAllLightboxPhotos([...photos, ...extras.filter((photo) => !sources.has(photo.src))]);
    setIsLightboxPaused(Boolean(prefersReducedMotion));
    setActiveIndex(index);
  };

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % allLightboxPhotos.length));
  }, [allLightboxPhotos.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + allLightboxPhotos.length) % allLightboxPhotos.length
    );
  }, [allLightboxPhotos.length]);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const carouselNext = useCallback(() => {
    if (carouselGallery.length === 0) return;
    setCarouselIndex((prev) => (prev + 1) % carouselGallery.length);
  }, [carouselGallery.length]);

  const carouselPrev = useCallback(() => {
    if (carouselGallery.length === 0) return;
    setCarouselIndex((prev) => (prev - 1 + carouselGallery.length) % carouselGallery.length);
  }, [carouselGallery.length]);

  // Restart the delay after manual navigation and stop when the lightbox closes.
  useEffect(() => {
    if (activeIndex === null || isLightboxPaused || allLightboxPhotos.length <= 1) return;
    const timer = setTimeout(goNext, LIGHTBOX_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [activeIndex, isLightboxPaused, allLightboxPhotos.length, goNext]);

  // Don't cycle through photos and download new slides while the carousel is off screen.
  useEffect(() => {
    if (!carouselVisible || carouselGallery.length <= 1 || isCarouselPaused || isOpen || prefersReducedMotion) {
      return undefined;
    }
    const timer = setTimeout(carouselNext, CAROUSEL_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [carouselVisible, carouselGallery.length, carouselIndex, isCarouselPaused, isOpen, prefersReducedMotion, carouselNext]);

  const handleCarouselTouchStart = (e) => {
    carouselTouchX.current = e.touches[0]?.clientX ?? null;
  };

  const handleCarouselTouchEnd = (e) => {
    if (carouselTouchX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? carouselTouchX.current;
    const delta = endX - carouselTouchX.current;
    carouselTouchX.current = null;
    if (Math.abs(delta) < 38) return;
    if (delta < 0) carouselNext();
    else carouselPrev();
  };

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

  const activePhoto = activeIndex !== null ? allLightboxPhotos[activeIndex] : null;

  return (
    <section
      id="gallery"
      className="section-shell navy-royal-surface gallery-polaroid-section"
    >
      <div className="section-inner">
        <SectionReveal>
          <div className="section-heading">
            {/* <span
              className="kh-serif"
              style={{ letterSpacing: '0.04em', textTransform: 'none' ,color: 'rgba(245, 230, 184, 0.85)' }}
            >
              អនុស្សាវរីយ៍ដ៏ផ្អែមល្ហែម
            </span> */}
            <h2
              className="kh-display"
              style={{color: 'var(--gold-light)', fontSize: 'clamp(1.38rem, 3.6vw, 1.95rem)', lineHeight: 1.8}} 
            >
              កម្រងរូបភាពអនុស្សាវរីយ៍
            </h2>
            <p
              className="kh-serif"
              style={{ fontSize: '0.96rem', color: 'rgba(245, 230, 184, 0.85)' }}
            >
              កម្រងរូបភាពនៃក្ដីស្រឡាញ់ ប្រពៃណី និងស្នាមញញឹមដ៏កក់ក្ដៅ
            </p>
            <KhmerDivider maxWidth={280} />
          </div>
        </SectionReveal>

        {/* Royal Khmer Polaroid Scrapbook Stage */}
        <div className="gallery-scrapbook-stage">
          {/* Flowing Luxury Gold Silk Ribbon Behind the Polaroid Collage */}
          <svg
            viewBox="0 0 1100 760"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
            className="gallery-bg-ribbon"
          >
            <defs>
              <linearGradient id="scrapbookSilkRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
                <stop offset="18%" stopColor="#F5E6B8" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#D4AF37" stopOpacity="0.52" />
                <stop offset="82%" stopColor="#F5E6B8" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M-30 135 C 210 25, 410 295, 650 165 C 835 65, 975 205, 1130 120"
              stroke="url(#scrapbookSilkRibbon)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M-30 144 C 215 36, 412 308, 654 176 C 838 78, 978 216, 1130 132"
              stroke="url(#scrapbookSilkRibbon)"
              strokeWidth="1.3"
              strokeDasharray="6 8"
            />
            <path
              d="M-20 620 C 240 500, 460 725, 740 580 C 910 492, 1020 570, 1130 510"
              stroke="url(#scrapbookSilkRibbon)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Subtle Floral Ornaments & Twinkling Gold Stars Around Margins */}
          <KhmerFloralCorner className="gallery-floral-accent gallery-floral-accent--tl" />
          <KhmerFloralCorner className="gallery-floral-accent gallery-floral-accent--br" />

          <GoldStar size={16} className="gallery-sparkle gallery-sparkle--1" />
          <GoldStar size={13} className="gallery-sparkle gallery-sparkle--2" />
          <GoldStar size={15} className="gallery-sparkle gallery-sparkle--3" />
          <GoldStar size={12} className="gallery-sparkle gallery-sparkle--4" />

          {/* Asymmetric Overlapping Polaroid Frames */}
          <div className="gallery-scrapbook-grid">
            {gallery.map((item, idx) => {
              const preset = POLAROID_LAYOUT_PRESETS[idx % POLAROID_LAYOUT_PRESETS.length];
              const targetRotate = prefersReducedMotion
                ? 0
                : isMobileViewport
                  ? preset.mobileRotate
                  : preset.desktopRotate;
              const startRotate = prefersReducedMotion
                ? 0
                : targetRotate + (targetRotate < 0 ? -3.5 : 3.5);

              return (
                <motion.div
                  key={item.id}
                  className={`gallery-polaroid-slot gallery-polaroid-slot--${idx % 6}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1, y: 0, rotate: 0 }
                      : { opacity: 0, y: 34, rotate: startRotate }
                  }
                  whileInView={{ opacity: 1, y: 0, rotate: targetRotate }}
                  viewport={{ once: true, amount: 0.16 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.72,
                    delay: prefersReducedMotion ? 0 : (idx % 6) * 0.09,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <button
                    type="button"
                    onClick={() => openLightbox(idx, gallery, carouselGallery)}
                    aria-label={`មើលរូបភាព ${item.titleKm}`}
                    className="gallery-polaroid-card"
                  >
                    {/* Delicate Gold Ornament on Frame Edge (Never Covers Photo) */}
                    {preset.ornament === 'bow-left' && (
                      <GoldRibbonBow className="gallery-polaroid-bow gallery-polaroid-bow--left" />
                    )}
                    {preset.ornament === 'bow-right' && (
                      <GoldRibbonBow className="gallery-polaroid-bow" />
                    )}
                    {preset.ornament === 'tape' && (
                      <span aria-hidden="true" className="gallery-polaroid-tape" />
                    )}
                    {preset.ornament === 'pin' && (
                      <span aria-hidden="true" className="gallery-polaroid-pin" />
                    )}

                    {/* Photo Aperture (Full Uncropped Image) */}
                    <div className="gallery-polaroid-media">
                      <LuxuryImage
                        src={item.previewSrc ?? item.src}
                        srcSet={item.previewSrcSet}
                        alt={item.titleKm}
                        style={{ width: '100%' }}
                        imgStyle={{
                          width: '100%',
                          height: 'auto',
                          aspectRatio: 'auto 2 / 3',
                          objectFit: 'contain',
                          display: 'block',
                        }}
                      />

                      <span aria-hidden="true" className="gallery-polaroid-expand">
                        <Expand size={14} />
                      </span>
                    </div>

                    {/* Classic Archival Polaroid Bottom Caption */}
                    <div className="gallery-polaroid-caption">
                      <span className="gallery-polaroid-title">{item.titleKm}</span>
                      <span className="gallery-polaroid-sub">{item.captionKm}</span>
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Additional 3D Coverflow Photo Carousel */}
        {carouselGallery.length > 0 && (
          <SectionReveal delay={0.12}>
            <div className="gallery-coverflow-wrap">
              <div
                ref={carouselRef}
                className="gallery-coverflow-stage"
                onMouseEnter={() => setIsCarouselPaused(true)}
                onMouseLeave={() => setIsCarouselPaused(false)}
                onTouchStart={handleCarouselTouchStart}
                onTouchEnd={handleCarouselTouchEnd}
              >
                {carouselGallery.map((photo, idx) => {
                  const total = carouselGallery.length;
                  let delta = idx - carouselIndex;
                  if (delta > total / 2) delta -= total;
                  if (delta < -total / 2) delta += total;

                  let slideClass = 'gallery-coverflow-slide gallery-coverflow-slide--far-next';
                  let handleClick = () => setCarouselIndex(idx);

                  if (delta === 0) {
                    slideClass = 'gallery-coverflow-slide gallery-coverflow-slide--active';
                    handleClick = () => openLightbox(idx, carouselGallery);
                  } else if (delta === -1) {
                    slideClass = 'gallery-coverflow-slide gallery-coverflow-slide--prev';
                    handleClick = carouselPrev;
                  } else if (delta === 1) {
                    slideClass = 'gallery-coverflow-slide gallery-coverflow-slide--next';
                    handleClick = carouselNext;
                  } else if (delta < -1) {
                    slideClass = 'gallery-coverflow-slide gallery-coverflow-slide--far-prev';
                  }

                  const isNear = Math.abs(delta) <= 2;

                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={handleClick}
                      className={slideClass}
                      aria-label={photo.altKm}
                      tabIndex={Math.abs(delta) <= 1 ? 0 : -1}
                    >
                      {isNear && (
                        <img
                          src={photo.previewSrc ?? photo.src}
                          srcSet={carouselVisible && delta === 0 ? photo.previewSrcSet : undefined}
                          fetchPriority={delta === 0 ? 'auto' : 'low'}
                          alt={photo.altKm}
                          style={{ objectPosition: photo.objectPosition }}
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={carouselPrev}
                  aria-label="រូបភាពមុន"
                  className="gallery-coverflow-nav gallery-coverflow-nav--prev"
                >
                  <ChevronLeft size={20} />
                </button>

                <button
                  type="button"
                  onClick={carouselNext}
                  aria-label="រូបភាពបន្ទាប់"
                  className="gallery-coverflow-nav gallery-coverflow-nav--next"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              <div className="gallery-coverflow-counter">
                {carouselIndex + 1} / {carouselGallery.length}
              </div>
            </div>
          </SectionReveal>
        )}
      </div>

      {/* Full-Screen Interactive Lightbox */}
      <AnimatePresence>
        {isOpen && activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.altKm ?? activePhoto.titleKm}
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
              background: 'rgba(30, 38, 9, 0.94)',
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
                  background: 'rgba(45, 57, 14, 0.78)',
                }}
              >
                {activeIndex + 1} / {allLightboxPhotos.length}
              </span>

              <div className="gallery-lightbox-actions">
                {allLightboxPhotos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setIsLightboxPaused((paused) => !paused)}
                    aria-label={isLightboxPaused ? 'Play slideshow' : 'Pause slideshow'}
                  >
                    {isLightboxPaused ? <Play size={18} /> : <Pause size={18} />}
                  </button>
                )}
                <button type="button" onClick={closeLightbox} aria-label="Close gallery lightbox">
                  <X size={20} />
                </button>
              </div>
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
                  background: 'rgba(54, 70, 17, 0.88)',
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
                  <LightboxPhoto photo={activePhoto} />
                  <figcaption style={{ textAlign: 'center', marginTop: '0.95rem' }}>
                    {activePhoto.titleKm && (
                      <p
                        className="kh-serif"
                        style={{ fontSize: '1.08rem', color: '#F5E6B8', fontWeight: 600 }}
                      >
                        {activePhoto.titleKm}
                      </p>
                    )}
                    <p
                      className="kh-body"
                      style={{ fontSize: '0.88rem', color: 'rgba(230,201,122,0.86)' }}
                    >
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
                  background: 'rgba(54, 70, 17, 0.88)',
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
