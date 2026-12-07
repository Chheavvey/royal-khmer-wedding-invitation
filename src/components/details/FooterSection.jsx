import { Link } from 'react-router-dom';
import { ArrowUp, Facebook, Instagram, MailOpen, Send } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { useGuest } from '../../context/GuestContext';
import { KhmerDivider } from '../common/KhmerOrnaments';

const socialIconMap = {
  facebook: Facebook,
  instagram: Instagram,
  send: Send,
};

export function FooterSection() {
  const { couple, dateTime, messages, meta, socialLinks } = weddingConfig;
  const { guestCode } = useGuest();
  const coverHref = guestCode ? `/?guest=${encodeURIComponent(guestCode)}` : '/';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      style={{
        position: 'relative',
        background: 'linear-gradient(180deg, #28330C 0%, #192007 100%)',
        color: 'var(--ivory)',
        padding: 'clamp(3.2rem, 6vw, 4.75rem) 1.25rem clamp(5rem, 7vw, 4rem)',
        textAlign: 'center',
        borderTop: '1.5px solid rgba(212, 175, 55, 0.4)',
      }}
    >
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <p className="kh-serif" style={{ fontSize: '0.86rem', color: 'var(--gold-champagne)' }}>
          សិរីមង្គលជារៀងរហូត
        </p>

        <h2
          className="kh-display champagne-shimmer-text"
          style={{
            fontSize: 'clamp(1.28rem, 3.6vw, 1.95rem)',
            marginTop: '0.35rem',
            color: '#FFFFFF',
            textShadow: '0 2px 12px rgba(17, 12, 12, 0.45)',
          }}
        >
          {couple.groom.nameKm}{' '}
          <span style={{ fontSize: '0.88em', WebkitTextFillColor: '#F1E3B5' }}>&amp;</span>{' '}
          {couple.bride.nameKm}
        </h2>

        <p className="kh-serif" style={{ fontSize: '0.94rem', color: 'var(--gold-champagne)', marginTop: '0.45rem' }}>
          {dateTime.displayDateKm} • {dateTime.displayTimeKm}
        </p>

        <KhmerDivider maxWidth={260} />

        <p
          className="kh-body"
          style={{
            fontSize: '0.94rem',
            color: 'rgba(250, 246, 238, 0.85)',
            maxWidth: '520px',
            margin: '0 auto 0.45rem',
          }}
        >
          វត្តមានរបស់លោកអ្នក គឺជាកិត្តិយស និងសុភមង្គលដ៏ធំធេងបំផុតសម្រាប់គ្រួសារយើងខ្ញុំទាំងពីរ។
        </p>
        <p
          className="kh-serif"
          style={{
            fontSize: '0.94rem',
            color: 'rgba(230, 201, 122, 0.85)',
            marginBottom: '1.6rem',
          }}
        >
          {messages.blessingQuoteKm}
        </p>

        {/* Social Media Links */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', marginBottom: '1.75rem' }}>
          {socialLinks.map((item) => {
            const Icon = socialIconMap[item.icon] || Send;
            return (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: '1px solid rgba(212, 175, 55, 0.45)',
                  background: 'rgba(54, 70, 17, 0.65)',
                  color: '#F5E6B8',
                  display: 'grid',
                  placeItems: 'center',
                  transition: 'transform 0.25s ease, background 0.25s ease',
                }}
              >
                <Icon size={18} />
              </a>
            );
          })}
        </div>

        {/* Navigation Actions */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem',
          }}
        >
          <Link
            to={coverHref}
            className="btn-royal-outline"
            style={{ color: '#F5E6B8', padding: '0.6rem 1.25rem', minHeight: '42px', fontSize: '0.84rem' }}
          >
            <MailOpen size={15} />
            <span className="kh-body">ត្រឡប់ទៅទំព័រមុខ</span>
          </Link>
          <button
            type="button"
            onClick={scrollToTop}
            className="btn-royal-outline"
            style={{ color: '#F5E6B8', padding: '0.6rem 1.25rem', minHeight: '42px', fontSize: '0.84rem' }}
          >
            <ArrowUp size={15} />
            <span className="kh-body">ឡើងទៅខាងលើ</span>
          </button>
        </div>

        <p className="kh-body" style={{ fontSize: '0.78rem', color: 'rgba(230, 201, 122, 0.65)' }}>
          {meta.hashtag} • រៀបចំដោយក្ដីស្រឡាញ់ និងការគោរពប្រពៃណីជាតិខ្មែរ •{' '}
          <Link
            to="/admin"
            style={{ textDecoration: 'underline', textUnderlineOffset: '3px', opacity: 0.78 }}
          >
            គ្រប់គ្រងភ្ញៀវ
          </Link>
        </p>
      </div>
    </footer>
  );
}
