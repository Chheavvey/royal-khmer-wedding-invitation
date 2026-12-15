const TOKEN_SALT = 'RKW2027#RoyalKhmerWedding';
const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function bytesToBase62(bytes) {
  let num = 1n;
  for (let i = 0; i < bytes.length; i += 1) {
    num = (num << 8n) | BigInt(bytes[i]);
  }
  let out = '';
  while (num > 0n) {
    out = BASE62[Number(num % 62n)] + out;
    num /= 62n;
  }
  return out;
}

function base62ToBytes(str) {
  let num = 0n;
  for (let i = 0; i < str.length; i += 1) {
    const idx = BASE62.indexOf(str[i]);
    if (idx === -1) return null;
    num = num * 62n + BigInt(idx);
  }
  const hex = num.toString(16);
  const paddedHex = hex.length % 2 === 1 ? `0${hex}` : hex;
  if (!paddedHex.startsWith('01')) return null;

  const bytes = new Uint8Array((paddedHex.length - 2) / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(paddedHex.slice(2 + i * 2, 4 + i * 2), 16);
  }
  return bytes;
}

function computeTag(payloadBytes) {
  const saltBytes = textEncoder.encode(TOKEN_SALT);
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < saltBytes.length; i += 1) {
    h1 = Math.imul(h1 ^ saltBytes[i], 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (saltBytes[i] + i), 0x85ebca6b) >>> 0;
  }
  for (let i = 0; i < payloadBytes.length; i += 1) {
    h1 = Math.imul(h1 ^ payloadBytes[i], 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (payloadBytes[i] + i * 17), 0x85ebca6b) >>> 0;
  }
  return [(h1 >>> 8) & 0xff, (h2 >>> 16) & 0xff];
}

function keystreamByte(c0, c1, index) {
  const saltByte = TOKEN_SALT.charCodeAt(index % TOKEN_SALT.length);
  let x = (c0 * 131 + c1 * 257 + index * 73 + saltByte * 19) >>> 0;
  x = Math.imul(x ^ (x >>> 7), 0x45d9f3b) >>> 0;
  return (x ^ (x >>> 13)) & 0xff;
}

/**
 * Encodes a guestCode (e.g. "KMW-1011") into a short alphanumeric Base62 token
 * like "zBXBN3Yh3SrMz42v7".
 */
export function encodeGuestToken(guestCode) {
  const clean = String(guestCode || '').trim().toUpperCase();
  if (!clean) return '';

  const payload = textEncoder.encode(clean);
  const [c0, c1] = computeTag(payload);
  const out = new Uint8Array(2 + payload.length);
  out[0] = c0 ^ 0x5a;
  out[1] = c1 ^ 0xa5;

  for (let i = 0; i < payload.length; i += 1) {
    out[2 + i] = payload[i] ^ keystreamByte(c0, c1, i);
  }

  return bytesToBase62(out);
}

/**
 * Decodes a Base62 guest URL token back to its guestCode, or returns null if invalid.
 */
export function decodeGuestToken(token) {
  const clean = String(token || '').trim();
  if (!clean || !/^[A-Za-z0-9]{4,120}$/.test(clean)) return null;

  try {
    const raw = base62ToBytes(clean);
    if (!raw || raw.length < 3) return null;

    const c0 = raw[0] ^ 0x5a;
    const c1 = raw[1] ^ 0xa5;
    const payload = new Uint8Array(raw.length - 2);

    for (let i = 0; i < payload.length; i += 1) {
      payload[i] = raw[2 + i] ^ keystreamByte(c0, c1, i);
    }

    const [expected0, expected1] = computeTag(payload);
    if (c0 !== expected0 || c1 !== expected1) return null;

    const decoded = textDecoder.decode(payload).trim();
    return decoded || null;
  } catch {
    return null;
  }
}
