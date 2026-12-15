import QRCode from 'qrcode';
import { decodeGuestToken, encodeGuestToken } from '../../server/guestToken';
import { weddingConfig } from '../config/weddingConfig';

export function formatGuestUrlSlug(guestOrString) {
  if (typeof guestOrString === 'object' && guestOrString !== null) {
    if (guestOrString.guestCode) {
      return encodeGuestToken(guestOrString.guestCode);
    }
    const fallback = String(guestOrString.fullName || '').trim();
    return fallback ? encodeGuestToken(fallback) : '';
  }

  const raw = String(guestOrString || '').trim();
  if (!raw) return '';
  if (decodeGuestToken(raw)) return raw;
  if (/^KMW-[A-Z0-9-]+$/i.test(raw)) return encodeGuestToken(raw);

  return raw
    .replace(/[?#&%/\\]+/g, '')
    .replace(/\s+/g, '-');
}

export function buildGuestInvitationPath(guestOrString) {
  const slug = formatGuestUrlSlug(guestOrString);
  return slug ? `/${slug}` : '/';
}

export function buildGuestInvitationUrl(guestOrString, customOrigin = '') {
  const origin =
    (customOrigin && customOrigin.trim().replace(/\/+$/, '')) ||
    (typeof window !== 'undefined' ? window.location.origin : '');
  const slug = formatGuestUrlSlug(guestOrString);
  return slug ? `${origin}/${slug}` : origin;
}

export function buildKhmerShareText(guest, inviteUrl, includeUrl = true) {
  const { couple, dateTime, venue } = weddingConfig;
  const lines = [
    `សិរីមង្គលអាពាហ៍ពិពាហ៍ ${couple.groom.nameKm} និង ${couple.bride.nameKm}`,
    `សូមគោរពអញ្ជើញ៖ ${guest.fullName}`,
    `កាលបរិច្ឆេទ៖ ${dateTime.displayDateKm} (${dateTime.displayTimeKm})`,
    `ទីតាំង៖ ${venue.nameKm}`,
    includeUrl
      ? `សូមចុចបើកធៀបអញ្ជើញឌីជីថល និងប័ណ្ណ QR ផ្ទាល់ខ្លួនរបស់លោកអ្នក៖`
      : `សូមចុចបើកធៀបអញ្ជើញឌីជីថល និងប័ណ្ណ QR ផ្ទាល់ខ្លួនរបស់លោកអ្នកខាងលើ។`,
  ];
  if (includeUrl && inviteUrl) {
    lines.push(inviteUrl);
  }
  return lines.join('\n');
}

export function buildTelegramShareUrl(guest, inviteUrl) {
  const text = buildKhmerShareText(guest, inviteUrl, false);
  return `https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(text)}`;
}

export function buildFacebookShareUrl(inviteUrl) {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(inviteUrl)}`;
}

export async function generateQrDataUrl(value, size = 280) {
  return QRCode.toDataURL(value, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#1E2609',
      light: '#FFFDF8',
    },
  });
}

export async function downloadRoyalGuestQrCard(guest, inviteUrl) {
  const qrDataUrl = await generateQrDataUrl(inviteUrl, 420);
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 1020;
  const ctx = canvas.getContext('2d');

  // Royal Olive-Velvet Gradient Background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, '#2A360D');
  bgGrad.addColorStop(0.5, '#1E2609');
  bgGrad.addColorStop(1, '#151B05');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer & Inner Gold Ornamental Borders
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

  ctx.strokeStyle = 'rgba(168, 197, 53, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

  ctx.textAlign = 'center';

  // Header Title
  ctx.fillStyle = '#F5E6B8';
  ctx.font = '700 32px "Moul", "Noto Serif Khmer", serif';
  ctx.fillText(weddingConfig.meta.titleKm, canvas.width / 2, 118);

  ctx.fillStyle = '#CFE088';
  ctx.font = '600 22px "Noto Serif Khmer", "Kantumruy Pro", serif';
  ctx.fillText(
    `${weddingConfig.couple.groom.nameKm}  ♥  ${weddingConfig.couple.bride.nameKm}`,
    canvas.width / 2,
    170
  );

  // Guest Name Box
  ctx.fillStyle = 'rgba(212, 175, 55, 0.12)';
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(76, 212, canvas.width - 152, 128, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#E6C97A';
  ctx.font = '500 19px "Kantumruy Pro", sans-serif';
  ctx.fillText('សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយស', canvas.width / 2, 252);

  ctx.fillStyle = '#FFFDF9';
  ctx.font = '700 26px "Noto Serif Khmer", "Kantumruy Pro", serif';
  ctx.fillText(guest.fullName, canvas.width / 2, 296, canvas.width - 190);

  ctx.fillStyle = '#CFE088';
  ctx.font = '500 17px "Kantumruy Pro", sans-serif';
  ctx.fillText(
    `លេខកូដ៖ ${guest.guestCode}  •  ចំនួនភ្ញៀវ៖ ${guest.invitedCount} នាក់`,
    canvas.width / 2,
    326
  );

  // White Ivory QR Frame
  const qrBoxSize = 420;
  const qrX = (canvas.width - qrBoxSize) / 2;
  const qrY = 376;

  ctx.fillStyle = '#FFFDF8';
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(qrX - 16, qrY - 16, qrBoxSize + 32, qrBoxSize + 32, 24);
  ctx.fill();
  ctx.stroke();

  const qrImg = new Image();
  await new Promise((resolve, reject) => {
    qrImg.onload = resolve;
    qrImg.onerror = reject;
    qrImg.src = qrDataUrl;
  });
  ctx.drawImage(qrImg, qrX, qrY, qrBoxSize, qrBoxSize);

  // Footer Date & Instructions
  ctx.fillStyle = '#F5E6B8';
  ctx.font = '600 20px "Noto Serif Khmer", serif';
  ctx.fillText(weddingConfig.dateTime.displayDateKm, canvas.width / 2, 868);

  ctx.fillStyle = 'rgba(247, 250, 238, 0.86)';
  ctx.font = '400 17px "Kantumruy Pro", sans-serif';
  ctx.fillText('សូមបង្ហាញប័ណ្ណ QR នេះនៅកន្លែងទទួលភ្ញៀវក្នុងថ្ងៃមង្គលការ', canvas.width / 2, 908);

  const link = document.createElement('a');
  link.download = `Wedding-Pass-${guest.guestCode}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
