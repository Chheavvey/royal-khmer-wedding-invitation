import { Heart } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { KbachCorner, KhmerDivider } from '../common/KhmerOrnaments';
import { LuxuryImage } from '../common/LuxuryImage';
import { SectionReveal } from '../common/SectionReveal';
import './CoupleSection.css';

function CoupleCard({ person }) {
  const hasFather = Boolean(person.fatherNameKm);
  const hasMother = Boolean(person.motherNameKm);
  const hasParents = hasFather || hasMother;

  return (
    <div className="couple-card">
      <div className="couple-card__corner couple-card__corner--left">
        <KbachCorner position="top-left" size={42} />
      </div>
      <div className="couple-card__corner couple-card__corner--right">
        <KbachCorner position="top-right" size={42} />
      </div>

      <div>
        <span className="kh-serif couple-card__role" style={{ letterSpacing: '0.02em', textTransform: 'none' }}>
          {person.roleKm}
        </span>

        <h3 className="kh-display couple-card__name-km">{person.nameKm}</h3>

        <KhmerDivider maxWidth={180} />

        {hasParents && (
          <>
            {person.birthOrderKm && (
              <p
                className="kh-serif"
                style={{
                  fontSize: '0.88rem',
                  color: 'var(--ink-muted)',
                  marginBottom: '0.45rem',
                }}
              >
                {person.birthOrderKm}
              </p>
            )}

            <div
              style={{
                padding: '0.75rem 0.85rem',
                borderRadius: '14px',
                background: 'rgba(168, 197, 53, 0.1)',
                border: '1px solid rgba(212, 175, 55, 0.25)',
                marginBottom: '0.9rem',
              }}
            >
              {hasFather && (
                <p className="kh-serif" style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--navy-deep)' }}>
                  {person.fatherTitleKm} {person.fatherNameKm}
                </p>
              )}

              {hasFather && hasMother && (
                <div
                  style={{
                    width: '36px',
                    height: '1px',
                    background: 'rgba(212, 175, 55, 0.5)',
                    margin: '0.45rem auto',
                  }}
                />
              )}

              {hasMother && (
                <p className="kh-serif" style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--navy-deep)' }}>
                  {person.motherTitleKm} {person.motherNameKm}
                </p>
              )}
            </div>
          </>
        )}
      </div>

      <div>
        {person.bioKm && <p className="kh-body couple-card__bio-km">{person.bioKm}</p>}
      </div>
    </div>
  );
}

export function CoupleSection() {
  const { couple, images } = weddingConfig;

  return (
    <section
      id="couple"
      className="section-shell silk-texture"
      style={{ backgroundColor: 'var(--cream-silk)' }}
    >
      <div className="section-inner">
        <SectionReveal>
          <div className="section-heading">
            <span className="eyebrow kh-serif" style={{ letterSpacing: '0.04em', textTransform: 'none' }}>
              សិរីមង្គលគូស្វាមីភរិយា
            </span>
            <h2>គូស្វាមីភរិយា និងគ្រួសារទាំងសងខាង</h2>
            <p className="kh-serif" style={{ fontSize: '0.96rem', color: 'var(--ink-muted)' }}>
              ភ្ជាប់និស្ស័យស្នេហាដ៏បរិសុទ្ធក្រោមពរជ័យពីមាតាបិតា និងញាតិមិត្ត
            </p>
            <KhmerDivider maxWidth={280} />
          </div>
        </SectionReveal>

        {/* Featured Royal Couple Portrait Medallion */}
        <SectionReveal delay={0.1}>
          <div
            style={{
              maxWidth: '340px',
              margin: '0 auto 2.5rem',
              padding: '8px',
              borderRadius: '180px 180px 26px 26px',
              background: 'linear-gradient(155deg, #F5E6B8 0%, #D4AF37 50%, #9C761F 100%)',
              boxShadow: '0 22px 54px rgba(45, 57, 14, 0.18)',
            }}
          >
            <div
              style={{
                aspectRatio: '3 / 4',
                borderRadius: '172px 172px 20px 20px',
                overflow: 'hidden',
                border: '3px solid var(--ivory-pure)',
              }}
            >
              <LuxuryImage
                src={images.couplePortrait}
                alt={`${couple.groom.nameKm} និង ${couple.bride.nameKm}`}
                style={{ width: '100%', height: '100%' }}
                imgStyle={{ objectPosition: 'center top' }}
              />
            </div>
          </div>
        </SectionReveal>

        {/* Groom & Bride Cards Side-by-Side on One Row */}
        <div className="couple-grid">
          <SectionReveal delay={0.12} style={{ height: '100%' }}>
            <CoupleCard person={couple.groom} />
          </SectionReveal>

          <SectionReveal delay={0.2} style={{ height: '100%' }}>
            <CoupleCard person={couple.bride} />
          </SectionReveal>
        </div>

        <SectionReveal delay={0.25}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.85rem',
              marginTop: '2.25rem',
              color: 'var(--gold-deep)',
            }}
          >
            <Heart size={18} fill="#D4AF37" color="#D4AF37" />
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
