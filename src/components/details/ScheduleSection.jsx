import { Camera, Crown, Flower2, HeartHandshake, Sparkles, Utensils } from 'lucide-react';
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

  const groupedSchedule = [];
  for (const item of schedule) {
    const dayKey = item.dayKm || '';
    const lastGroup = groupedSchedule[groupedSchedule.length - 1];
    if (lastGroup && lastGroup.dayKm === dayKey) {
      lastGroup.items.push(item);
    } else {
      groupedSchedule.push({ dayKm: dayKey, items: [item] });
    }
  }

  return (
    <section id="schedule" className="section-shell navy-royal-surface">
      <div className="section-inner" style={{ maxWidth: '820px' }}>
        <SectionReveal>
          <div className="section-heading">
            {/* <span className="kh-serif" style={{ letterSpacing: '0.04em', color: 'rgba(245, 230, 184, 0.85)' }}>
              លំដាប់កម្មវិធីប្រពៃណី
            </span> */}
            <h2
              className="kh-display"
              style={{color: 'var(--gold-light)', fontSize: 'clamp(1.38rem, 3.6vw, 1.95rem)', lineHeight: 1.8}} 
            >
              កម្មវិធីសិរីមង្គលអាពាហ៍ពិពាហ៍
            </h2>
            {/* <p className="kh-serif" style={{ fontSize: '0.96rem', color: 'rgba(245, 230, 184, 0.85)' }}>
              កាលវិភាគនៃពិធីប្រពៃណីទាំង ២ ថ្ងៃ និងពិធីពិសាភោជនាហារ
            </p> */}
            <KhmerDivider maxWidth={300} />
          </div>
        </SectionReveal>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {groupedSchedule.map((group, groupIdx) => (
            <div key={group.dayKm || groupIdx}>
              {group.dayKm && (
                <SectionReveal delay={groupIdx * 0.05}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      marginBottom: '1.1rem',
                    }}
                  >
                    <div
                      className="kh-moulpali"
                      style={{
                        padding: '0.45rem 1.45rem',
                        borderRadius: '999px',
                        background: 'rgba(54, 70, 17, 0.85)',
                        border: '1px solid rgba(212, 175, 55, 0.55)',
                        color: 'var(--gold-light)',
                        fontSize: 'clamp(0.86rem, 2.2vw, 1.05rem)',
                        textAlign: 'center',
                        boxShadow: '0 8px 22px rgba(20, 26, 6, 0.25)',
                      }}
                    >
                      {group.dayKm}
                    </div>
                  </div>
                </SectionReveal>
              )}

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {group.items.map((item, idx) => {
                  const IconComponent = iconMap[item.icon] || Sparkles;
                  const isFirst = idx === 0;
                  const isLast = idx === group.items.length - 1;

                  return (
                    <SectionReveal key={item.id} delay={idx * 0.03}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'clamp(112px, 28vw, 156px) 44px 1fr',
                          alignItems: 'stretch',
                        }}
                      >
                        {/* Left: Time Pill */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            paddingBlock: '0.32rem',
                          }}
                        >
                          <span
                            className="kh-serif"
                            style={{
                              width: '100%',
                              textAlign: 'center',
                              padding: '0.42rem 0.55rem',
                              borderRadius: '999px',
                              background: 'rgba(54, 70, 17, 0.72)',
                              border: '1px solid rgba(212, 175, 55, 0.45)',
                              color: 'var(--gold-light)',
                              fontSize: 'clamp(0.74rem, 1.9vw, 0.86rem)',
                              fontWeight: 600,
                              whiteSpace: 'nowrap',
                              boxShadow: '0 4px 14px rgba(20, 26, 6, 0.18)',
                            }}
                          >
                            {item.timeKm}
                          </span>
                        </div>

                        {/* Center: Connected Circular Icon Node */}
                        <div
                          aria-hidden="true"
                          style={{
                            position: 'relative',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {!isFirst && (
                            <span
                              style={{
                                position: 'absolute',
                                top: 0,
                                bottom: '50%',
                                left: '50%',
                                width: '1.5px',
                                transform: 'translateX(-50%)',
                                background: 'rgba(212, 175, 55, 0.55)',
                              }}
                            />
                          )}
                          {!isLast && (
                            <span
                              style={{
                                position: 'absolute',
                                top: '50%',
                                bottom: 0,
                                left: '50%',
                                width: '1.5px',
                                transform: 'translateX(-50%)',
                                background: 'rgba(212, 175, 55, 0.55)',
                              }}
                            />
                          )}
                          <div
                            style={{
                              position: 'relative',
                              zIndex: 1,
                              width: '34px',
                              height: '34px',
                              borderRadius: '50%',
                              background: 'rgba(38, 50, 12, 0.96)',
                              border: '1.5px solid rgba(212, 175, 55, 0.68)',
                              color: '#D4AF37',
                              display: 'grid',
                              placeItems: 'center',
                              boxShadow: '0 0 12px rgba(212, 175, 55, 0.25)',
                            }}
                          >
                            <IconComponent size={15} strokeWidth={2} />
                          </div>
                        </div>

                        {/* Right: Ceremony Title Pill */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            paddingBlock: '0.32rem',
                          }}
                        >
                          <div
                            style={{
                              width: '100%',
                              padding: '0.48rem 1.05rem',
                              borderRadius: '24px',
                              background: 'rgba(54, 70, 17, 0.72)',
                              border: '1px solid rgba(168, 197, 53, 0.45)',
                              boxShadow: '0 4px 14px rgba(20, 26, 6, 0.18)',
                              backdropFilter: 'blur(8px)',
                            }}
                          >
                            <h3
                              className="kh-body"
                              style={{
                                fontSize: 'clamp(0.84rem, 2.1vw, 0.98rem)',
                                color: 'var(--gold-light)',
                                fontWeight: 600,
                                margin: 0,
                              }}
                            >
                              {item.titleKm}
                            </h3>
                            {item.descriptionKm && (
                              <p
                                className="kh-body"
                                style={{
                                  fontSize: '0.82rem',
                                  color: 'rgba(250, 246, 238, 0.85)',
                                  marginTop: '0.2rem',
                                  marginBottom: 0,
                                }}
                              >
                                {item.descriptionKm}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </SectionReveal>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
