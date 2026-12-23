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

const qrOptions = {
  errorCorrectionLevel: 'H',
  color: { dark: '#1E2609', light: '#FFFDF8' },
};

export async function generateQrDataUrl(value, size = 280) {
  return QRCode.toDataURL(value, { ...qrOptions, width: size, margin: 2 });
}

async function renderRoyalGuestQrCardCanvas(guest, inviteUrl) {
  // Keep the layout in design units and render at twice the resolution on every device.
  const width = 760;
  const height = 1020;
  const pixelRatio = 2;
  const qrBoxSize = 270;
  const canvas = document.createElement('canvas');
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  const ctx = canvas.getContext('2d');
  ctx.scale(pixelRatio, pixelRatio);
  ctx.imageSmoothingQuality = 'high';

  // Royal Olive-Velvet Fallback Gradient Background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#2A360D');
  bgGrad.addColorStop(0.5, '#1E2609');
  bgGrad.addColorStop(1, '#151B05');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Couple photo with cover scaling and a dark olive scrim
  try {
    const bgImg = new Image();
    bgImg.src = '/images/qr-pass-bg-hd.webp';
    try {
      await bgImg.decode();
    } catch {
      bgImg.src = '/images/qr-pass-bg.jpg';
      await bgImg.decode();
    }

    const scale = Math.max(width / bgImg.width, height / bgImg.height);
    const drawW = bgImg.width * scale;
    const drawH = bgImg.height * scale;
    const drawX = (width - drawW) / 2;
    const drawY = height - drawH;
    ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);

    const scrimGrad = ctx.createLinearGradient(0, 0, 0, height);
    scrimGrad.addColorStop(0, 'rgba(18, 24, 5, 0.72)');
    // Keep the couple's faces clear between the guest name and the QR frame.
    scrimGrad.addColorStop(0.28, 'rgba(20, 27, 6, 0.48)');
    scrimGrad.addColorStop(0.37, 'rgba(20, 27, 6, 0.16)');
    scrimGrad.addColorStop(0.43, 'rgba(20, 27, 6, 0.16)');
    scrimGrad.addColorStop(0.75, 'rgba(20, 27, 6, 0.52)');
    scrimGrad.addColorStop(1, 'rgba(16, 22, 4, 0.76)');
    ctx.fillStyle = scrimGrad;
    ctx.fillRect(0, 0, width, height);
  } catch {
    // Keep fallback Royal Olive-Velvet gradient if background photo fails to load
  }

  // Outer & Inner Gold Ornamental Borders
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  ctx.strokeStyle = 'rgba(168, 197, 53, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 10 * pixelRatio;
  ctx.shadowOffsetY = 2 * pixelRatio;

  // Header Title
  ctx.fillStyle = '#F5E6B8';
  ctx.font = '700 32px "Moul", "Noto Serif Khmer", serif';
  ctx.fillText(weddingConfig.meta.titleKm, width / 2, 118);

  ctx.fillStyle = '#CFE088';
  ctx.font = '400 21px "Moul", "Noto Serif Khmer", serif';
  ctx.fillText(
    `${weddingConfig.couple.groom.nameKm}  ♥  ${weddingConfig.couple.bride.nameKm}`,
    width / 2,
    170
  );

  // Guest Name Box
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = 'rgba(20, 27, 6, 0.68)';
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(76, 212, width - 152, 120, 20);
  ctx.fill();
  ctx.stroke();

  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 8 * pixelRatio;
  ctx.shadowOffsetY = pixelRatio;

  ctx.fillStyle = '#E6C97A';
  ctx.font = '500 19px "Kantumruy Pro", sans-serif';
  ctx.fillText('សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយស', width / 2, 254);

  ctx.fillStyle = '#FFFDF9';
  ctx.font = '400 28px "Khmer OS Muol Pali", "Moulpali", "Moul", "Noto Serif Khmer", serif';
  ctx.fillText(guest.fullName, width / 2, 302, width - 190);

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // White Ivory QR Frame
  const qrX = (width - qrBoxSize) / 2;
  const qrY = 492;

  ctx.fillStyle = '#FFFDF8';
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(qrX - 12, qrY - 12, qrBoxSize + 24, qrBoxSize + 24, 20);
  ctx.fill();
  ctx.stroke();

  const qrCanvas = await QRCode.toCanvas(inviteUrl, {
    ...qrOptions,
    width: qrBoxSize * pixelRatio,
    margin: 4,
  });
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qrCanvas, qrX, qrY, qrBoxSize, qrBoxSize);

  // Footer Date
  ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
  ctx.shadowBlur = 10 * pixelRatio;
  ctx.shadowOffsetY = 2 * pixelRatio;
  ctx.fillStyle = '#F5E6B8';
  ctx.font = '600 22px "Noto Serif Khmer", serif';
  ctx.fillText(weddingConfig.dateTime.displayDateKm, width / 2, 886);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  return canvas;
}

export async function generateRoyalGuestQrCardBlob(guest, inviteUrl) {
  const canvas = await renderRoyalGuestQrCardCanvas(guest, inviteUrl);

  const quality = 0.95;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));

  const filename = `Wedding-Pass-${guest.guestCode}.jpg`;
  return {
    blob,
    filename,
    fallbackDataUrl: blob ? null : canvas.toDataURL('image/jpeg', quality),
  };
}

export async function copyRoyalGuestQrCardToClipboard(guest, inviteUrl) {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard?.write ||
    typeof ClipboardItem !== 'function'
  ) {
    return false;
  }

  try {
    const canvas = await renderRoyalGuestQrCardCanvas(guest, inviteUrl);
    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!pngBlob) return false;
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
    return true;
  } catch {
    return false;
  }
}

export async function downloadRoyalGuestQrCard(guest, inviteUrl) {
  const { blob, filename, fallbackDataUrl } = await generateRoyalGuestQrCardBlob(guest, inviteUrl);
  const link = document.createElement('a');
  link.download = filename;
  if (blob) {
    const objectUrl = URL.createObjectURL(blob);
    link.href = objectUrl;
    link.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  } else {
    link.href = fallbackDataUrl;
    link.click();
  }
}

export async function shareGuestInvitationWithQrCard(guest, inviteUrl) {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return false;
  }

  const shareData = {
    title: `${weddingConfig.meta.titleKm} — ${guest.fullName}`,
    // Outlook can drop the separate URL when a photo is attached. Include it once in the body.
    text: buildKhmerShareText(guest, inviteUrl),
  };

  try {
    const { blob, filename } = await generateRoyalGuestQrCardBlob(guest, inviteUrl);
    if (blob && typeof File === 'function') {
      const qrFile = new File([blob], filename, { type: 'image/jpeg' });
      const canShareWithFiles =
        typeof navigator.canShare === 'function' ? navigator.canShare({ files: [qrFile] }) : true;
      if (canShareWithFiles) {
        try {
          await navigator.share({ ...shareData, files: [qrFile] });
          return true;
        } catch (err) {
          if (err?.name === 'AbortError') return true;
        }
      }
    }
  } catch {
    // Fall back to text + URL share below
  }

  try {
    await navigator.share(shareData);
    return true;
  } catch (err) {
    return err?.name === 'AbortError';
  }
}
