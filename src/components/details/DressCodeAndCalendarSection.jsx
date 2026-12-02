import { CalendarPlus, Download, Shirt } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { buildGoogleCalendarUrl, downloadWeddingIcs } from '../../utils/calendarUtils';
import { KbachCorner, KhmerDivider } from '../common/KhmerOrnaments';
import { SectionReveal } from '../common/SectionReveal';

export function DressCodeAndCalendarSection() {
  const { dressCode, dateTime } = weddingConfig;
  const googleCalendarUrl = buildGoogleCalendarUrl(weddingConfig);

  return (
    <section
      id="dress-code"
      className="section-shell silk-texture"
      style={{ backgroundColor: 'var(--cream-silk)' }}
    >
      <div className="section-inner" style={{ maxWidth: '1040px' }}>
        {/* Dress Code Palette */}
        <SectionReveal>
          <div className="section-heading">
            <span className="eyebrow">
              <Shirt size={14} /> Dress Code
            </span>
            <h2>{dressCode.titleKm}</h2>
            <p className="en-subtitle">{dressCode.titleEn}</p>
            <KhmerDivider maxWidth={280} />
            <p className="kh-body" style={{ color: 'var(--ink-body)', maxWidth: '620px', margin: '0 auto' }}>
              {dressCode.subtitleKm}
            </p>
            <p
              className="en-serif"
              style={{ color: 'var(--ink-muted)', fontSize: '1.08rem', fontStyle: 'italic' }}
            >
              {dressCode.subtitleEn}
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
            <SectionReveal key={swatch.nameEn} delay={idx * 0.07}>
              <div
                style={{
                  width: '150px',
                  padding: '1.15rem 0.85rem',
                  borderRadius: '20px',
                  background: '#FFFDF9',
                  border: '1px solid rgba(212, 175, 55, 0.38)',
                  boxShadow: '0 10px 28px rgba(11, 21, 40, 0.06)',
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
                    boxShadow: '0 8px 20px rgba(11, 21, 40, 0.14)',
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
                <p className="kh-serif" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--navy-deep)' }}>
                  {swatch.nameKm}
                </p>
                <p className="en-serif" style={{ fontSize: '1.02rem', color: 'var(--gold-deep)', fontWeight: 600 }}>
                  {swatch.nameEn}
                </p>
              </div>
            </SectionReveal>
          ))}
        </div>

        {/* Save To Calendar Card */}
        <SectionReveal delay={0.12}>
          <div
            id="calendar"
            style={{
              position: 'relative',
              padding: 'clamp(2rem, 4.5vw, 3rem) clamp(1.25rem, 4vw, 2.75rem)',
              borderRadius: '24px',
              background: 'linear-gradient(155deg, #12213C 0%, #091224 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.55)',
              boxShadow: 'var(--shadow-royal)',
              color: 'var(--ivory)',
              textAlign: 'center',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', top: 8, left: 8 }}>
              <KbachCorner position="top-left" size={48} />
            </div>
            <div style={{ position: 'absolute', top: 8, right: 8 }}>
              <KbachCorner position="top-right" size={48} />
            </div>

            <span
              className="en-display"
              style={{ fontSize: '0.74rem', color: 'var(--gold-champagne)', letterSpacing: '0.24em' }}
            >
              Save The Date
            </span>
            <h3
              className="kh-display"
              style={{
                fontSize: 'clamp(1.2rem, 3vw, 1.75rem)',
                color: 'var(--gold-light)',
                marginTop: '0.3rem',
              }}
            >
              កត់ត្រាទុកក្នុងប្រតិទិនរបស់អ្នក
            </h3>
            <p
              className="en-serif"
              style={{
                fontSize: '1.15rem',
                color: 'rgba(245, 230, 184, 0.85)',
                marginTop: '0.25rem',
                marginBottom: '1.5rem',
              }}
            >
              {dateTime.displayDateEn} • {dateTime.displayTimeEn}
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.9rem',
              }}
            >
              <a
                href={googleCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-royal-gold"
              >
                <CalendarPlus size={18} />
                <span className="kh-body" style={{ fontWeight: 700 }}>
                  បន្ថែមទៅ Google Calendar
                </span>
              </a>

              <button
                type="button"
                onClick={() => downloadWeddingIcs(weddingConfig)}
                className="btn-royal-outline"
                style={{ color: '#F5E6B8' }}
              >
                <Download size={17} />
                <span>Download .ICS Event</span>
              </button>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
