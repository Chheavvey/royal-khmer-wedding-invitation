import { weddingConfig } from '../../config/weddingConfig';
import { useCountdown } from '../../hooks/useCountdown';
import { KhmerDivider } from '../common/KhmerOrnaments';
import { SectionReveal } from '../common/SectionReveal';

export function CountdownSection() {
  const { dateTime } = weddingConfig;
  const { days, hours, minutes, seconds, isCompleted } = useCountdown(dateTime.iso);

  const units = [
    { value: days, labelKm: 'ថ្ងៃ', labelEn: 'Days' },
    { value: hours, labelKm: 'ម៉ោង', labelEn: 'Hours' },
    { value: minutes, labelKm: 'នាទី', labelEn: 'Minutes' },
    { value: seconds, labelKm: 'វិនាទី', labelEn: 'Seconds' },
  ];

  return (
    <section
      id="countdown"
      className="section-shell silk-texture"
      style={{
        backgroundColor: 'var(--ivory)',
        borderTop: '1px solid rgba(212, 175, 55, 0.28)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.28)',
      }}
    >
      <div className="section-inner" style={{ maxWidth: '920px' }}>
        <SectionReveal>
          <div className="section-heading">
            <span className="eyebrow">Counting Down to Forever</span>
            <h2>រាប់ថយក្រោយឆ្ពោះទៅកាន់ថ្ងៃមង្គល</h2>
            <p className="en-subtitle">Every heartbeat brings us closer to our sacred day</p>
            <KhmerDivider maxWidth={260} />
          </div>
        </SectionReveal>

        {isCompleted ? (
          <SectionReveal>
            <div
              style={{
                textAlign: 'center',
                padding: '2rem',
                borderRadius: '20px',
                background: 'var(--navy-deep)',
                color: 'var(--gold-light)',
                border: '1.5px solid var(--gold-royal)',
                boxShadow: 'var(--shadow-royal)',
              }}
            >
              <p className="kh-display" style={{ fontSize: '1.4rem' }}>
                ថ្ងៃមង្គលការបានមកដល់ហើយ!
              </p>
              <p className="en-serif" style={{ fontSize: '1.25rem', marginTop: '0.35rem' }}>
                Today We Celebrate Forever Together
              </p>
            </div>
          </SectionReveal>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
              gap: 'clamp(0.75rem, 2.5vw, 1.35rem)',
            }}
          >
            {units.map((unit, idx) => (
              <SectionReveal key={unit.labelEn} delay={idx * 0.08}>
                <div
                  style={{
                    position: 'relative',
                    padding: 'clamp(1.35rem, 3vw, 2rem) 1rem',
                    borderRadius: '20px',
                    background: 'linear-gradient(160deg, #122240 0%, #091224 100%)',
                    border: '1.5px solid rgba(212, 175, 55, 0.52)',
                    boxShadow: '0 18px 40px rgba(11, 21, 40, 0.16), inset 0 1px 0 rgba(245, 230, 184, 0.25)',
                    textAlign: 'center',
                    overflow: 'hidden',
                  }}
                >
                  {/* Top gold gleam */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: '20%',
                      right: '20%',
                      height: '2px',
                      background: 'linear-gradient(90deg, transparent, #F5E6B8, transparent)',
                    }}
                  />
                  <div
                    className="en-serif gold-gradient-text"
                    style={{
                      fontSize: 'clamp(2.35rem, 5.5vw, 3.35rem)',
                      fontWeight: 700,
                      lineHeight: 1.05,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div
                    className="kh-serif"
                    style={{
                      marginTop: '0.55rem',
                      fontSize: '0.96rem',
                      color: 'var(--gold-light)',
                      fontWeight: 600,
                    }}
                  >
                    {unit.labelKm}
                  </div>
                  <div
                    className="en-display"
                    style={{
                      fontSize: '0.68rem',
                      color: 'rgba(230, 201, 122, 0.72)',
                      marginTop: '0.15rem',
                    }}
                  >
                    {unit.labelEn}
                  </div>
                </div>
              </SectionReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
