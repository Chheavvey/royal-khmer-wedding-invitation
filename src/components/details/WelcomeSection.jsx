import { motion, useScroll, useTransform } from 'framer-motion';
import { weddingConfig } from '../../config/weddingConfig';
import { useGuest } from '../../context/GuestContext';
import { FloatingPetals } from '../common/FloatingPetals';
import {
  JasmineGarland,
  KbachCorner,
  KhmerDivider,
} from '../common/KhmerOrnaments';
import './WelcomeSection.css';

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
    <p className="welcome-parent-name">
      {parts.honorific && (
        <span className="kh-serif welcome-parent-title">{parts.honorific} </span>
      )}
      <span className="kh-display welcome-parent-given">{parts.givenName}</span>
    </p>
  );
}

export function WelcomeSection() {
  const { meta, couple, dateTime, venue, messages, images } = weddingConfig;
  const { guest } = useGuest();
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 650], [0, 90]);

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

  return (
    <section id="welcome" className="welcome-section">
      {/* Previous Luminous Royal Khmer Pavilion Background with Subtle Parallax */}
      <motion.div
        aria-hidden="true"
        className="welcome-bg-parallax"
        style={{ y: bgY }}
      >
        <img
          src={images.coverBackground}
          alt=""
          className="welcome-bg-img"
        />
        <div className="welcome-bg-scrim" />
      </motion.div>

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

          {guest && (
            <div className="welcome-guest-honorific">
              <span className="kh-serif welcome-guest-honorific__label">
                ជូនចំពោះភ្ញៀវកិត្តិយស
              </span>
              <p className="kh-serif welcome-guest-honorific__name">{guest.fullName}</p>
              <span className="kh-body welcome-guest-honorific__meta">
                លេខកូដធៀប៖ {guest.guestCode} • សម្រាប់ភ្ញៀវចំនួន {guest.invitedCount} នាក់
              </span>
            </div>
          )}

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

            <span className="kh-serif welcome-couple-connector">ជាគូនឹង</span>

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
            <p className="welcome-details-strong">{dateTime.displayDateKm}</p>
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
