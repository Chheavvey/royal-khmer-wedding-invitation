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
              កាលវិភាគនៃពិធីប្រពៃណីពេលព្រឹក និងពិធីពិសាភោជនាហារពេលល្ងាច
            </p>
            <KhmerDivider maxWidth={300} />
          </div>
        </SectionReveal>

        {/* Vertical Royal Gold Timeline */}
        <div style={{ position: 'relative', paddingLeft: 'clamp(1.8rem, 4vw, 2.75rem)' }}>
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

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {schedule.map((item, idx) => {
              const IconComponent = iconMap[item.icon] || Sparkles;
              return (
                <SectionReveal key={item.id} delay={idx * 0.06}>
                  <article
                    style={{
                      position: 'relative',
                      padding: 'clamp(1.25rem, 3vw, 1.85rem)',
                      borderRadius: '20px',
                      background: 'rgba(54, 70, 17, 0.78)',
                      border: '1px solid rgba(168, 197, 53, 0.45)',
                      boxShadow: '0 14px 36px rgba(30, 38, 9, 0.25)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    {/* Timeline Node Medallion */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: 'calc(-1 * clamp(1.8rem, 4vw, 2.75rem) + 1px)',
                        top: '1.55rem',
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #D0E47A 0%, #A8C535 100%)',
                        color: '#1E2609',
                        display: 'grid',
                        placeItems: 'center',
                        boxShadow: '0 0 18px rgba(212, 175, 55, 0.55)',
                      }}
                    >
                      <IconComponent size={14} strokeWidth={2.3} />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        marginBottom: '0.65rem',
                      }}
                    >
                      <span
                        className="kh-serif"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          padding: '0.3rem 0.9rem',
                          borderRadius: '999px',
                          background: 'rgba(212, 175, 55, 0.14)',
                          border: '1px solid rgba(212, 175, 55, 0.45)',
                          color: 'var(--gold-light)',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                        }}
                      >
                        <Clock size={14} color="#D4AF37" />
                        <span>{item.timeKm}</span>
                      </span>
                    </div>

                    <h3
                      className="kh-serif"
                      style={{
                        fontSize: 'clamp(1.08rem, 2.4vw, 1.32rem)',
                        color: 'var(--gold-light)',
                        fontWeight: 600,
                        marginBottom: '0.35rem',
                      }}
                    >
                      {item.titleKm}
                    </h3>

                    <p
                      className="kh-body"
                      style={{
                        fontSize: '0.94rem',
                        color: 'rgba(250, 246, 238, 0.9)',
                      }}
                    >
                      {item.descriptionKm}
                    </p>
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
