import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MailOpen, Menu, X } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { useGuest } from '../../context/GuestContext';
import './DetailsNavbar.css';

const navLinks = [
  { href: '#couple', labelKm: 'គូស្វាមីភរិយា' },
  { href: '#schedule', labelKm: 'កម្មវិធីពិធី' },
  { href: '#venue', labelKm: 'ទីតាំង' },
  { href: '#gallery', labelKm: 'រូបភាព' },
  { href: '#rsvp', labelKm: 'បញ្ជាក់ការចូលរួម' },
];

export function DetailsNavbar() {
  const { meta } = weddingConfig;
  const { guestCode } = useGuest();
  const [mobileOpen, setMobileOpen] = useState(false);
  const coverHref = guestCode ? `/?guest=${encodeURIComponent(guestCode)}` : '/';

  return (
    <header className="details-navbar">
      <nav aria-label="ម៉ឺនុយធៀបការ" className="details-navbar__inner">
        <a href="#welcome" className="kh-serif gold-gradient-text details-navbar__brand">
          {meta.monogramKm}
        </a>

        <div className="details-navbar__links">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="kh-body details-navbar__link">
              {link.labelKm}
            </a>
          ))}
        </div>

        <div className="details-navbar__actions">
          <Link to={coverHref} aria-label="ត្រឡប់ទៅទំព័រមុខ" className="kh-body details-navbar__cover-btn">
            <MailOpen size={13} />
            <span>ទំព័រមុខ</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'បិទម៉ឺនុយ' : 'បើកម៉ឺនុយ'}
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
                <span className="kh-serif" style={{ fontSize: '0.96rem' }}>
                  {link.labelKm}
                </span>
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
