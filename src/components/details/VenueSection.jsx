import { useEffect, useRef, useState } from 'react';
import { Car, ExternalLink, LocateFixed, MapPin, Navigation } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { KbachCorner, KhmerDivider } from '../common/KhmerOrnaments';
import { SectionReveal } from '../common/SectionReveal';
import './VenueSection.css';

function VenueMap({ venue }) {
  const frame = useRef(null);
  const [exploring, setExploring] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    // Google Maps handles dragging inside a cross-origin frame. Its pin can
    // move independently of our overlay once the frame takes focus.
    let pending;
    const checkFocus = () => {
      pending = requestAnimationFrame(() => {
        if (document.activeElement === frame.current) setExploring(true);
      });
    };
    window.addEventListener('blur', checkFocus);
    return () => {
      window.removeEventListener('blur', checkFocus);
      cancelAnimationFrame(pending);
    };
  }, []);

  return (
    <div className="venue-map">
      <iframe
        key={revision}
        ref={frame}
        title={`ផែនទី ${venue.nameKm}`}
        src={venue.googleMapsEmbedUrl}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        onFocus={() => setExploring(true)}
        onLoad={() => setExploring(false)}
      />
      {exploring ? (
        <button
          type="button"
          className="venue-map__recenter"
          aria-label="បង្ហាញទីតាំងគេហដ្ឋានខាងស្រីឡើងវិញ"
          title="បង្ហាញទីតាំងគេហដ្ឋានខាងស្រីឡើងវិញ"
          onClick={() => setRevision((value) => value + 1)}
        >
          <LocateFixed size={21} aria-hidden="true" />
        </button>
      ) : (
        <div className="venue-map__callout">
          <svg width="96" height="80" viewBox="0 0 96 80" fill="none" aria-hidden="true">
            <path className="venue-map__side" d="M0 80 69 6Q74 0 81 0H96" />
            <path className="venue-map__up" d="M0 80 59 15Q64 10 64 4V-3" />
            <circle cy="80" r="8" fill="#ac1524" opacity=".16" />
            <circle cy="80" r="4.5" fill="#860d23" stroke="#fff6df" />
            <circle cy="80" r="2.4" fill="#d83227" stroke="#ffdf87" strokeWidth="1.4" />
          </svg>
          <img src="/images/venue-home.webp" loading="lazy" alt="គេហដ្ឋានខាងស្រី" />
        </div>
      )}
    </div>
  );
}

export function VenueSection() {
  const { venue } = weddingConfig;

  return (
    <section
      id="venue"
      className="section-shell navy-royal-surface silk-texture"
      style={{
        borderTop: '1px solid rgba(212, 175, 55, 0.24)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.24)',
      }}
    >
      <div className="section-inner" style={{ maxWidth: '780px' }}>
        <SectionReveal>
          <div className="section-heading">
            {/* <span className="eyebrow kh-serif" style={{ letterSpacing: '0.04em', textTransform: 'none' }}>
              ទីកន្លែងរៀបចំកម្មវិធី
            </span> */}
            <h2>ទីតាំងប្រារព្ធពិធី</h2>
            {/* <p className="kh-serif" style={{ fontSize: '0.96rem', color: 'rgba(245, 230, 184, 0.85)' }}>
              កន្លែងជួបជុំភ្ញៀវកិត្តិយស និងក្រុមគ្រួសារទាំងសងខាងប្រកបដោយក្ដីសោមនស្សរីករាយ
            </p> */}
            <KhmerDivider maxWidth={280} />
          </div>
        </SectionReveal>

        <SectionReveal delay={0.1}>
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: '24px',
              overflow: 'hidden',
              background:
                'radial-gradient(circle at 50% 12%, rgba(168, 197, 53, 0.2) 0%, transparent 58%), linear-gradient(168deg, rgba(48, 62, 16, 0.9) 0%, rgba(29, 38, 9, 0.94) 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.62)',
              boxShadow: '0 24px 64px rgba(18, 24, 5, 0.5)',
            }}
          >
            <VenueMap venue={venue} />

            <div
              style={{
                position: 'relative',
                padding: 'clamp(1.35rem, 3vw, 2rem)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ position: 'absolute', bottom: 8, right: 8, opacity: 0.7 }}>
                <KbachCorner position="bottom-right" size={44} />
              </div>

              <div>
                <div
                  className="kh-body"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    color: '#CFE088',
                    fontSize: '1.0rem',
                    fontWeight: 700,
                    marginBottom: '0.5rem',
                  }}
                >
                  <MapPin size={15} />
                  <span>{venue.nameKm}</span>
                </div>

                {/* <h3
                  className="kh-serif"
                  style={{
                    fontSize: 'clamp(1.1rem, 2.5vw, 1.35rem)',
                    color: 'var(--gold-light)',
                    fontWeight: 700,
                    marginBottom: '0.65rem',
                  }}
                >
                  {venue.nameKm}
                </h3> */}

                {venue.addressKm && (
                  <p className="kh-body" style={{ fontSize: '0.95rem', color: 'rgba(247, 250, 238, 0.9)' }}>
                    {venue.addressKm}
                  </p>
                )}

                <div
                  style={{
                    marginTop: '1rem',
                    padding: '0.75rem 0.95rem',
                    borderRadius: '12px',
                    background: 'rgba(168, 197, 53, 0.1)',
                    border: '1px solid rgba(212, 175, 55, 0.36)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                    fontSize: '0.86rem',
                    color: 'rgba(247, 250, 238, 0.92)',
                  }}
                >
                  <Car size={18} color="#F5E6B8" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <p className="kh-body">{venue.parkingNoteKm}</p>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginTop: '1.4rem',
                }}
              >
                <a
                  href={venue.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-gold"
                  style={{ flex: '1 1 180px' }}
                >
                  <Navigation size={17} />
                  <span className="kh-body" style={{ fontWeight: 700 }}>
                    បង្ហាញផ្លូវតាមផែនទី
                  </span>
                </a>
                <a
                  href={venue.googleMapsPlaceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-outline"
                  style={{ flex: '1 1 180px' }}
                >
                  <ExternalLink size={16} />
                  <span className="kh-body" >បើកផែនទីធំ</span>
                </a>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
