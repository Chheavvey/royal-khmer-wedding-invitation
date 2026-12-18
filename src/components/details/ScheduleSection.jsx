import { Camera, Clock, Crown, Flower2, HeartHandshake, Sparkles, Utensils } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { KhmerDivider } from '../common/KhmerOrnaments';
import { SectionReveal } from '../common/SectionReveal';

const iconMap = {
  crown: Crown,
  lotus: Flower2,
  sparkles: Sparkles,
  heart: HeartHandshake,
  camera: Camera,
  utensils: Utensils,
};

export function ScheduleSection() {
  const { schedule } = weddingConfig;

  return (
    <section id="schedule" className="section-shell navy-royal-surface">
      <div className="section-inner" style={{ maxWidth: '900px' }}>
        <SectionReveal>
          <div className="section-heading">
            <span className="kh-serif" style={{ letterSpacing: '0.04em', color: 'rgba(245, 230, 184, 0.85)' }}>
              លំដាប់កម្មវិធីប្រពៃណី
            </span>
            <h2>កម្មវិធីសិរីមង្គលអាពាហ៍ពិពាហ៍</h2>
            <p className="kh-serif" style={{ fontSize: '0.96rem', color: 'rgba(245, 230, 184, 0.85)' }}>
              កាលវិភាគនៃពិធីប្រពៃណីទាំង ២ ថ្ងៃ និងពិធីពិសាភោជនាហារ
            </p>
            <KhmerDivider maxWidth={300} />
          </div>
        </SectionReveal>

        {/* Vertical Royal Gold Timeline */}
        <div style={{ position: 'relative', paddingLeft: 'clamp(1.6rem, 3.5vw, 2.2rem)' }}>
          {/* Vertical Spine */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '12px',
              bottom: '12px',
              left: '14px',
              width: '2px',
              background:
                'linear-gradient(180deg, transparent 0%, #D4AF37 10%, #F5E6B8 50%, #D4AF37 90%, transparent 100%)',
            }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {schedule.map((item, idx) => {
              const IconComponent = iconMap[item.icon] || Sparkles;
              const showDayHeader =
                item.dayKm && (idx === 0 || schedule[idx - 1].dayKm !== item.dayKm);
              return (
                <SectionReveal key={item.id} delay={idx * 0.03}>
                  {showDayHeader && (
                    <div
                      className="kh-moulpali"
                      style={{
                        marginBottom: '0.55rem',
                        marginTop: idx > 0 ? '0.9rem' : 0,
                        padding: '0.5rem 0.95rem',
                        borderRadius: '12px',
                        background: 'rgba(212, 175, 55, 0.16)',
                        border: '1px solid rgba(212, 175, 55, 0.5)',
                        color: 'var(--gold-light)',
                        fontSize: 'clamp(0.88rem, 2vw, 1.02rem)',
                        boxShadow: '0 6px 18px rgba(20, 26, 6, 0.22)',
                      }}
                    >
                      {item.dayKm}
                    </div>
                  )}
                  <article
                    style={{
                      position: 'relative',
                      padding: '0.68rem 0.95rem',
                      borderRadius: '14px',
                      background: 'rgba(54, 70, 17, 0.78)',
                      border: '1px solid rgba(168, 197, 53, 0.42)',
                      boxShadow: '0 8px 20px rgba(30, 38, 9, 0.2)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    {/* Timeline Node Medallion */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: 'calc(-1 * clamp(1.6rem, 3.5vw, 2.2rem) + 4px)',
                        top: '0.78rem',
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #D0E47A 0%, #A8C535 100%)',
                        color: '#1E2609',
                        display: 'grid',
                        placeItems: 'center',
                        boxShadow: '0 0 12px rgba(212, 175, 55, 0.5)',
                      }}
                    >
                      <IconComponent size={12} strokeWidth={2.3} />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '0.45rem 0.75rem',
                      }}
                    >
                      <span
                        className="kh-serif"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.18rem 0.65rem',
                          borderRadius: '999px',
                          background: 'rgba(212, 175, 55, 0.14)',
                          border: '1px solid rgba(212, 175, 55, 0.45)',
                          color: 'var(--gold-light)',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <Clock size={12} color="#D4AF37" />
                        <span>{item.timeKm}</span>
                      </span>

                      <h3
                        className="kh-body"
                        style={{
                          fontSize: 'clamp(0.92rem, 2vw, 1.02rem)',
                          color: 'var(--gold-light)',
                          fontWeight: 600,
                          margin: 0,
                        }}
                      >
                        {item.titleKm}
                      </h3>
                    </div>

                    {item.descriptionKm && (
                      <p
                        className="kh-body"
                        style={{
                          fontSize: '0.86rem',
                          color: 'rgba(250, 246, 238, 0.88)',
                          marginTop: '0.35rem',
                        }}
                      >
                        {item.descriptionKm}
                      </p>
                    )}
                  </article>
                </SectionReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
