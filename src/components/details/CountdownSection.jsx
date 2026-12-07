import { useMemo } from 'react';
import { weddingConfig } from '../../config/weddingConfig';
import { useCountdown } from '../../hooks/useCountdown';
import { JasmineGarland, KbachCorner } from '../common/KhmerOrnaments';
import { SectionReveal } from '../common/SectionReveal';
import './CountdownSection.css';

const KHMER_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
const KHMER_MONTHS = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ',
];
const KHMER_WEEKDAYS = ['អា', 'ច', 'អ', 'ព', 'ព្រ', 'សុ', 'ស'];

function toKhmerDigits(value) {
  return String(value).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

function buildMonthCalendar(isoString) {
  const [year, month, day] = isoString.slice(0, 10).split('-').map(Number);
  const firstWeekday = new Date(year, month - 1, 1).getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(d);
  }

  return {
    monthTitle: `ខែ ${KHMER_MONTHS[month - 1]} ${toKhmerDigits(year)}`,
    highlightDay: day,
    cells,
  };
}

export function CountdownSection() {
  const { dateTime, images } = weddingConfig;
  const { days, hours, minutes, seconds, isCompleted } = useCountdown(dateTime.iso);

  const calendar = useMemo(() => buildMonthCalendar(dateTime.iso), [dateTime.iso]);

  const units = [
    { value: days, labelKm: 'ថ្ងៃ' },
    { value: hours, labelKm: 'ម៉ោង' },
    { value: minutes, labelKm: 'នាទី' },
    { value: seconds, labelKm: 'វិនាទី' },
  ];

  return (
    <section id="countdown" className="countdown-section">
      {/* Cohesive Royal Khmer Pavilion Background matching Welcome & Couple Sections */}
      <div className="countdown-bg-layer" aria-hidden="true">
        <img src={images.coverBackground} alt="" className="countdown-bg-img" />
        <div className="countdown-bg-scrim" />
      </div>

      <JasmineGarland
        side="left"
        className="countdown-garland countdown-garland--left animate-float-gentle"
      />
      <JasmineGarland
        side="right"
        className="countdown-garland countdown-garland--right animate-float-gentle"
      />

      <div className="countdown-inner">
        <SectionReveal>
          <div className="countdown-heading">
            <h2 className="countdown-heading__title">ថ្ងៃរៀបមង្គលការ</h2>
            <p className="countdown-heading__date">{dateTime.displayDateKm}</p>
          </div>
        </SectionReveal>

        {isCompleted ? (
          <SectionReveal>
            <div
              className="wedding-calendar-card"
              style={{ marginBottom: '1.5rem' }}
            >
              <p className="kh-display" style={{ fontSize: '1.35rem', color: 'var(--gold-light)' }}>
                ថ្ងៃមង្គលការបានមកដល់ហើយ!
              </p>
              <p
                className="kh-serif"
                style={{ fontSize: '1rem', color: 'rgba(247, 250, 238, 0.9)', marginTop: '0.35rem' }}
              >
                សូមស្វាគមន៍ភ្ញៀវកិត្តិយសទាំងអស់មកកាន់ថ្ងៃមង្គលរបស់យើងខ្ញុំ
              </p>
            </div>
          </SectionReveal>
        ) : (
          <div className="countdown-grid">
            {units.map((unit, idx) => (
              <SectionReveal key={unit.labelKm} delay={idx * 0.06} style={{ height: '100%' }}>
                <div className="countdown-card">
                  <div className="countdown-card__value">
                    {toKhmerDigits(String(unit.value).padStart(2, '0'))}
                  </div>
                  <div className="countdown-card__label-km">{unit.labelKm}</div>
                </div>
              </SectionReveal>
            ))}
          </div>
        )}

        {/* Monthly Khmer Calendar Highlighting the Wedding Date */}
        <SectionReveal delay={0.14}>
          <div className="wedding-calendar-card" aria-label={calendar.monthTitle}>
            <div className="wedding-calendar-corner wedding-calendar-corner--tl">
              <KbachCorner position="top-left" size={48} />
            </div>
            <div className="wedding-calendar-corner wedding-calendar-corner--tr">
              <KbachCorner position="top-right" size={48} />
            </div>
            <div className="wedding-calendar-corner wedding-calendar-corner--bl">
              <KbachCorner position="bottom-left" size={48} />
            </div>
            <div className="wedding-calendar-corner wedding-calendar-corner--br">
              <KbachCorner position="bottom-right" size={48} />
            </div>

            <h3 className="wedding-calendar-card__month">{calendar.monthTitle}</h3>

            <div className="wedding-calendar-grid">
              {KHMER_WEEKDAYS.map((weekday, idx) => (
                <div key={`${weekday}-${idx}`} className="wedding-calendar-weekday">
                  {weekday}
                </div>
              ))}

              {calendar.cells.map((dayNum, idx) =>
                dayNum === null ? (
                  <div key={`empty-${idx}`} aria-hidden="true" />
                ) : (
                  <div
                    key={dayNum}
                    className={
                      dayNum === calendar.highlightDay
                        ? 'wedding-calendar-day wedding-calendar-day--active'
                        : 'wedding-calendar-day'
                    }
                    aria-current={dayNum === calendar.highlightDay ? 'date' : undefined}
                  >
                    {toKhmerDigits(dayNum)}
                  </div>
                )
              )}
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
