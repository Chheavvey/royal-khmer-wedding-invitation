import { Router } from 'express';
import { requireAdminAuth } from './auth.js';
import { query, queryPublicGuest } from './db.js';
import { decodeGuestToken } from './guestToken.js';

export const invitationActivity = Router();
const eventTypes = new Set(['visit', 'open']);
const historySize = 20;

function deviceType(ua, tablet) {
  if (tablet || /iPad|Tablet|Kindle|Silk\/|Android(?!.*Mobile)/i.test(ua)) return 'tablet';
  if (/iPhone|iPod|Mobile|Windows Phone/i.test(ua)) return 'phone';
  if (/Windows|Macintosh|Linux|CrOS/i.test(ua)) return 'desktop';
  return 'other';
}

// A GET for a link preview, guest lookup or RSVP refresh never writes an event.
invitationActivity.post('/public/guests/:token/activity', async (req, res) => {
  const ua = req.get('user-agent') || '';
  if (/bot\b|crawler|spider|facebookexternalhit|meta-external|linkpreview|previewbot/i.test(ua)
    || /prefetch|prerender/i.test(req.get('sec-purpose') || req.get('purpose') || '')) {
    return res.sendStatus(204);
  }
  if (!req.is('application/json') || req.get('sec-fetch-site') === 'cross-site') {
    return res.sendStatus(403);
  }
  const { type, eventKey, tablet } = req.body || {};
  const code = decodeGuestToken(req.params.token);
  if (!code || !eventTypes.has(type) || typeof eventKey !== 'string' || !/^[0-9a-f]{32}$/i.test(eventKey)) {
    return res.sendStatus(400);
  }

  // The server assigns the time. Keep only a coarse device category, no raw UA or IP.
  await queryPublicGuest(
    `INSERT INTO invitation_events (guest_id, event_type, device_type, event_key)
     SELECT id, $2, $3, $4 FROM guests WHERE UPPER(guest_code) = $1
     ON CONFLICT (event_key) DO NOTHING`,
    [code, type, deviceType(ua, tablet === true), eventKey]
  );
  return res.sendStatus(204);
});

invitationActivity.use('/admin/activity', requireAdminAuth, (_req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  next();
});

invitationActivity.get('/admin/activity', async (_req, res) => {
  const { rows } = await query(`
    SELECT g.id, g.guest_code, g.full_name, e.event_type, e.total, e.device_type, e.recorded_at
    FROM guests g
    LEFT JOIN (
      SELECT DISTINCT ON (guest_id, event_type)
        guest_id, event_type, device_type, recorded_at,
        COUNT(*) OVER (PARTITION BY guest_id, event_type)::int AS total
      FROM invitation_events
      ORDER BY guest_id, event_type, id DESC
    ) e ON e.guest_id = g.id
    ORDER BY g.id
  `);
  const guests = new Map();
  for (const row of rows) {
    if (!guests.has(row.id)) {
      guests.set(row.id, {
        id: row.id, guestCode: row.guest_code, fullName: row.full_name,
        visit: { count: 0 }, open: { count: 0 },
      });
    }
    if (row.event_type) {
      guests.get(row.id)[row.event_type] = {
        count: row.total, device: row.device_type, lastAt: row.recorded_at,
      };
    }
  }
  res.json({ guests: [...guests.values()] });
});

invitationActivity.get('/admin/activity/:guestId', async (req, res) => {
  const { guestId } = req.params;
  const { before, type } = req.query;
  const validId = (id) => typeof id === 'string' && /^[1-9]\d{0,9}$/.test(id) && Number(id) <= 2147483647;
  if (!validId(guestId) || !eventTypes.has(type) || (before !== undefined && !validId(before))) {
    return res.sendStatus(400);
  }

  const { rows } = await query(
    `SELECT id, device_type AS device, recorded_at AS "recordedAt"
     FROM invitation_events WHERE guest_id = $1 AND event_type = $2
       AND ($3::int IS NULL OR id < $3)
     ORDER BY id DESC LIMIT $4`,
    [guestId, type, before ?? null, historySize + 1]
  );
  const events = rows.slice(0, historySize);
  res.json({ events, next: rows.length > historySize ? events.at(-1).id : null });
});
