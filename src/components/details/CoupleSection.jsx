import { Heart } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { KbachCorner, KhmerDivider, KhmerLotusCrest } from '../common/KhmerOrnaments';
import { LuxuryImage } from '../common/LuxuryImage';
import { SectionReveal } from '../common/SectionReveal';

function CoupleCard({ person, align = 'left' }) {
  return (
    <div
      style={{
        position: 'relative',
        padding: 'clamp(1.75rem, 3.8vw, 2.5rem) clamp(1.25rem, 3vw, 2rem)',
        borderRadius: '24px',
        background: 'linear-gradient(180deg, #FFFDF9 0%, #F5EDE0 100%)',
        border: '1.5px solid rgba(212, 175, 55, 0.5)',
        boxShadow: '0 18px 46px rgba(11, 21, 40, 0.08)',
        textAlign: 'center',
      }}
    >
      <div style={{ position: 'absolute', top: 8, left: 8 }}>
        <KbachCorner position="top-left" size={42} />
      </div>
      <div style={{ position: 'absolute', top: 8, right: 8 }}>
        <KbachCorner position="top-right" size={42} />
      </div>

      <span
        className="en-display"
        style={{
          display: 'inline-block',
          fontSize: '0.72rem',
          fontWeight: 700,
          color: 'var(--gold-deep)',
          padding: '0.28rem 0.95rem',
          borderRadius: '999px',
          border: '1px solid rgba(212, 175, 55, 0.45)',
          background: 'rgba(212, 175, 55, 0.08)',
          marginBottom: '0.85rem',
        }}
      >
        {person.roleEn} • {person.roleKm}
      </span>

      <h3
        className="kh-display"
        style={{
          fontSize: 'clamp(1.25rem, 2.8vw, 1.65rem)',
          color: 'var(--navy-deep)',
        }}
      >
        {person.nameKm}
      </h3>
      <p
        className="en-serif"
        style={{
          fontSize: 'clamp(1.35rem, 2.6vw, 1.72rem)',
          fontWeight: 600,
          color: 'var(--gold-deep)',
          marginTop: '0.15rem',
        }}
      >
        {person.nameEn}
      </p>

      <KhmerDivider maxWidth={200} />

      {/* Parents Information */}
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

      <div
        style={{
          padding: '0.85rem 1rem',
          borderRadius: '14px',
          background: 'rgba(11, 21, 40, 0.035)',
          border: '1px solid rgba(212, 175, 55, 0.25)',
          marginBottom: '1rem',
        }}
      >
        <p className="kh-serif" style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--navy-deep)' }}>
          {person.fatherTitleKm} {person.fatherNameKm}
        </p>
        <p className="en-serif" style={{ fontSize: '0.98rem', color: 'var(--ink-muted)' }}>
          {person.fatherNameEn}
        </p>
        <div
          style={{
            width: '36px',
            height: '1px',
            background: 'rgba(212, 175, 55, 0.5)',
            margin: '0.45rem auto',
          }}
        />
        <p className="kh-serif" style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--navy-deep)' }}>
          {person.motherTitleKm} {person.motherNameKm}
        </p>
        <p className="en-serif" style={{ fontSize: '0.98rem', color: 'var(--ink-muted)' }}>
          {person.motherNameEn}
        </p>
      </div>

      <p className="kh-body" style={{ fontSize: '0.9rem', color: 'var(--ink-body)' }}>
        {person.bioKm}
      </p>
      <p
        className="en-serif"
        style={{
          fontSize: '1.02rem',
          fontStyle: 'italic',
          color: 'var(--ink-muted)',
          marginTop: '0.25rem',
          textAlign: align === 'center' ? 'center' : 'center',
        }}
      >
        {person.bioEn}
      </p>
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
            <span className="eyebrow">Two Families Become One</span>
            <h2>គូស្វាមីភរិយា និងគ្រួសារទាំងសងខាង</h2>
            <p className="en-subtitle">Honoring our beloved parents and royal heritage</p>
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
              boxShadow: '0 22px 54px rgba(11, 21, 40, 0.18)',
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
                alt={`${couple.groom.nameEn} and ${couple.bride.nameEn}`}
                style={{ width: '100%', height: '100%' }}
                imgStyle={{ objectPosition: 'center top' }}
              />
            </div>
          </div>
        </SectionReveal>

        {/* Groom & Bride Cards with Central Crest */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 'clamp(1.25rem, 3vw, 2rem)',
            alignItems: 'stretch',
          }}
        >
          <SectionReveal delay={0.12}>
            <CoupleCard person={couple.groom} />
          </SectionReveal>

          <SectionReveal delay={0.2}>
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
            <KhmerLotusCrest size={34} />
            <Heart size={18} fill="#D4AF37" color="#D4AF37" />
            <KhmerLotusCrest size={34} />
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
