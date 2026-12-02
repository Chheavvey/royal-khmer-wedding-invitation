import { Car, ExternalLink, MapPin, Navigation } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { KbachCorner, KhmerDivider } from '../common/KhmerOrnaments';
import { LuxuryImage } from '../common/LuxuryImage';
import { SectionReveal } from '../common/SectionReveal';

export function VenueSection() {
  const { venue, images } = weddingConfig;

  return (
    <section
      id="venue"
      className="section-shell silk-texture"
      style={{ backgroundColor: 'var(--ivory)' }}
    >
      <div className="section-inner">
        <SectionReveal>
          <div className="section-heading">
            <span className="eyebrow">The Royal Venue</span>
            <h2>ទីតាំងប្រារព្ធពិធី</h2>
            <p className="en-subtitle">Where our families and honored guests gather in celebration</p>
            <KhmerDivider maxWidth={280} />
          </div>
        </SectionReveal>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'clamp(1.5rem, 3.5vw, 2.5rem)',
            alignItems: 'stretch',
          }}
        >
          {/* Left: Venue Image & Details Card */}
          <SectionReveal delay={0.1}>
            <div
              style={{
                position: 'relative',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '24px',
                overflow: 'hidden',
                background: 'linear-gradient(180deg, #FFFDF9 0%, #F4ECE0 100%)',
                border: '1.5px solid rgba(212, 175, 55, 0.52)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div style={{ aspectRatio: '16 / 10', overflow: 'hidden' }}>
                <LuxuryImage
                  src={images.venueBanner}
                  alt={venue.nameEn}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>

              <div
                style={{
                  position: 'relative',
                  padding: 'clamp(1.35rem, 3vw, 2rem)',
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ position: 'absolute', bottom: 8, right: 8, opacity: 0.55 }}>
                  <KbachCorner position="bottom-right" size={44} />
                </div>

                <div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      color: 'var(--gold-deep)',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      letterSpacing: '0.16em',
                      textTransform: 'uppercase',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <MapPin size={15} />
                    <span>Phnom Penh, Cambodia</span>
                  </div>

                  <h3
                    className="kh-serif"
                    style={{
                      fontSize: 'clamp(1.1rem, 2.5vw, 1.35rem)',
                      color: 'var(--navy-deep)',
                      fontWeight: 700,
                    }}
                  >
                    {venue.nameKm}
                  </h3>
                  <p
                    className="en-serif"
                    style={{
                      fontSize: '1.22rem',
                      fontWeight: 600,
                      color: 'var(--gold-deep)',
                      marginBottom: '0.85rem',
                    }}
                  >
                    {venue.nameEn}
                  </p>

                  <p className="kh-body" style={{ fontSize: '0.94rem', color: 'var(--ink-body)' }}>
                    {venue.addressKm}
                  </p>
                  <p
                    style={{
                      fontSize: '0.86rem',
                      fontFamily: 'var(--font-en-sans)',
                      color: 'var(--ink-muted)',
                      marginTop: '0.25rem',
                    }}
                  >
                    {venue.addressEn}
                  </p>

                  <div
                    style={{
                      marginTop: '1rem',
                      padding: '0.75rem 0.95rem',
                      borderRadius: '12px',
                      background: 'rgba(212, 175, 55, 0.09)',
                      border: '1px solid rgba(212, 175, 55, 0.3)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      fontSize: '0.84rem',
                      color: 'var(--ink-body)',
                    }}
                  >
                    <Car size={18} color="#9C761F" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <div>
                      <p className="kh-body">{venue.parkingNoteKm}</p>
                      <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{venue.parkingNoteEn}</p>
                    </div>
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
                      បង្ហាញផ្លូវ • Get Directions
                    </span>
                  </a>
                  <a
                    href={venue.googleMapsPlaceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-royal-outline"
                  >
                    <ExternalLink size={16} />
                    <span>Google Maps</span>
                  </a>
                </div>
              </div>
            </div>
          </SectionReveal>

          {/* Right: Interactive Embedded Google Map */}
          <SectionReveal delay={0.18}>
            <div
              style={{
                height: '100%',
                minHeight: '360px',
                borderRadius: '24px',
                padding: '8px',
                background: 'linear-gradient(155deg, #F5E6B8 0%, #D4AF37 50%, #9C761F 100%)',
                boxShadow: 'var(--shadow-royal)',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  minHeight: '344px',
                  borderRadius: '18px',
                  overflow: 'hidden',
                  background: '#101F3A',
                }}
              >
                <iframe
                  title={`Map of ${venue.nameEn}`}
                  src={venue.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  style={{
                    width: '100%',
                    height: '100%',
                    minHeight: '344px',
                    border: 0,
                  }}
                />
              </div>
            </div>
          </SectionReveal>
        </div>
      </div>
    </section>
  );
}
