import { weddingConfig } from '../../config/weddingConfig';
import { useGuest } from '../../context/GuestContext';
import { FloatingPetals } from '../common/FloatingPetals';
import { JasmineGarland, KbachCorner } from '../common/KhmerOrnaments';
import { SectionReveal } from '../common/SectionReveal';
import './CoupleSection.css';

function toTitleCase(name = '') {
  return name
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatEnglishParent(name = '', defaultTitle = 'Mr.') {
  const trimmed = String(name).trim();
  if (!trimmed) return `${defaultTitle} ......`;
  const hasPrefix = /^(mr\.|mrs\.|ms\.|dr\.|h\.e\.|oknha|lok\s+chumteav)/i.test(trimmed);
  if (hasPrefix) return trimmed;
  return `${defaultTitle} ${toTitleCase(trimmed)}`;
}

export function CoupleSection() {
  const { couple, dateTime, venue, images } = weddingConfig;
  const { guest } = useGuest();

  const groomFather = formatEnglishParent(couple.groom.fatherNameEn, 'Mr.');
  const groomMother = formatEnglishParent(couple.groom.motherNameEn, 'Mrs.');
  const brideFather = formatEnglishParent(couple.bride.fatherNameEn, 'Mr.');
  const brideMother = formatEnglishParent(couple.bride.motherNameEn, 'Mrs.');

  const startTimeShort = (dateTime.displayTimeEn || '7:00 AM')
    .split('–')[0]
    .replace(/^0/, '')
    .trim();

  return (
    <section id="couple" className="couple-section">
      {/* Same Luminous Royal Khmer Pavilion Background as Section 1 */}
      <div className="couple-bg-layer" aria-hidden="true">
        <img src={images.coverBackground} alt="" className="couple-bg-img" />
        <div className="couple-bg-scrim" />
      </div>

      <FloatingPetals count={10} includeMotes />

      <JasmineGarland
        side="left"
        className="couple-garland couple-garland--left animate-float-gentle"
      />
      <JasmineGarland
        side="right"
        className="couple-garland couple-garland--right animate-float-gentle"
      />

      <div className="section-inner" style={{ maxWidth: '860px' }}>
        <SectionReveal>
          <div className="wedding-card-en">
            <div className="wedding-card-en__corner wedding-card-en__corner--tl">
              <KbachCorner position="top-left" size={60} />
            </div>
            <div className="wedding-card-en__corner wedding-card-en__corner--tr">
              <KbachCorner position="top-right" size={60} />
            </div>
            <div className="wedding-card-en__corner wedding-card-en__corner--bl">
              <KbachCorner position="bottom-left" size={60} />
            </div>
            <div className="wedding-card-en__corner wedding-card-en__corner--br">
              <KbachCorner position="bottom-right" size={60} />
            </div>

            <h2 className="wedding-card-en__title">THE WEDDING OF</h2>

            {/* Two-Column Parents Row */}
            <div className="wedding-card-en__parents">
              <div className="wedding-card-en__parents-col">
                <p>{groomFather}</p>
                <p>{groomMother}</p>
              </div>
              <div className="wedding-card-en__parents-col">
                <p>{brideFather}</p>
                <p>{brideMother}</p>
              </div>
            </div>

            {/* Formal Invitation Lines */}
            {/* <p className="wedding-card-en__invite">
              We cordially invite you to celebrate
              <br />
              the wedding of our children.
            </p> */}

            {/* {guest && (
              <p
                className="en-serif"
                style={{
                  fontSize: '1.05rem',
                  color: '#FFFDF9',
                  marginTop: '-0.85rem',
                  marginBottom: '1.4rem',
                  fontWeight: 600,
                }}
              >
                Honored Guest: <span style={{ color: 'var(--gold-light)' }}>{guest.fullName}</span>
              </p>
            )} */}

            {/* Two-Column Groom & Bride Calligraphic Names */}
            <div className="wedding-card-en__couple">
              <div>
                <p className="wedding-card-en__role">THE GROOM</p>
                <p className="champagne-shimmer-text wedding-card-en__script-name">
                  {toTitleCase(couple.groom.nameEn)}
                </p>
              </div>

              <div>
                <p className="wedding-card-en__role">THE BRIDE</p>
                <p className="champagne-shimmer-text wedding-card-en__script-name">
                  {toTitleCase(couple.bride.nameEn)}
                </p>
              </div>
            </div>

            {/* Date, Time & Venue */}
            <div className="wedding-card-en__details">
              <p style={{ color: 'var(--gold-light)', fontWeight: 600 }}>
                On {dateTime.displayDateEn} · {startTimeShort}
              </p>
              <p>At {venue.nameEn}</p>
            </div>

            {/* Ornamental Diamond Divider */}
            <div className="wedding-card-en__divider" aria-hidden="true">
              <span className="wedding-card-en__line" />
              <svg width="54" height="16" viewBox="0 0 54 16" fill="none">
                <path d="M9 4 L12 8 L9 12 L6 8 Z" fill="#D4AF37" />
                <path d="M27 2 L33 8 L27 14 L21 8 Z" fill="#F5E6B8" stroke="#D4AF37" strokeWidth="1.4" />
                <path d="M45 4 L48 8 L45 12 L42 8 Z" fill="#D4AF37" />
              </svg>
              <span className="wedding-card-en__line wedding-card-en__line--right" />
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
