import { weddingConfig } from '../../config/weddingConfig';
import { useCountdown } from '../../hooks/useCountdown';
import { KhmerDivider } from '../common/KhmerOrnaments';
import { SectionReveal } from '../common/SectionReveal';
import './CountdownSection.css';

export function CountdownSection() {
  const { dateTime } = weddingConfig;
  const { days, hours, minutes, seconds, isCompleted } = useCountdown(dateTime.iso);

  const units = [
    { value: days, labelKm: 'ថ្ងៃ' },
    { value: hours, labelKm: 'ម៉ោង' },
    { value: minutes, labelKm: 'នាទី' },
    { value: seconds, labelKm: 'វិនាទី' },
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
            <span className="eyebrow kh-serif" style={{ letterSpacing: '0.04em', textTransform: 'none' }}>
              ពេលវេលាដ៏វិសេសវិសាល
            </span>
            <h2>រាប់ថយក្រោយឆ្ពោះទៅកាន់ថ្ងៃមង្គល</h2>
            <p className="kh-serif" style={{ fontSize: '0.96rem', color: 'var(--ink-muted)' }}>
              គ្រប់វិនាទីកាន់តែខិតជិតថ្ងៃសិរីមង្គលរបស់យើងខ្ញុំទាំងពីរ
            </p>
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
              <p className="kh-serif" style={{ fontSize: '1.05rem', marginTop: '0.45rem' }}>
                សូមស្វាគមន៍ភ្ញៀវកិត្តិយសទាំងអស់មកកាន់ថ្ងៃមង្គលរបស់យើងខ្ញុំ
              </p>
            </div>
          </SectionReveal>
        ) : (
          <div className="countdown-grid">
            {units.map((unit, idx) => (
              <SectionReveal key={unit.labelKm} delay={idx * 0.08} style={{ height: '100%' }}>
                <div className="countdown-card">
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
                  <div className="gold-gradient-text countdown-card__value">
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div className="kh-serif countdown-card__label-km">{unit.labelKm}</div>
                </div>
              </SectionReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
