import crypto from 'node:crypto';

const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'wedding2027';
const TOKEN_SECRET =
  process.env.JWT_SECRET || 'royal-khmer-wedding-cms-secret-key-2027-chheavvey-kanhna';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function signPayload(payloadObj) {
  const encoded = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function authenticateAdminPassword(password) {
  const configured = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
  if (typeof password !== 'string' || password !== configured) {
    return null;
  }
  const now = Date.now();
  const payload = {
    role: 'admin',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  return {
    token: signPayload(payload),
    expiresAt: new Date(payload.exp).toISOString(),
  };
}

export function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const decoded = verifyToken(token);

  if (!decoded || decoded.role !== 'admin') {
    return res.status(401).json({
      error: 'សូមចូលគណនីអ្នកគ្រប់គ្រងជាមុនសិន (Unauthorized)',
    });
  }

  req.admin = decoded;
  return next();
}
