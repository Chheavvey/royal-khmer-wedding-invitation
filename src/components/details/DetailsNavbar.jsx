import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MailOpen, Menu, X } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import './DetailsNavbar.css';

const navLinks = [
  { href: '#couple', label: 'Couple', labelKm: 'គូស្វាមីភរិយា' },
  { href: '#schedule', label: 'Schedule', labelKm: 'កម្មវិធីពិធី' },
  { href: '#venue', label: 'Venue', labelKm: 'ទីតាំងប្រារព្ធពិធី' },
  { href: '#gallery', label: 'Gallery', labelKm: 'កម្រងរូបភាព' },
  { href: '#rsvp', label: 'RSVP', labelKm: 'បញ្ជាក់ការចូលរួម' },
];

export function DetailsNavbar() {
  const { meta } = weddingConfig;
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="details-navbar">
      <nav aria-label="Wedding sections" className="details-navbar__inner">
        <a href="#welcome" className="en-display gold-gradient-text details-navbar__brand">
          {meta.monogram}
        </a>

        <div className="details-navbar__links">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="details-navbar__link">
              {link.label}
            </a>
          ))}
        </div>

        <div className="details-navbar__actions">
          <Link to="/" aria-label="Return to cover page" className="details-navbar__cover-btn">
            <MailOpen size={13} />
            <span>Cover</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="details-navbar__menu-btn"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="details-navbar__drawer"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="details-navbar__drawer-link"
              >
                <span className="kh-serif" style={{ fontSize: '0.94rem' }}>
                  {link.labelKm}
                </span>
                <span className="en-display" style={{ fontSize: '0.72rem', color: 'var(--gold-champagne)' }}>
                  {link.label}
                </span>
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
