import { Link } from 'react-router-dom';
import { ArrowUp, Facebook, Instagram, MailOpen, Send } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { KhmerDivider, KhmerLotusCrest } from '../common/KhmerOrnaments';

const socialIconMap = {
  facebook: Facebook,
  instagram: Instagram,
  send: Send,
};

export function FooterSection() {
  const { couple, dateTime, messages, meta, socialLinks } = weddingConfig;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      style={{
        position: 'relative',
        background: 'linear-gradient(180deg, #070F1D 0%, #040913 100%)',
        color: 'var(--ivory)',
        padding: 'clamp(3.2rem, 6vw, 4.75rem) 1.25rem clamp(5rem, 7vw, 4rem)',
        textAlign: 'center',
        borderTop: '1.5px solid rgba(212, 175, 55, 0.4)',
      }}
    >
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <div style={{ display: 'grid', placeItems: 'center', marginBottom: '0.85rem' }}>
          <KhmerLotusCrest size={52} />
        </div>

        <p className="en-display" style={{ fontSize: '0.75rem', color: 'var(--gold-champagne)' }}>
          Forever Begins
        </p>

        <h2
          className="kh-display gold-gradient-text"
          style={{
            fontSize: 'clamp(1.28rem, 3.6vw, 1.95rem)',
            marginTop: '0.35rem',
          }}
        >
          {couple.groom.nameKm} &amp; {couple.bride.nameKm}
        </h2>

        <p className="en-serif" style={{ fontSize: '1.35rem', color: 'var(--ivory)', marginTop: '0.15rem' }}>
          {couple.groom.nameEn} &amp; {couple.bride.nameEn}
        </p>

        <p style={{ fontSize: '0.88rem', color: 'var(--gold-champagne)', marginTop: '0.45rem' }}>
          {dateTime.displayDateKm} • {dateTime.displayDateEn}
        </p>

        <KhmerDivider maxWidth={260} />

        <p
          className="kh-body"
          style={{
            fontSize: '0.94rem',
            color: 'rgba(250, 246, 238, 0.82)',
            maxWidth: '520px',
            margin: '0 auto 0.35rem',
          }}
        >
          វត្តមានរបស់លោកអ្នក គឺជាកិត្តិយស និងសុភមង្គលដ៏ធំធេងបំផុតសម្រាប់គ្រួសារយើងខ្ញុំទាំងពីរ។
        </p>
        <p
          className="en-serif"
          style={{
            fontSize: '1.08rem',
            fontStyle: 'italic',
            color: 'rgba(230, 201, 122, 0.78)',
            marginBottom: '1.6rem',
          }}
        >
          {messages.blessingQuoteEn}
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
                  background: 'rgba(18, 33, 60, 0.65)',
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
            to="/"
            className="btn-royal-outline"
            style={{ color: '#F5E6B8', padding: '0.6rem 1.25rem', minHeight: '42px', fontSize: '0.84rem' }}
          >
            <MailOpen size={15} />
            <span>Revisit Cover</span>
          </Link>
          <button
            type="button"
            onClick={scrollToTop}
            className="btn-royal-outline"
            style={{ color: '#F5E6B8', padding: '0.6rem 1.25rem', minHeight: '42px', fontSize: '0.84rem' }}
          >
            <ArrowUp size={15} />
            <span>Back to Top</span>
          </button>
        </div>

        <p style={{ fontSize: '0.74rem', color: 'rgba(230, 201, 122, 0.55)', fontFamily: 'var(--font-en-sans)' }}>
          {meta.hashtag} • Crafted with Royal Khmer Heritage &amp; Love
        </p>
      </div>
    </footer>
  );
}
