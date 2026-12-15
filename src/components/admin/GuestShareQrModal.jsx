import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Facebook,
  MailCheck,
  Send,
  Share2,
  X,
} from 'lucide-react';
import {
  buildFacebookShareUrl,
  buildGuestInvitationPath,
  buildGuestInvitationUrl,
  buildKhmerShareText,
  buildTelegramShareUrl,
  copyRoyalGuestQrCardToClipboard,
  downloadRoyalGuestQrCard,
  generateQrDataUrl,
  shareGuestInvitationWithQrCard,
} from '../../utils/qrUtils';

export function GuestShareQrModal({ guest, onClose, onMarkSent }) {
  const [customDomain, setCustomDomain] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [copiedType, setCopiedType] = useState('');

  const inviteUrl = guest ? buildGuestInvitationUrl(guest, customDomain) : '';

  useEffect(() => {
    if (!guest || !inviteUrl) return;
    generateQrDataUrl(inviteUrl, 280)
      .then(setQrUrl)
      .catch(() => setQrUrl(''));
  }, [guest, inviteUrl]);

  if (!guest) return null;

  const copyToClipboard = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(''), 2200);
    } catch {
      // Fallback
    }
  };

  const handleNativeShare = async () => {
    const shared = await shareGuestInvitationWithQrCard(guest, inviteUrl);
    if (!shared) {
      copyToClipboard(buildKhmerShareText(guest, inviteUrl), 'message');
    }
  };

  const handleTelegramShare = async () => {
    const copied = await copyRoyalGuestQrCardToClipboard(guest, inviteUrl);
    if (copied) {
      setCopiedType('telegram');
      setTimeout(() => setCopiedType(''), 3500);
    }
    window.open(buildTelegramShareUrl(guest, inviteUrl), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="cms-modal-backdrop" role="dialog" aria-modal="true">
      <div className="cms-modal" style={{ maxWidth: '540px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1rem',
          }}
        >
          <div>
            <h2 className="kh-display" style={{ fontSize: '1.15rem', color: 'var(--gold-light)' }}>
              ធៀបអញ្ជើញផ្ទាល់ខ្លួន និងកូដ QR
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#CFE088' }}>
              {guest.fullName} ({guest.guestCode} • {guest.invitedCount} នាក់)
            </p>
          </div>
          <button type="button" onClick={onClose} className="cms-icon-btn" aria-label="បិទ">
            <X size={18} />
          </button>
        </div>

        {/* QR Code Preview */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '1.2rem',
            borderRadius: '18px',
            background: 'rgba(20, 26, 6, 0.62)',
            border: '1px solid rgba(212, 175, 55, 0.36)',
            marginBottom: '1rem',
          }}
        >
          {qrUrl && (
            <div
              style={{
                padding: '0.65rem',
                borderRadius: '16px',
                background: '#FFFDF8',
                border: '2px solid #D4AF37',
                marginBottom: '0.85rem',
              }}
            >
              <img
                src={qrUrl}
                alt={`QR ${guest.guestCode}`}
                style={{ width: '180px', height: '180px', display: 'block' }}
              />
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.55rem' }}>
            <button
              type="button"
              onClick={() => downloadRoyalGuestQrCard(guest, inviteUrl)}
              className="cms-btn cms-btn--gold"
            >
              <Download size={15} />
              <span>ទាញយកប័ណ្ណ QR ផ្លូវការ (JPG)</span>
            </button>

            <a
              href={buildGuestInvitationPath(guest)}
              target="_blank"
              rel="noopener noreferrer"
              className="cms-btn cms-btn--outline"
            >
              <ExternalLink size={15} />
              <span>បើកមើលធៀបភ្ញៀវនេះ</span>
            </a>
          </div>
        </div>

        {/* Unique Link Box */}
        <div style={{ marginBottom: '0.9rem' }}>
          <label className="cms-label">តំណភ្ជាប់ធៀបអញ្ជើញផ្ទាល់ខ្លួន</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="text" readOnly value={inviteUrl} className="cms-input" />
            <button
              type="button"
              onClick={() => copyToClipboard(inviteUrl, 'link')}
              className="cms-btn cms-btn--outline"
            >
              {copiedType === 'link' ? <Check size={16} color="#34D399" /> : <Copy size={16} />}
              <span>{copiedType === 'link' ? 'បានចម្លង!' : 'ចម្លង'}</span>
            </button>
          </div>
        </div>

        {/* Optional Custom Domain Override for Sharing Across Devices */}
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="custom-domain" className="cms-label" style={{ fontSize: '0.78rem', opacity: 0.88 }}>
            ឈ្មោះ Domain សម្រាប់ផ្ញើទៅឧបករណ៍ផ្សេង (ទុកទទេប្រើអាសយដ្ឋានបច្ចុប្បន្នស្វ័យប្រវត្តិ)
          </label>
          <input
            id="custom-domain"
            type="text"
            placeholder="ឧ. https://chheavvey-kanhna.com ឬ http://192.168.1.10:5173"
            value={customDomain}
            onChange={(e) => setCustomDomain(e.target.value)}
            className="cms-input"
            style={{ fontSize: '0.82rem', padding: '0.55rem 0.85rem' }}
          />
        </div>

        {/* Social & Message Sharing Actions */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
            gap: '0.6rem',
            marginBottom: '1rem',
          }}
        >
          <button
            type="button"
            onClick={handleTelegramShare}
            className="cms-btn cms-btn--outline"
          >
            {copiedType === 'telegram' ? <Check size={15} color="#34D399" /> : <Send size={15} />}
            <span>
              {copiedType === 'telegram' ? 'បានចម្លងរូប QR! ចុច Paste ក្នុង Telegram' : 'ផ្ញើតាម Telegram'}
            </span>
          </button>

          <a
            href={buildFacebookShareUrl(inviteUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="cms-btn cms-btn--outline"
          >
            <Facebook size={15} />
            <span>ចែករំលែក Facebook</span>
          </a>

          <button
            type="button"
            onClick={() => copyToClipboard(buildKhmerShareText(guest, inviteUrl), 'message')}
            className="cms-btn cms-btn--outline"
          >
            {copiedType === 'message' ? <Check size={15} color="#34D399" /> : <Copy size={15} />}
            <span>{copiedType === 'message' ? 'បានចម្លងសារ!' : 'ចម្លងសារអញ្ជើញ'}</span>
          </button>

          <button type="button" onClick={handleNativeShare} className="cms-btn cms-btn--outline">
            <Share2 size={15} />
            <span>កម្មវិធីផ្សេងៗ</span>
          </button>
        </div>

        {guest.invitationStatus !== 'sent' && (
          <button
            type="button"
            onClick={() => onMarkSent(guest)}
            className="cms-btn cms-btn--gold"
            style={{ width: '100%' }}
          >
            <MailCheck size={16} />
            <span>កំណត់ស្ថានភាពថា «បានផ្ញើធៀបរួច (Sent)»</span>
          </button>
        )}
      </div>
    </div>
  );
}
