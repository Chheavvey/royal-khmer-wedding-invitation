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
      className="section-shell navy-royal-surface silk-texture"
      style={{
        borderTop: '1px solid rgba(212, 175, 55, 0.24)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.24)',
      }}
    >
      <div className="section-inner">
        <SectionReveal>
          <div className="section-heading">
            <span className="eyebrow kh-serif" style={{ letterSpacing: '0.04em', textTransform: 'none' }}>
              ទីកន្លែងរៀបចំកម្មវិធី
            </span>
            <h2>ទីតាំងប្រារព្ធពិធី</h2>
            <p className="kh-serif" style={{ fontSize: '0.96rem', color: 'rgba(245, 230, 184, 0.85)' }}>
              កន្លែងជួបជុំភ្ញៀវកិត្តិយស និងក្រុមគ្រួសារទាំងសងខាងប្រកបដោយក្ដីសោមនស្ស
            </p>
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
                background:
                  'radial-gradient(circle at 50% 12%, rgba(168, 197, 53, 0.2) 0%, transparent 58%), linear-gradient(168deg, rgba(48, 62, 16, 0.9) 0%, rgba(29, 38, 9, 0.94) 100%)',
                border: '1.5px solid rgba(212, 175, 55, 0.62)',
                boxShadow: '0 24px 64px rgba(18, 24, 5, 0.5)',
              }}
            >
              <div style={{ aspectRatio: '16 / 10', overflow: 'hidden' }}>
                <LuxuryImage
                  src={images.venueBanner}
                  alt={venue.nameKm}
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
                <div style={{ position: 'absolute', bottom: 8, right: 8, opacity: 0.7 }}>
                  <KbachCorner position="bottom-right" size={44} />
                </div>

                <div>
                  <div
                    className="kh-serif"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      color: '#CFE088',
                      fontSize: '0.84rem',
                      fontWeight: 700,
                      marginBottom: '0.5rem',
                    }}
                  >
                    <MapPin size={15} />
                    <span>រាជធានីភ្នំពេញ ព្រះរាជាណាចក្រកម្ពុជា</span>
                  </div>

                  <h3
                    className="kh-serif"
                    style={{
                      fontSize: 'clamp(1.1rem, 2.5vw, 1.35rem)',
                      color: 'var(--gold-light)',
                      fontWeight: 700,
                      marginBottom: '0.65rem',
                    }}
                  >
                    {venue.nameKm}
                  </h3>

                  <p className="kh-body" style={{ fontSize: '0.95rem', color: 'rgba(247, 250, 238, 0.9)' }}>
                    {venue.addressKm}
                  </p>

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
                  >
                    <ExternalLink size={16} />
                    <span className="kh-body">បើកផែនទីធំ</span>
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
                  background: '#28330C',
                }}
              >
                <iframe
                  title={`ផែនទី ${venue.nameKm}`}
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
