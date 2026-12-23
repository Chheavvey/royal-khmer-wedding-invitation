import { motion } from 'framer-motion';
import { weddingConfig } from '../../config/weddingConfig';
import { useGuest } from '../../context/GuestContext';
import { FloatingPetals } from '../common/FloatingPetals';
import {
  JasmineGarland,
  KbachCorner,
  KhmerDivider,
} from '../common/KhmerOrnaments';
import './WelcomeSection.css';

const KHMER_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
const KHMER_WEEKDAYS_FULL = [
  'ថ្ងៃអាទិត្យ',
  'ថ្ងៃច័ន្ទ',
  'ថ្ងៃអង្គារ',
  'ថ្ងៃពុធ',
  'ថ្ងៃព្រហស្បតិ៍',
  'ថ្ងៃសុក្រ',
  'ថ្ងៃសៅរ៍',
];
const KHMER_MONTHS_FULL = [
  'ខែមករា',
  'ខែកុម្ភៈ',
  'ខែមីនា',
  'ខែមេសា',
  'ខែឧសភា',
  'ខែមិថុនា',
  'ខែកក្កដា',
  'ខែសីហា',
  'ខែកញ្ញា',
  'ខែតុលា',
  'ខែវិច្ឆិកា',
  'ខែធ្នូ',
];

function toKhmerNum(value) {
  return String(value).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

function buildKhmerDateCrest(iso, displayTimeKm = '') {
  const [y, m, d] = String(iso || '2027-01-20')
    .slice(0, 10)
    .split('-')
    .map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  const startTimeRaw = String(displayTimeKm || 'ម៉ោង ៥:០០ ល្ងាច')
    .replace(/^វេលា/, '')
    .split('–')[0]
    .replace(':០០', '')
    .trim();

  return {
    monthKm: KHMER_MONTHS_FULL[(m || 1) - 1] || 'ខែមករា',
    weekdayKm: KHMER_WEEKDAYS_FULL[dateObj.getDay()] || 'ថ្ងៃពុធ',
    dayKm: toKhmerNum(d || 20),
    yearKm: toKhmerNum(y || 2027),
    timeKm: startTimeRaw || 'ម៉ោង ៥ ល្ងាច',
  };
}

const KHMER_HONORIFIC_REGEX =
  /^(សម្តេច|ឯកឧត្តម|លោកជំទាវ|អ្នកឧកញ៉ា|លោកឧកញ៉ា|ឧកញ៉ា|លោកស្រី|លោក)\s+(.+)$/;

function parseParentParts(title, name, fallbackTitle) {
  if (title && name) {
    return { honorific: title.trim(), givenName: name.trim() };
  }
  const raw = (name || '').trim();
  if (!raw) {
    return { honorific: fallbackTitle, givenName: '......' };
  }
  const match = raw.match(KHMER_HONORIFIC_REGEX);
  if (match) {
    return { honorific: match[1], givenName: match[2].trim() };
  }
  return { honorific: '', givenName: raw };
}

function ParentNameLine({ parts }) {
  return (
    <>
      <span className="kh-serif welcome-parent-title">{parts.honorific}</span>
      <span className="kh-display welcome-parent-given">{parts.givenName}</span>
    </>
  );
}

export function WelcomeSection() {
  const { meta, couple, dateTime, venue, messages } = weddingConfig;
  const { guest } = useGuest();

  const groomFather = parseParentParts(
    couple.groom.fatherTitleKm,
    couple.groom.fatherNameKm,
    'លោក'
  );
  const groomMother = parseParentParts(
    couple.groom.motherTitleKm,
    couple.groom.motherNameKm,
    'លោកស្រី'
  );
  const brideFather = parseParentParts(
    couple.bride.fatherTitleKm,
    couple.bride.fatherNameKm,
    'លោក'
  );
  const brideMother = parseParentParts(
    couple.bride.motherTitleKm,
    couple.bride.motherNameKm,
    'លោកស្រី'
  );

  const dateCrest = buildKhmerDateCrest(
    dateTime.iso,
    dateTime.crestTimeKm || dateTime.displayTimeKm
  );

  return (
    <section id="welcome" className="welcome-section">
      <FloatingPetals count={10} includeMotes />

      <JasmineGarland
        side="left"
        className="welcome-garland welcome-garland--left animate-float-gentle"
      />
      <JasmineGarland
        side="right"
        className="welcome-garland welcome-garland--right animate-float-gentle"
      />

      <div className="section-inner" style={{ maxWidth: '860px' }}>
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="welcome-card"
        >
          <div className="welcome-corner welcome-corner--tl">
            <KbachCorner position="top-left" size={60} />
          </div>
          <div className="welcome-corner welcome-corner--tr">
            <KbachCorner position="top-right" size={60} />
          </div>
          <div className="welcome-corner welcome-corner--bl">
            <KbachCorner position="bottom-left" size={60} />
          </div>
          <div className="welcome-corner welcome-corner--br">
            <KbachCorner position="bottom-right" size={60} />
          </div>

          {/* Ceremony Title */}
          <h1 className="kh-display welcome-card-title">{meta.titleKm}</h1>

          {/* Two-Column Parents Row */}
          <div className="welcome-parents-grid">
            <div className="welcome-parents-col">
              <ParentNameLine parts={groomFather} />
              <ParentNameLine parts={groomMother} />
            </div>
            <div className="welcome-parents-col">
              <ParentNameLine parts={brideFather} />
              <ParentNameLine parts={brideMother} />
            </div>
          </div>

          {/* Formal Invitation Heading */}
          <h2 className="kh-display welcome-invite-heading">
            {messages.welcomeTitleKm}
          </h2>

          {/* {guest && (
            <div className="welcome-guest-honorific">
              <span className="kh-serif welcome-guest-honorific__label">
                ជូនចំពោះភ្ញៀវកិត្តិយស
              </span>
              <p className="kh-serif welcome-guest-honorific__name">{guest.fullName}</p>
              <span className="kh-body welcome-guest-honorific__meta">
                លេខកូដធៀប៖ {guest.guestCode} • សម្រាប់ភ្ញៀវចំនួន {guest.invitedCount} នាក់
              </span>
            </div>
          )} */}

          {/* Formal Invitation Message */}
          <p className="kh-body welcome-formal-body">{messages.welcomeBodyKm}</p>

          {/* 3-Column Couple Row */}
          <div className="welcome-couple-row">
            <div>
              <p className="kh-serif welcome-couple-role">{couple.groom.roleKm}</p>
              <p className="kh-display champagne-shimmer-text welcome-couple-name">
                {couple.groom.nameKm}
              </p>
            </div>

            <img
              className="welcome-couple-connector"
              src="/images/couple-connector-gold.png"
              alt="ជាគូនឹង"
              width={1774}
              height={887}
            />

            <div>
              <p className="kh-serif welcome-couple-role">{couple.bride.roleKm}</p>
              <p className="kh-display champagne-shimmer-text welcome-couple-name">
                {couple.bride.nameKm}
              </p>
            </div>
          </div>

          <KhmerDivider maxWidth={300} />

          {/* Date, Time & Venue Summary */}
          <div className="welcome-details-block kh-body ">
            <p>ដែលនឹងប្រព្រឹត្តទៅនៅ</p>

            {/* Classic 3-Part Khmer Royal Date Crest */}
            <div className="welcome-date-crest" aria-label={dateTime.displayDateKm}>
              <div className="kh-display welcome-date-crest__month">{dateCrest.monthKm}</div>

              <div className="welcome-date-crest__middle">
                <div className="kh-serif welcome-date-crest__wing">{dateCrest.weekdayKm}</div>
                <div className="kh-display champagne-shimmer-text welcome-date-crest__day">
                  {dateCrest.dayKm}
                </div>
                <div className="kh-serif welcome-date-crest__wing">{dateCrest.timeKm}</div>
              </div>

              <div className="kh-display welcome-date-crest__year">{dateCrest.yearKm}</div>
            </div>

            <p>{dateTime.displayLunarKm}</p>
            {/* <p className="welcome-details-strong">{dateTime.displayTimeKm}</p> */}
            <p style={{ marginTop: '0.25rem' }}>ស្ថិតនៅ {venue.nameKm}</p>
            <p>{venue.addressKm}</p>
          </div>

          {/* Closing Salutation */}
          <p className="kh-serif welcome-closing">
            {/* {messages.welcomeClosingKm || 'ដោយមេត្រីភាព សូមអរគុណ!'} */}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
