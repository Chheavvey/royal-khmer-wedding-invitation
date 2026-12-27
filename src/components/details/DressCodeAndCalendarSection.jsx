import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Link2, MessageCircle, Search, Send, Share2, X } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { useInViewReveal } from '../../hooks/useInViewReveal';
import { KbachCorner, KhmerDivider } from '../common/KhmerOrnaments';
import { SectionReveal } from '../common/SectionReveal';

function StylizedPlaceholderQr({ monogram = 'C&K' }) {
  return (
    <svg viewBox="0 0 220 220" width="100%" height="100%" aria-hidden="true">
      {/* Top-Left Finder */}
      <rect x="14" y="14" width="54" height="54" rx="10" fill="none" stroke="#3B2E14" strokeWidth="8" />
      <rect x="29" y="29" width="24" height="24" rx="4" fill="#3B2E14" />
      {/* Top-Right Finder */}
      <rect x="152" y="14" width="54" height="54" rx="10" fill="none" stroke="#3B2E14" strokeWidth="8" />
      <rect x="167" y="29" width="24" height="24" rx="4" fill="#3B2E14" />
      {/* Bottom-Left Finder */}
      <rect x="14" y="152" width="54" height="54" rx="10" fill="none" stroke="#3B2E14" strokeWidth="8" />
      <rect x="29" y="167" width="24" height="24" rx="4" fill="#3B2E14" />
      {/* QR Pattern Modules */}
      <g fill="#3B2E14">
        <rect x="84" y="14" width="14" height="14" rx="3" />
        <rect x="108" y="14" width="26" height="12" rx="3" />
        <rect x="94" y="36" width="14" height="24" rx="3" />
        <rect x="122" y="42" width="14" height="14" rx="3" />
        <rect x="14" y="84" width="24" height="12" rx="3" />
        <rect x="48" y="84" width="14" height="24" rx="3" />
        <rect x="14" y="112" width="14" height="24" rx="3" />
        <rect x="38" y="122" width="26" height="12" rx="3" />
        <rect x="156" y="86" width="14" height="28" rx="3" />
        <rect x="182" y="86" width="24" height="14" rx="3" />
        <rect x="180" y="114" width="26" height="14" rx="3" />
        <rect x="156" y="128" width="14" height="14" rx="3" />
        <rect x="86" y="156" width="26" height="12" rx="3" />
        <rect x="122" y="156" width="14" height="26" rx="3" />
        <rect x="84" y="182" width="14" height="24" rx="3" />
        <rect x="108" y="192" width="28" height="14" rx="3" />
        <rect x="154" y="156" width="24" height="14" rx="3" />
        <rect x="188" y="154" width="18" height="22" rx="3" />
        <rect x="154" y="184" width="14" height="22" rx="3" />
        <rect x="180" y="188" width="26" height="18" rx="3" />
      </g>
      {/* Center Monogram Badge */}
      <rect
        x="82"
        y="82"
        width="56"
        height="56"
        rx="14"
        fill="#FFFDF8"
        stroke="#B89130"
        strokeWidth="2.5"
      />
      <text
        x="110"
        y="116"
        textAnchor="middle"
        fill="#5C4418"
        fontFamily="Cinzel, Georgia, serif"
        fontWeight="700"
        fontSize="17"
      >
        {monogram}
      </text>
    </svg>
  );
}

export function DressCodeAndCalendarSection() {
  const { dressCode, weddingGift } = weddingConfig;
  const [qrFailed, setQrFailed] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [copiedField, setCopiedField] = useState('');
  const preloadedQrFileRef = useRef(null);
  const { ref: sectionRef, isVisible: nearGiftSection } = useInViewReveal({
    threshold: 0,
    rootMargin: '800px 0px',
  });

  const handleCopyAccount = async (value, fieldKey) => {
    const clean = String(value || '').replace(/\s+/g, '');
    try {
      await navigator.clipboard.writeText(clean);
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField(''), 2000);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const hasRealQr = Boolean(weddingGift?.qrImage && !qrFailed);
  const downloadQrHref = weddingGift?.downloadQrImage || weddingGift?.qrImage;

  useEffect(() => {
    let active = true;
    preloadedQrFileRef.current = null;
    if (!nearGiftSection || !hasRealQr || !downloadQrHref) return undefined;

    fetch(downloadQrHref)
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!active || !blob) return;
        preloadedQrFileRef.current = new File([blob], 'KHQR-PANN-CHHEAV-VEY.jpg', {
          type: 'image/jpeg',
        });
      })
      .catch(() => {
        // Fallback fetch will run on click if needed
      });

    return () => {
      active = false;
    };
  }, [nearGiftSection, hasRealQr, downloadQrHref]);

  const shareTargetUrl =
    typeof window !== 'undefined' && downloadQrHref
      ? new URL(downloadQrHref, window.location.origin).href
      : typeof window !== 'undefined'
        ? window.location.href
        : '';
  const shareTitle = `${weddingGift?.titleKm || 'ចំណងដៃ'} — ${weddingGift?.accountName || 'KHQR'}`;
  const shareText = `${weddingGift?.subtitleKm || 'ចំណងដៃតាមរយៈ KHQR'} (${weddingGift?.accountName || ''})`;

  const handleShareQr = async () => {
    if (isSharing) return;
    setIsSharing(true);

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        // Share ONLY the image file so Android/iOS shows "1 image" + Bank QR / Telegram / Messenger targets
        let qrFile = preloadedQrFileRef.current;

        if (!qrFile && hasRealQr && downloadQrHref) {
          try {
            const response = await fetch(downloadQrHref);
            if (response.ok) {
              const blob = await response.blob();
              qrFile = new File([blob], 'KHQR-PANN-CHHEAV-VEY.jpg', {
                type: 'image/jpeg',
              });
              preloadedQrFileRef.current = qrFile;
            }
          } catch {
            // Ignore fetch failure and try URL share / modal fallback
          }
        }

        if (qrFile && (!navigator.canShare || navigator.canShare({ files: [qrFile] }))) {
          try {
            await navigator.share({ files: [qrFile] });
            return;
          } catch (fileShareErr) {
            if (fileShareErr?.name === 'AbortError') return;
          }
        }

        try {
          await navigator.share({
            title: shareTitle,
            text: shareText,
            url: shareTargetUrl || window.location.href,
          });
          return;
        } catch (urlShareErr) {
          if (urlShareErr?.name === 'AbortError') return;
        }
      }

      setIsShareModalOpen(true);
    } finally {
      setIsSharing(false);
    }
  };

  const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(shareTargetUrl)}&text=${encodeURIComponent(shareText)}`;
  const messengerShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareTargetUrl)}`;

  return (
    <section
      ref={sectionRef}
      id="dress-code"
      className="section-shell navy-royal-surface silk-texture"
      style={{
        borderTop: '1px solid rgba(212, 175, 55, 0.24)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.24)',
      }}
    >
      <div className="section-inner" style={{ maxWidth: '1040px' }}>
        {/* Dress Code Palette */}
        <SectionReveal>
          <div className="section-heading">
            {/* <span className="kh-serif" style={{ letterSpacing: '0.04em', textTransform: 'none' ,color: 'rgba(247, 250, 238, 0.88)' }}>
              <Shirt size={14} /> ពណ៌សម្លៀកបំពាក់
            </span> */}
            <h2
              className="kh-display"
              style={{color: 'var(--gold-light)', fontSize: 'clamp(1.38rem, 3.6vw, 1.95rem)', lineHeight: 1.8}} 
            >
              {dressCode.titleKm}</h2>
            <KhmerDivider maxWidth={280} />
            <p
              className="kh-body"
              style={{ color: 'rgba(247, 250, 238, 0.88)', maxWidth: '620px', margin: '0 auto' }}
            >
              {dressCode.subtitleKm}
            </p>
          </div>
        </SectionReveal>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 'clamp(1rem, 2.5vw, 1.75rem)',
            marginBottom: 'clamp(3rem, 6vw, 4.5rem)',
          }}
        >
          {dressCode.swatches.map((swatch, idx) => (
            <SectionReveal key={swatch.nameKm} delay={idx * 0.07}>
              <div
                style={{
                  width: '150px',
                  padding: '1.15rem 0.85rem',
                  borderRadius: '20px',
                  background:
                    'radial-gradient(circle at 50% 15%, rgba(168, 197, 53, 0.22) 0%, transparent 65%), linear-gradient(168deg, rgba(48, 62, 16, 0.9) 0%, rgba(29, 38, 9, 0.94) 100%)',
                  border: '1.5px solid rgba(212, 175, 55, 0.58)',
                  boxShadow: '0 16px 38px rgba(18, 24, 5, 0.45)',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    width: '74px',
                    height: '74px',
                    margin: '0 auto 0.85rem',
                    borderRadius: '50%',
                    padding: '4px',
                    border: '1.5px solid #D4AF37',
                    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.32)',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: '50%',
                      background: swatch.gradient,
                      boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.35)',
                    }}
                  />
                </div>
                <p className="kh-serif" style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--gold-light)' }}>
                  {swatch.nameKm}
                </p>
              </div>
            </SectionReveal>
          ))}
        </div>

        {/* Single Centered KHQR Card & Bank Details Panel */}
        {weddingGift && (
          <SectionReveal delay={0.12}>
            <div
              id="wedding-gift"
              style={{
                position: 'relative',
                maxWidth: '520px',
                margin: '0 auto',
                padding: 'clamp(1.75rem, 4.5vw, 2.5rem) clamp(1rem, 4vw, 2rem)',
                borderRadius: '28px',
                background:
                  'radial-gradient(circle at 50% 10%, rgba(168, 197, 53, 0.22) 0%, transparent 58%), linear-gradient(168deg, rgba(48, 62, 16, 0.92) 0%, rgba(29, 38, 9, 0.96) 100%)',
                border: '1.5px solid rgba(212, 175, 55, 0.65)',
                boxShadow:
                  '0 28px 72px rgba(18, 24, 5, 0.55), inset 0 0 0 6px rgba(29, 38, 9, 0.45), inset 0 0 0 7.5px rgba(168, 197, 53, 0.28)',
                textAlign: 'center',
                color: 'var(--ivory)',
              }}
            >
              <div style={{ position: 'absolute', top: 10, left: 10, pointerEvents: 'none' }}>
                <KbachCorner position="top-left" size={44} />
              </div>
              <div style={{ position: 'absolute', top: 10, right: 10, pointerEvents: 'none' }}>
                <KbachCorner position="top-right" size={44} />
              </div>

              {/* Heading & Subtitle */}
              <h3
                className="kh-display"
                style={{
                  fontSize: 'clamp(1.38rem, 3.6vw, 1.95rem)',
                  color: 'var(--gold-light)',
                  lineHeight: 1.8,
                  marginBottom: '0.2rem',
                }}
              >
                {weddingGift.titleKm || 'ចំណងដៃ'}
              </h3>
              <p
                className="kh-serif"
                style={{
                  fontSize: 'clamp(0.88rem, 2.2vw, 1rem)',
                  color: 'rgba(245, 230, 184, 0.9)',
                  marginBottom: '0.85rem',
                }}
              >
                {weddingGift.subtitleKm || 'ភ្ញៀវកិត្តិយសអាចផ្ញើចំណងដៃតាមរយៈ QR ខាងក្រោម'}
              </p>

              {/* Top 3-Diamond Ornament */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }} aria-hidden="true">
                <svg width="56" height="16" viewBox="0 0 56 16" fill="none">
                  <path d="M10 4 L13 8 L10 12 L7 8 Z" fill="#D4AF37" />
                  <path d="M28 2 L34 8 L28 14 L22 8 Z" fill="#F5E6B8" stroke="#D4AF37" strokeWidth="1.4" />
                  <path d="M46 4 L49 8 L46 12 L43 8 Z" fill="#D4AF37" />
                </svg>
              </div>

              {/* Clickable QR Card with Zoom Icon */}
              <button
                type="button"
                onClick={() => setIsZoomOpen(true)}
                aria-label="ចុចលើរូប QR ដើម្បីពង្រីក"
                style={{
                  position: 'relative',
                  width: 'min(100%, 272px)',
                  aspectRatio: '1 / 1',
                  margin: '0 auto',
                  padding: '14px',
                  borderRadius: '24px',
                  background: 'linear-gradient(180deg, #FFFDF8 0%, #F7F1E1 100%)',
                  border: '1.8px solid #D4AF37',
                  boxShadow: '0 16px 40px rgba(0, 0, 0, 0.38)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'zoom-in',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    padding: '10px',
                    borderRadius: '16px',
                    border: '1px solid rgba(184, 145, 48, 0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  {hasRealQr ? (
                    <img
                      src={weddingGift.qrImage}
                      loading="lazy"
                      alt={`${weddingGift.bankName} KHQR`}
                      onError={() => setQrFailed(true)}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        display: 'block',
                      }}
                    />
                  ) : (
                    <StylizedPlaceholderQr monogram={weddingGift.monogram || 'C&K'} />
                  )}
                </div>

                {/* Circular Zoom Indicator */}
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    right: '12px',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: '#FFFDF8',
                    border: '1.5px solid #B89130',
                    color: '#6D521B',
                    display: 'grid',
                    placeItems: 'center',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.16)',
                  }}
                >
                  <Search size={15} />
                </span>
              </button>

              <p
                className="kh-serif"
                style={{
                  fontSize: '0.88rem',
                  color: 'rgba(245, 230, 184, 0.9)',
                  marginTop: '0.8rem',
                  marginBottom: '0.95rem',
                }}
              >
                ចុចលើរូប QR ដើម្បីពង្រីក
              </p>

              {/* Download & Share QR Action Buttons */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  marginBottom: '1.45rem',
                }}
              >
                {hasRealQr ? (
                  <a
                    href={downloadQrHref}
                    download="KHQR-PANN-CHHEAV-VEY.jpg"
                    className="btn-royal-gold"
                    style={{
                      padding: '0.7rem 1.35rem',
                      minHeight: '46px',
                      fontSize: 'clamp(0.84rem, 2.8vw, 0.92rem)',
                    }}
                  >
                    <Download size={17} />
                    <span className="kh-body" style={{ fontWeight: 700 }}>
                      ទាញយករូប QR
                    </span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsZoomOpen(true)}
                    className="btn-royal-gold"
                    style={{
                      padding: '0.7rem 1.35rem',
                      minHeight: '46px',
                      fontSize: 'clamp(0.84rem, 2.8vw, 0.92rem)',
                    }}
                  >
                    <Download size={17} />
                    <span className="kh-body" style={{ fontWeight: 700 }}>
                      ទាញយករូប QR
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleShareQr}
                  disabled={isSharing}
                  aria-label="ចែករំលែករូប QR ទៅ Telegram, ធនាគារ ឬ Messenger"
                  className="btn-royal-outline"
                  style={{
                    padding: '0.7rem 1.35rem',
                    minHeight: '46px',
                    fontSize: 'clamp(0.84rem, 2.8vw, 0.92rem)',
                    opacity: isSharing ? 0.7 : 1,
                  }}
                >
                  <Share2 size={17} />
                  <span className="kh-body" style={{ fontWeight: 700 }}>
                    {isSharing ? 'កំពុងបើក...' : 'Share'}
                  </span>
                </button>
              </div>

              {/* Bank Account Details Box (ABA Bank — Name / KHR / USD) */}
              <div
                style={{
                  padding: '1.2rem clamp(0.95rem, 3vw, 1.45rem)',
                  borderRadius: '20px',
                  background: 'rgba(20, 26, 6, 0.56)',
                  border: '1px solid rgba(212, 175, 55, 0.48)',
                  textAlign: 'left',
                }}
              >
                <h3
                  className="en-serif"
                  style={{
                    textAlign: 'center',
                    fontSize: '1.15rem',
                    fontWeight: 700,
                    color: 'var(--gold-light)',
                    marginBottom: '0.95rem',
                    letterSpacing: '0.03em',
                  }}
                >
                  {/* {weddingGift.bankName} */}
                </h3>

                {/* Account Holder Row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    padding: '0.65rem 0',
                    borderBottom: '1px dashed rgba(212, 175, 55, 0.35)',
                    fontSize: 'clamp(0.76rem, 2.5vw, 0.94rem)',
                  }}
                >
                  <span
                    className="kh-serif"
                    style={{ color: '#CFE088', flexShrink: 0, whiteSpace: 'nowrap' }}
                  >
                    ឈ្មោះគណនី
                  </span>
                  <strong
                    style={{
                      color: '#FFFDF9',
                      textAlign: 'right',
                      fontSize: 'clamp(0.68rem, 2.6vw, 0.94rem)',
                      letterSpacing: '0.01em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {weddingGift.accountName}
                  </strong>
                </div>

                {/* KHR Row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.65rem 0',
                    borderBottom: '1px dashed rgba(212, 175, 55, 0.35)',
                    fontSize: 'clamp(0.84rem, 2.2vw, 0.96rem)',
                  }}
                >
                  <span className="kh-serif" style={{ color: '#CFE088' }}>
                    រៀល / KHR
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyAccount(weddingGift.khrAccount, 'khr')}
                    title="ចម្លងលេខគណនីប្រាក់រៀល"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      color: '#FFFDF9',
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                      letterSpacing: '0.04em',
                    }}
                  >
                    <span>{weddingGift.khrAccount}</span>
                    {copiedField === 'khr' ? (
                      <Check size={16} color="#34D399" />
                    ) : (
                      <Copy size={15} color="#F5E6B8" />
                    )}
                  </button>
                </div>

                {/* USD Row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.65rem 0 0.15rem',
                    fontSize: 'clamp(0.84rem, 2.2vw, 0.96rem)',
                  }}
                >
                  <span className="kh-serif" style={{ color: '#CFE088' }}>
                    ដុល្លារ / USD
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyAccount(weddingGift.usdAccount, 'usd')}
                    title="ចម្លងលេខគណនីដុល្លារ"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      color: '#FFFDF9',
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                      letterSpacing: '0.04em',
                    }}
                  >
                    <span>{weddingGift.usdAccount}</span>
                    {copiedField === 'usd' ? (
                      <Check size={16} color="#34D399" />
                    ) : (
                      <Copy size={15} color="#F5E6B8" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </SectionReveal>
        )}
      </div>

      {/* Full-Screen QR Zoom Modal */}
      <AnimatePresence>
        {isZoomOpen && weddingGift && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="ពង្រីករូបភាព QR"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsZoomOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 150,
              background: 'rgba(18, 24, 5, 0.92)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.25rem',
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'relative',
                width: 'min(92vw, 390px)',
                padding: '1.35rem',
                borderRadius: '26px',
                background: '#FFFDF8',
                border: '2px solid #D4AF37',
                boxShadow: '0 24px 70px rgba(0, 0, 0, 0.65)',
                textAlign: 'center',
              }}
            >
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="បិទ"
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: '#2D390E',
                  color: '#F5E6B8',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={18} />
              </button>

              <p className="en-serif" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#2D390E', marginBottom: '0.2rem' }}>
                {weddingGift.bankName}
              </p>
              <p style={{ fontSize: '0.84rem', fontWeight: 600, color: '#6D521B', marginBottom: '0.85rem' }}>
                {weddingGift.accountName}
              </p>

              <div
                style={{
                  width: '100%',
                  aspectRatio: '1 / 1',
                  padding: '10px',
                  borderRadius: '18px',
                  border: '1px solid rgba(184, 145, 48, 0.4)',
                }}
              >
                {hasRealQr ? (
                  <img
                    src={weddingGift.qrImage}
                    alt={`${weddingGift.bankName} KHQR`}
                    style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                  />
                ) : (
                  <StylizedPlaceholderQr monogram={weddingGift.monogram || 'C&K'} />
                )}
              </div>

              {hasRealQr && (
                <div
                  style={{
                    display: 'flex',
                    gap: '0.65rem',
                    marginTop: '1rem',
                  }}
                >
                  <a
                    href={downloadQrHref}
                    download="KHQR-PANN-CHHEAV-VEY.jpg"
                    className="btn-royal-gold"
                    style={{ flex: 1, minHeight: '44px', padding: '0.65rem 1rem', fontSize: '0.88rem' }}
                  >
                    <Download size={16} />
                    <span className="kh-body" style={{ fontWeight: 700 }}>
                      ទាញយករូប QR
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={handleShareQr}
                    disabled={isSharing}
                    className="btn-royal-outline"
                    style={{
                      minHeight: '44px',
                      padding: '0.65rem 1.05rem',
                      fontSize: '0.88rem',
                      color: '#2D390E',
                      borderColor: '#B89130',
                      background: 'rgba(212, 175, 55, 0.14)',
                    }}
                  >
                    <Share2 size={16} />
                    <span className="kh-body" style={{ fontWeight: 700 }}>
                      Share
                    </span>
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fallback Share Modal (for Desktop / Browsers without Native Web Share) */}
      <AnimatePresence>
        {isShareModalOpen && weddingGift && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="ចែករំលែករូប QR"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsShareModalOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 160,
              background: 'rgba(18, 24, 5, 0.88)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.25rem',
            }}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'relative',
                width: 'min(92vw, 370px)',
                padding: '1.4rem',
                borderRadius: '24px',
                background:
                  'linear-gradient(168deg, rgba(48, 62, 16, 0.98) 0%, rgba(25, 33, 8, 0.99) 100%)',
                border: '1.5px solid rgba(212, 175, 55, 0.65)',
                boxShadow: '0 24px 64px rgba(0, 0, 0, 0.65)',
                color: 'var(--ivory)',
                textAlign: 'center',
              }}
            >
              <button
                type="button"
                onClick={() => setIsShareModalOpen(false)}
                aria-label="បិទ"
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: 'rgba(212, 175, 55, 0.16)',
                  border: '1px solid rgba(212, 175, 55, 0.4)',
                  color: '#F5E6B8',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={16} />
              </button>

              <h4
                className="kh-serif"
                style={{
                  fontSize: '1.12rem',
                  color: 'var(--gold-light)',
                  marginBottom: '0.35rem',
                }}
              >
                ចែករំលែករូប KHQR
              </h4>
              <p
                className="kh-body"
                style={{
                  fontSize: '0.84rem',
                  color: 'rgba(245, 230, 184, 0.82)',
                  marginBottom: '1.1rem',
                }}
              >
                ជ្រើសរើសកម្មវិធីដើម្បីផ្ញើ ឬទាញយករូប QR សម្រាប់ស្កេនក្នុងកម្មវិធីធនាគារ
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <a
                  href={telegramShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-outline"
                  style={{ width: '100%', minHeight: '44px', padding: '0.65rem 1rem', fontSize: '0.9rem' }}
                >
                  <Send size={16} />
                  <span className="kh-body" style={{ fontWeight: 600 }}>ផ្ញើទៅ Telegram</span>
                </a>

                <a
                  href={messengerShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-outline"
                  style={{ width: '100%', minHeight: '44px', padding: '0.65rem 1rem', fontSize: '0.9rem' }}
                >
                  <MessageCircle size={16} />
                  <span className="kh-body" style={{ fontWeight: 600 }}>ផ្ញើទៅ Messenger / Facebook</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleCopyAccount(shareTargetUrl, 'qr-link')}
                  className="btn-royal-outline"
                  style={{ width: '100%', minHeight: '44px', padding: '0.65rem 1rem', fontSize: '0.9rem' }}
                >
                  {copiedField === 'qr-link' ? <Check size={16} color="#34D399" /> : <Link2 size={16} />}
                  <span className="kh-body" style={{ fontWeight: 600 }}>
                    {copiedField === 'qr-link' ? 'បានចម្លងតំណរូប QR!' : 'ចម្លងតំណរូប QR'}
                  </span>
                </button>

                {hasRealQr && (
                  <a
                    href={downloadQrHref}
                    download="KHQR-PANN-CHHEAV-VEY.jpg"
                    className="btn-royal-gold"
                    style={{ width: '100%', minHeight: '44px', padding: '0.65rem 1rem', fontSize: '0.9rem' }}
                  >
                    <Download size={16} />
                    <span className="kh-body" style={{ fontWeight: 700 }}>ទាញយករូប QR ទៅ Bank App</span>
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
