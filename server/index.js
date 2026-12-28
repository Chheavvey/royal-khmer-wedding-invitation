import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { getDatabaseEngineInfo, initDatabase, query, queryPublicGuest, withTransaction } from './db.js';
import { authenticateAdminPassword, requireAdminAuth } from './auth.js';
import { decodeGuestToken } from './guestToken.js';
import { invitationActivity } from './invitationActivity.js';
import {
  normalizeNameKey,
  normalizePhoneKey,
  validateGuestInput,
  validateRsvpInput,
} from './validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/api', invitationActivity);

function mapGuestRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    guestCode: row.guest_code,
    fullName: row.full_name,
    phone: row.phone || '',
    groupId: row.group_id,
    groupSlug: row.group_slug,
    groupNameKm: row.group_name_km,
    groupNameEn: row.group_name_en,
    invitedCount: Number(row.invited_count),
    invitationStatus: row.invitation_status,
    attendanceStatus: row.attendance_status,
    confirmedCount: Number(row.confirmed_count || 0),
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    checkedIn: Boolean(row.checkin_id),
    checkedInCount: row.checked_in_count ? Number(row.checked_in_count) : 0,
    checkedInBy: row.checked_in_by || null,
    checkedInAt: row.checked_in_at || null,
  };
}

const GUEST_SELECT_SQL = `
  SELECT
    g.id,
    g.guest_code,
    g.full_name,
    g.phone,
    g.group_id,
    gg.slug AS group_slug,
    gg.name_km AS group_name_km,
    gg.name_en AS group_name_en,
    g.invited_count,
    g.invitation_status,
    g.attendance_status,
    g.confirmed_count,
    g.notes,
    g.created_at,
    g.updated_at,
    gc.id AS checkin_id,
    gc.checked_in_count,
    gc.checked_in_by,
    gc.checked_in_at
  FROM guests g
  JOIN guest_groups gg ON gg.id = g.group_id
  LEFT JOIN guest_checkins gc ON gc.guest_id = g.id
`;

async function resolveGroupId(txOrQuery, { groupId, groupSlug }) {
  if (groupId) {
    const found = await txOrQuery('SELECT id FROM guest_groups WHERE id = $1', [groupId]);
    if (found.rows[0]) return found.rows[0].id;
  }
  if (groupSlug) {
    const slugKey = String(groupSlug).trim().toLowerCase();
    const bySlug = await txOrQuery(
      `SELECT id FROM guest_groups
       WHERE LOWER(slug) = $1
          OR LOWER(name_en) = $1
          OR name_km = $2
       LIMIT 1`,
      [slugKey, String(groupSlug).trim()]
    );
    if (bySlug.rows[0]) return bySlug.rows[0].id;
  }
  const fallback = await txOrQuery("SELECT id FROM guest_groups WHERE slug = 'others' LIMIT 1");
  return fallback.rows[0]?.id || 1;
}

async function generateUniqueGuestCode(txOrQuery) {
  const maxRes = await txOrQuery('SELECT COALESCE(MAX(id), 0)::int AS max_id FROM guests');
  let nextNum = 1001 + Number(maxRes.rows[0]?.max_id || 0);
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = `KMW-${nextNum + attempt}`;
    const exists = await txOrQuery('SELECT 1 FROM guests WHERE UPPER(guest_code) = $1', [
      candidate,
    ]);
    if (exists.rows.length === 0) {
      return candidate;
    }
  }
  return `KMW-${Date.now().toString().slice(-6)}`;
}

export function extractGuestCodeFromQrInput(rawInput = '') {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return '';
  try {
    if (trimmed.includes('guest=')) {
      const url = trimmed.startsWith('http')
        ? new URL(trimmed)
        : new URL(trimmed, 'http://localhost');
      const param = url.searchParams.get('guest');
      if (param) return param.trim();
    }
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const url = new URL(trimmed);
      const lastSegment = url.pathname.replace(/^\/+|\/+$/g, '').split('/').pop();
      if (lastSegment && lastSegment !== 'invitation') {
        return decodeURIComponent(lastSegment).trim();
      }
    }
  } catch {
    const match = trimmed.match(/[?&]guest=([^&#\s]+)/i);
    if (match?.[1]) return decodeURIComponent(match[1]).trim();
  }
  try {
    return decodeURIComponent(trimmed).trim();
  } catch {
    return trimmed;
  }
}

async function findGuestRowByIdentifier(txOrQuery, rawInput, { includeLatestRsvp = false } = {}) {
  const rawIdentifier = extractGuestCodeFromQrInput(rawInput);
  if (!rawIdentifier) return null;

  const decodedToken = decodeGuestToken(rawIdentifier);
  const identifier = decodedToken || rawIdentifier;

  const hyphenNormalized = identifier.replace(/\s+/g, '-');
  const spaceNormalized = identifier.replace(/-+/g, ' ').replace(/\s+/g, ' ').trim();

  const lookup = `${GUEST_SELECT_SQL}
     WHERE UPPER(g.guest_code) = UPPER($1)
        OR LOWER(TRIM(g.full_name)) = LOWER($1)
        OR LOWER(TRIM(g.full_name)) = LOWER($2)
        OR LOWER(REGEXP_REPLACE(TRIM(g.full_name), '\\s+', '-', 'g')) = LOWER($3)
     ORDER BY CASE WHEN UPPER(g.guest_code) = UPPER($1) THEN 0 ELSE 1 END, g.id ASC
     LIMIT 1`;

  const sql = includeLatestRsvp ? `
    SELECT guest.*, (
      SELECT json_build_object(
        'id', r.id,
        'name', r.respondent_name,
        'attendance', r.attendance,
        'guests', r.attendees_count,
        'message', r.message,
        'createdAt', r.submitted_at
      )
      FROM rsvp_responses r
      WHERE r.guest_id = guest.id
      ORDER BY r.submitted_at DESC, r.id DESC
      LIMIT 1
    ) AS latest_rsvp
    FROM (${lookup}) guest
  ` : lookup;
  const res = await txOrQuery(sql, [identifier, spaceNormalized, hyphenNormalized]);

  return res.rows[0] || null;
}

// ============================================================================
// 1. Health & Authentication Endpoints
// ============================================================================

app.get('/api/health', async (_req, res, next) => {
  try {
    await initDatabase();
    res.json({
      ok: true,
      db: getDatabaseEngineInfo(),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { password } = req.body || {};
  const session = authenticateAdminPassword(password);
  if (!session) {
    return res.status(401).json({
      error: 'ពាក្យសម្ងាត់មិនត្រឹមត្រូវ សូមព្យាយាមម្ដងទៀត។',
    });
  }
  await initDatabase();
  return res.json({
    ...session,
    db: getDatabaseEngineInfo(),
  });
});

app.get('/api/auth/me', requireAdminAuth, async (_req, res) => {
  await initDatabase();
  res.json({
    authenticated: true,
    db: getDatabaseEngineInfo(),
  });
});

// ============================================================================
// 2. Public Endpoints (Personalized Invitation & Live RSVP)
// ============================================================================

app.get('/api/public/guests/:code', async (req, res, next) => {
  try {
    const identifier = extractGuestCodeFromQrInput(req.params.code);
    if (!identifier) {
      return res.status(400).json({ error: 'លេខកូដ ឬឈ្មោះភ្ញៀវមិនត្រឹមត្រូវ។' });
    }

    const row = await findGuestRowByIdentifier(queryPublicGuest, identifier, { includeLatestRsvp: true });
    if (!row) {
      return res.status(404).json({ error: 'រកមិនឃើញព័ត៌មានភ្ញៀវកិត្តិយសនេះទេ។' });
    }

    const guest = mapGuestRow(row);

    return res.json({
      guest: {
        guestCode: guest.guestCode,
        fullName: guest.fullName,
        groupNameKm: guest.groupNameKm,
        groupNameEn: guest.groupNameEn,
        invitedCount: guest.invitedCount,
        invitationStatus: guest.invitationStatus,
        attendanceStatus: guest.attendanceStatus,
        confirmedCount: guest.confirmedCount,
        checkedIn: guest.checkedIn,
        checkedInAt: guest.checkedInAt,
        latestRsvp: row.latest_rsvp,
      },
    });
  } catch (err) {
    return next(err);
  }
});

app.get('/api/public/wishes', async (_req, res, next) => {
  try {
    const rowsRes = await query(
      `SELECT id, respondent_name, attendance, attendees_count, message, submitted_at
       FROM rsvp_responses
       ORDER BY submitted_at DESC
       LIMIT 50`
    );

    res.json({
      wishes: rowsRes.rows.map((r) => ({
        id: `rsvp-${r.id}`,
        name: r.respondent_name,
        attendance: r.attendance === 'not_attending' ? 'declining' : 'attending',
        guests: Number(r.attendees_count || 0),
        message: r.message || '',
        createdAt: r.submitted_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/public/rsvp', async (req, res, next) => {
  try {
    const { errors, cleaned } = validateRsvpInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0], errors });
    }

    const saved = await withTransaction(async (txQuery) => {
      let guestId = null;

      if (cleaned.guestCode) {
        const matchedRow = await findGuestRowByIdentifier(txQuery, cleaned.guestCode);
        if (matchedRow) {
          guestId = matchedRow.id;
          await txQuery(
            `UPDATE guests
             SET attendance_status = $1,
                 confirmed_count = $2,
                 updated_at = NOW()
             WHERE id = $3`,
            [
              cleaned.attendance,
              cleaned.attendance === 'attending' ? cleaned.attendeesCount : 0,
              guestId,
            ]
          );
        }
      }

      const insertRes = await txQuery(
        `INSERT INTO rsvp_responses (
          guest_id, respondent_name, attendance, attendees_count, message
        ) VALUES ($1, $2, $3, $4, $5)
        RETURNING id, respondent_name, attendance, attendees_count, message, submitted_at`,
        [
          guestId,
          cleaned.respondentName,
          cleaned.attendance,
          cleaned.attendeesCount,
          cleaned.message,
        ]
      );

      return insertRes.rows[0];
    });

    return res.status(201).json({
      rsvp: {
        id: `rsvp-${saved.id}`,
        name: saved.respondent_name,
        attendance: saved.attendance === 'not_attending' ? 'declining' : 'attending',
        guests: Number(saved.attendees_count || 0),
        message: saved.message || '',
        createdAt: saved.submitted_at,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// ============================================================================
// 3. Protected Admin CMS Endpoints
// ============================================================================

app.get('/api/admin/groups', requireAdminAuth, async (_req, res, next) => {
  try {
    const result = await query(
      'SELECT id, slug, name_km, name_en, sort_order FROM guest_groups ORDER BY sort_order ASC'
    );
    res.json({
      groups: result.rows.map((g) => ({
        id: g.id,
        slug: g.slug,
        nameKm: g.name_km,
        nameEn: g.name_en,
        sortOrder: g.sort_order,
      })),
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/admin/dashboard', requireAdminAuth, async (_req, res, next) => {
  try {
    const statsRes = await query(`
      SELECT
        COUNT(*)::int AS total_invitations,
        COALESCE(SUM(invited_count), 0)::int AS total_invited_people,
        COALESCE(SUM(
          CASE
            WHEN attendance_status = 'not_attending' THEN 0
            WHEN attendance_status = 'attending' AND confirmed_count > 0 THEN confirmed_count
            ELSE invited_count
          END
        ), 0)::int AS total_expected_attendees,
        COUNT(*) FILTER (WHERE invitation_status = 'sent')::int AS invitations_sent,
        COUNT(*) FILTER (WHERE invitation_status = 'pending')::int AS pending_invitations,
        COUNT(*) FILTER (WHERE attendance_status = 'attending')::int AS confirmed_attending,
        COALESCE(SUM(
          CASE
            WHEN attendance_status = 'attending' THEN
              CASE WHEN confirmed_count > 0 THEN confirmed_count ELSE invited_count END
            ELSE 0
          END
        ), 0)::int AS confirmed_attending_people,
        COUNT(*) FILTER (WHERE attendance_status = 'not_attending')::int AS not_attending,
        COUNT(*) FILTER (WHERE attendance_status = 'pending')::int AS awaiting_rsvp
      FROM guests
    `);

    const checkinStatsRes = await query(`
      SELECT
        COUNT(*)::int AS checked_in_invitations,
        COALESCE(SUM(checked_in_count), 0)::int AS total_checked_in_guests
      FROM guest_checkins
    `);

    const groupStatsRes = await query(`
      SELECT
        gg.slug,
        gg.name_km,
        gg.name_en,
        COUNT(g.id)::int AS invitations_count,
        COALESCE(SUM(g.invited_count), 0)::int AS invited_people
      FROM guest_groups gg
      LEFT JOIN guests g ON g.group_id = gg.id
      GROUP BY gg.id, gg.slug, gg.name_km, gg.name_en, gg.sort_order
      ORDER BY gg.sort_order ASC
    `);

    const recentRsvpsRes = await query(`
      SELECT
        r.id,
        r.respondent_name,
        r.attendance,
        r.attendees_count,
        r.message,
        r.submitted_at,
        g.guest_code
      FROM rsvp_responses r
      LEFT JOIN guests g ON g.id = r.guest_id
      ORDER BY r.submitted_at DESC
      LIMIT 6
    `);

    const recentCheckinsRes = await query(`
      SELECT
        gc.id,
        gc.checked_in_count,
        gc.checked_in_by,
        gc.checked_in_at,
        g.guest_code,
        g.full_name,
        gg.name_km AS group_name_km
      FROM guest_checkins gc
      JOIN guests g ON g.id = gc.guest_id
      JOIN guest_groups gg ON gg.id = g.group_id
      ORDER BY gc.checked_in_at DESC
      LIMIT 6
    `);

    const s = statsRes.rows[0] || {};
    const c = checkinStatsRes.rows[0] || {};

    res.json({
      summary: {
        totalInvitations: s.total_invitations || 0,
        totalInvitedPeople: s.total_invited_people || 0,
        totalExpectedAttendees: s.total_expected_attendees || 0,
        invitationsSent: s.invitations_sent || 0,
        pendingInvitations: s.pending_invitations || 0,
        confirmedAttending: s.confirmed_attending || 0,
        confirmedAttendingPeople: s.confirmed_attending_people || 0,
        notAttending: s.not_attending || 0,
        awaitingRsvp: s.awaiting_rsvp || 0,
        checkedInInvitations: c.checked_in_invitations || 0,
        totalCheckedInGuests: c.total_checked_in_guests || 0,
      },
      groupBreakdown: groupStatsRes.rows.map((r) => ({
        slug: r.slug,
        nameKm: r.name_km,
        nameEn: r.name_en,
        invitationsCount: r.invitations_count,
        invitedPeople: r.invited_people,
      })),
      recentRsvps: recentRsvpsRes.rows.map((r) => ({
        id: r.id,
        name: r.respondent_name,
        guestCode: r.guest_code || null,
        attendance: r.attendance,
        attendeesCount: Number(r.attendees_count || 0),
        message: r.message || '',
        submittedAt: r.submitted_at,
      })),
      recentCheckins: recentCheckinsRes.rows.map((r) => ({
        id: r.id,
        guestCode: r.guest_code,
        fullName: r.full_name,
        groupNameKm: r.group_name_km,
        checkedInCount: Number(r.checked_in_count || 1),
        checkedInBy: r.checked_in_by,
        checkedInAt: r.checked_in_at,
      })),
      db: getDatabaseEngineInfo(),
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/admin/guests', requireAdminAuth, async (req, res, next) => {
  try {
    const { search = '', invitationStatus = '', groupSlug = '', attendanceStatus = '' } = req.query;
    const conditions = [];
    const params = [];

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      params.push(`%${trimmedSearch}%`);
      const idx = params.length;
      conditions.push(
        `(g.full_name ILIKE $${idx} OR g.phone ILIKE $${idx} OR g.guest_code ILIKE $${idx} OR g.notes ILIKE $${idx})`
      );
    }

    if (invitationStatus && invitationStatus !== 'all') {
      params.push(String(invitationStatus).trim().toLowerCase());
      conditions.push(`g.invitation_status = $${params.length}`);
    }

    if (groupSlug && groupSlug !== 'all') {
      params.push(String(groupSlug).trim().toLowerCase());
      conditions.push(`gg.slug = $${params.length}`);
    }

    if (attendanceStatus && attendanceStatus !== 'all') {
      params.push(String(attendanceStatus).trim().toLowerCase());
      conditions.push(`g.attendance_status = $${params.length}`);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `${GUEST_SELECT_SQL} ${whereSql} ORDER BY g.created_at DESC, g.id DESC`,
      params
    );

    res.json({
      guests: result.rows.map(mapGuestRow),
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/admin/guests', requireAdminAuth, async (req, res, next) => {
  try {
    const { errors, cleaned } = validateGuestInput(req.body, { partial: false });
    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0], errors });
    }

    const createdId = await withTransaction(async (txQuery) => {
      const groupId = await resolveGroupId(txQuery, cleaned);
      const guestCode = cleaned.guestCode || (await generateUniqueGuestCode(txQuery));

      const dupCode = await txQuery(
        'SELECT id FROM guests WHERE UPPER(guest_code) = $1 LIMIT 1',
        [guestCode.toUpperCase()]
      );
      if (dupCode.rows[0]) {
        const err = new Error(`លេខកូដភ្ញៀវ ${guestCode} មានរួចហើយ។`);
        err.statusCode = 409;
        throw err;
      }

      const confirmedCount =
        cleaned.attendanceStatus === 'attending'
          ? cleaned.confirmedCount > 0
            ? cleaned.confirmedCount
            : cleaned.invitedCount
          : 0;

      const ins = await txQuery(
        `INSERT INTO guests (
          guest_code, full_name, phone, group_id, invited_count,
          invitation_status, attendance_status, confirmed_count, notes
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id`,
        [
          guestCode,
          cleaned.fullName,
          cleaned.phone,
          groupId,
          cleaned.invitedCount,
          cleaned.invitationStatus,
          cleaned.attendanceStatus,
          confirmedCount,
          cleaned.notes,
        ]
      );
      return ins.rows[0].id;
    });

    const fullRow = await query(`${GUEST_SELECT_SQL} WHERE g.id = $1`, [createdId]);
    return res.status(201).json({ guest: mapGuestRow(fullRow.rows[0]) });
  } catch (err) {
    return next(err);
  }
});

app.put('/api/admin/guests/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const guestId = Number(req.params.id);
    if (!Number.isInteger(guestId) || guestId < 1) {
      return res.status(400).json({ error: 'លេខសម្គាល់ភ្ញៀវមិនត្រឹមត្រូវ។' });
    }

    const { errors, cleaned } = validateGuestInput(req.body, { partial: false });
    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0], errors });
    }

    await withTransaction(async (txQuery) => {
      const existing = await txQuery('SELECT id, guest_code FROM guests WHERE id = $1', [guestId]);
      if (!existing.rows[0]) {
        const err = new Error('រកមិនឃើញព័ត៌មានភ្ញៀវនេះទេ។');
        err.statusCode = 404;
        throw err;
      }

      const groupId = await resolveGroupId(txQuery, cleaned);
      const nextCode = cleaned.guestCode || existing.rows[0].guest_code;

      const dupCode = await txQuery(
        'SELECT id FROM guests WHERE UPPER(guest_code) = $1 AND id <> $2 LIMIT 1',
        [nextCode.toUpperCase(), guestId]
      );
      if (dupCode.rows[0]) {
        const err = new Error(`លេខកូដភ្ញៀវ ${nextCode} ត្រូវបានប្រើប្រាស់រួចហើយ។`);
        err.statusCode = 409;
        throw err;
      }

      const confirmedCount =
        cleaned.attendanceStatus === 'attending'
          ? cleaned.confirmedCount > 0
            ? cleaned.confirmedCount
            : cleaned.invitedCount
          : 0;

      await txQuery(
        `UPDATE guests
         SET guest_code = $1,
             full_name = $2,
             phone = $3,
             group_id = $4,
             invited_count = $5,
             invitation_status = $6,
             attendance_status = $7,
             confirmed_count = $8,
             notes = $9,
             updated_at = NOW()
         WHERE id = $10`,
        [
          nextCode,
          cleaned.fullName,
          cleaned.phone,
          groupId,
          cleaned.invitedCount,
          cleaned.invitationStatus,
          cleaned.attendanceStatus,
          confirmedCount,
          cleaned.notes,
          guestId,
        ]
      );
    });

    const fullRow = await query(`${GUEST_SELECT_SQL} WHERE g.id = $1`, [guestId]);
    return res.json({ guest: mapGuestRow(fullRow.rows[0]) });
  } catch (err) {
    return next(err);
  }
});

app.patch('/api/admin/guests/:id/invitation-status', requireAdminAuth, async (req, res, next) => {
  try {
    const guestId = Number(req.params.id);
    const status = String(req.body?.invitationStatus || '').trim().toLowerCase();
    if (!Number.isInteger(guestId) || (status !== 'pending' && status !== 'sent')) {
      return res.status(400).json({ error: 'ស្ថានភាពធៀបអញ្ជើញមិនត្រឹមត្រូវ។' });
    }

    const updated = await query(
      `UPDATE guests
       SET invitation_status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id`,
      [status, guestId]
    );
    if (!updated.rows[0]) {
      return res.status(404).json({ error: 'រកមិនឃើញភ្ញៀវនេះទេ។' });
    }

    const fullRow = await query(`${GUEST_SELECT_SQL} WHERE g.id = $1`, [guestId]);
    return res.json({ guest: mapGuestRow(fullRow.rows[0]) });
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/admin/guests/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const guestId = Number(req.params.id);
    if (!Number.isInteger(guestId) || guestId < 1) {
      return res.status(400).json({ error: 'លេខសម្គាល់ភ្ញៀវមិនត្រឹមត្រូវ។' });
    }

    const del = await query('DELETE FROM guests WHERE id = $1 RETURNING id', [guestId]);
    if (!del.rows[0]) {
      return res.status(404).json({ error: 'រកមិនឃើញភ្ញៀវនេះទេ។' });
    }

    return res.json({ deletedId: guestId });
  } catch (err) {
    return next(err);
  }
});

// Bulk CSV / Excel Import with Validation & Duplicate Detection
app.post('/api/admin/guests/import', requireAdminAuth, async (req, res, next) => {
  try {
    const { rows = [], dryRun = false, skipDuplicates = true } = req.body || {};
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: 'មិនមានទិន្នន័យភ្ញៀវសម្រាប់នាំចូលទេ។' });
    }
    if (rows.length > 2000) {
      return res.status(400).json({ error: 'អាចនាំចូលបានច្រើនបំផុត ២០០០ ជួរក្នុងមួយលើក។' });
    }

    const existingGuestsRes = await query(
      `SELECT g.id, g.guest_code, g.full_name, g.phone, g.group_id, gg.slug AS group_slug
       FROM guests g
       JOIN guest_groups gg ON gg.id = g.group_id`
    );
    const groupsRes = await query('SELECT id, slug, name_km, name_en FROM guest_groups');

    const groupLookup = new Map();
    let defaultGroupId = 1;
    for (const g of groupsRes.rows) {
      if (g.slug === 'others') defaultGroupId = g.id;
      groupLookup.set(g.slug.toLowerCase(), g);
      groupLookup.set(g.name_en.toLowerCase(), g);
      groupLookup.set(g.name_km.trim(), g);
    }

    const existingCodes = new Set();
    const existingPhones = new Set();
    const existingNameGroup = new Set();

    for (const eg of existingGuestsRes.rows) {
      existingCodes.add(String(eg.guest_code).toUpperCase());
      const pKey = normalizePhoneKey(eg.phone);
      if (pKey.length >= 6) existingPhones.add(pKey);
      existingNameGroup.add(`${normalizeNameKey(eg.full_name)}|${eg.group_id}`);
    }

    const seenCodes = new Set();
    const seenPhones = new Set();
    const seenNameGroup = new Set();

    const validRows = [];
    const duplicateRows = [];
    const invalidRows = [];

    rows.forEach((rawRow, index) => {
      const rowNumber = index + 2;
      const rawGroup = String(rawRow.groupSlug ?? rawRow.group ?? 'others').trim();
      const matchedGroup =
        groupLookup.get(rawGroup.toLowerCase()) ||
        groupLookup.get(rawGroup) ||
        groupsRes.rows.find((g) => g.id === defaultGroupId);

      const candidateInput = {
        guestCode: rawRow.guestCode || undefined,
        fullName: rawRow.fullName,
        phone: rawRow.phone ?? '',
        groupId: matchedGroup?.id || defaultGroupId,
        invitedCount:
          rawRow.invitedCount !== undefined && rawRow.invitedCount !== ''
            ? Number(rawRow.invitedCount)
            : 2,
        invitationStatus:
          String(rawRow.invitationStatus || 'pending').toLowerCase() === 'sent'
            ? 'sent'
            : 'pending',
        attendanceStatus: ['attending', 'not_attending'].includes(
          String(rawRow.attendanceStatus || '').toLowerCase()
        )
          ? String(rawRow.attendanceStatus).toLowerCase()
          : 'pending',
        notes: rawRow.notes ?? '',
      };

      const { errors, cleaned } = validateGuestInput(candidateInput, { partial: false });
      if (errors.length > 0) {
        invalidRows.push({
          rowNumber,
          fullName: rawRow.fullName || '',
          phone: rawRow.phone || '',
          reason: errors.join(' '),
        });
        return;
      }

      const codeUpper = cleaned.guestCode ? cleaned.guestCode.toUpperCase() : null;
      const phoneKey = normalizePhoneKey(cleaned.phone);
      const nameGroupKey = `${normalizeNameKey(cleaned.fullName)}|${cleaned.groupId}`;

      let duplicateReason = null;
      if (codeUpper && (existingCodes.has(codeUpper) || seenCodes.has(codeUpper))) {
        duplicateReason = `ជាន់លេខកូដភ្ញៀវ (${codeUpper})`;
      } else if (phoneKey.length >= 6 && (existingPhones.has(phoneKey) || seenPhones.has(phoneKey))) {
        duplicateReason = `ជាន់លេខទូរស័ព្ទ (${cleaned.phone})`;
      } else if (existingNameGroup.has(nameGroupKey) || seenNameGroup.has(nameGroupKey)) {
        duplicateReason = `ជាន់ឈ្មោះភ្ញៀវក្នុងក្រុមតែមួយ (${cleaned.fullName})`;
      }

      const enriched = {
        rowNumber,
        ...cleaned,
        groupNameKm: matchedGroup?.name_km || 'ផ្សេងៗ',
      };

      if (duplicateReason) {
        duplicateRows.push({ ...enriched, reason: duplicateReason });
        if (skipDuplicates) {
          return;
        }
      }

      if (codeUpper) seenCodes.add(codeUpper);
      if (phoneKey.length >= 6) seenPhones.add(phoneKey);
      seenNameGroup.add(nameGroupKey);
      validRows.push(enriched);
    });

    if (dryRun) {
      return res.json({
        dryRun: true,
        validCount: validRows.length,
        duplicateCount: duplicateRows.length,
        invalidCount: invalidRows.length,
        validRows: validRows.slice(0, 100),
        duplicateRows,
        invalidRows,
      });
    }

    let importedCount = 0;
    if (validRows.length > 0) {
      await withTransaction(async (txQuery) => {
        for (const item of validRows) {
          const code = item.guestCode || (await generateUniqueGuestCode(txQuery));
          const confirmedCount = item.attendanceStatus === 'attending' ? item.invitedCount : 0;
          await txQuery(
            `INSERT INTO guests (
              guest_code, full_name, phone, group_id, invited_count,
              invitation_status, attendance_status, confirmed_count, notes
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
              code,
              item.fullName,
              item.phone,
              item.groupId,
              item.invitedCount,
              item.invitationStatus,
              item.attendanceStatus,
              confirmedCount,
              item.notes,
            ]
          );
          importedCount += 1;
        }
      });
    }

    return res.status(201).json({
      dryRun: false,
      importedCount,
      duplicateCount: duplicateRows.length,
      invalidCount: invalidRows.length,
      duplicateRows,
      invalidRows,
    });
  } catch (err) {
    return next(err);
  }
});

// ============================================================================
// 4. RSVP Management Endpoints
// ============================================================================

app.get('/api/admin/rsvps', requireAdminAuth, async (req, res, next) => {
  try {
    const { attendance = '', search = '' } = req.query;
    const conditions = [];
    const params = [];

    if (attendance && attendance !== 'all') {
      params.push(String(attendance).trim().toLowerCase());
      conditions.push(`r.attendance = $${params.length}`);
    }

    const q = String(search).trim();
    if (q) {
      params.push(`%${q}%`);
      const idx = params.length;
      conditions.push(
        `(r.respondent_name ILIKE $${idx} OR r.message ILIKE $${idx} OR COALESCE(g.guest_code, '') ILIKE $${idx})`
      );
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rowsRes = await query(
      `SELECT
        r.id,
        r.guest_id,
        r.respondent_name,
        r.attendance,
        r.attendees_count,
        r.message,
        r.submitted_at,
        g.guest_code,
        g.phone,
        gg.name_km AS group_name_km
       FROM rsvp_responses r
       LEFT JOIN guests g ON g.id = r.guest_id
       LEFT JOIN guest_groups gg ON gg.id = g.group_id
       ${whereSql}
       ORDER BY r.submitted_at DESC`,
      params
    );

    res.json({
      rsvps: rowsRes.rows.map((r) => ({
        id: r.id,
        guestId: r.guest_id,
        guestCode: r.guest_code || null,
        respondentName: r.respondent_name,
        phone: r.phone || '',
        groupNameKm: r.group_name_km || 'ភ្ញៀវទូទៅ',
        attendance: r.attendance,
        attendeesCount: Number(r.attendees_count || 0),
        message: r.message || '',
        submittedAt: r.submitted_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/admin/rsvps/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'លេខសម្គាល់ RSVP មិនត្រឹមត្រូវ។' });
    }
    await query('DELETE FROM rsvp_responses WHERE id = $1', [id]);
    return res.json({ deletedId: id });
  } catch (err) {
    return next(err);
  }
});

// ============================================================================
// 5. Wedding Day QR Check-in System Endpoints
// ============================================================================

app.get('/api/admin/checkins', requireAdminAuth, async (_req, res, next) => {
  try {
    const statsRes = await query(`
      SELECT
        (SELECT COUNT(*)::int FROM guests) AS total_invitations,
        (SELECT COALESCE(SUM(invited_count), 0)::int FROM guests) AS total_invited_people,
        COUNT(gc.id)::int AS checked_in_invitations,
        COALESCE(SUM(gc.checked_in_count), 0)::int AS total_checked_in_guests
      FROM guest_checkins gc
    `);

    const listRes = await query(`
      SELECT
        gc.id,
        gc.guest_id,
        gc.checked_in_count,
        gc.checked_in_by,
        gc.checked_in_at,
        g.guest_code,
        g.full_name,
        g.phone,
        g.invited_count,
        g.notes,
        gg.name_km AS group_name_km
      FROM guest_checkins gc
      JOIN guests g ON g.id = gc.guest_id
      JOIN guest_groups gg ON gg.id = g.group_id
      ORDER BY gc.checked_in_at DESC
    `);

    const st = statsRes.rows[0] || {};
    res.json({
      stats: {
        totalInvitations: st.total_invitations || 0,
        totalInvitedPeople: st.total_invited_people || 0,
        checkedInInvitations: st.checked_in_invitations || 0,
        totalCheckedInGuests: st.total_checked_in_guests || 0,
      },
      checkins: listRes.rows.map((r) => ({
        id: r.id,
        guestId: r.guest_id,
        guestCode: r.guest_code,
        fullName: r.full_name,
        phone: r.phone || '',
        groupNameKm: r.group_name_km,
        invitedCount: Number(r.invited_count),
        checkedInCount: Number(r.checked_in_count),
        notes: r.notes || '',
        checkedInBy: r.checked_in_by,
        checkedInAt: r.checked_in_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/admin/checkins/lookup', requireAdminAuth, async (req, res, next) => {
  try {
    const raw = String(req.query.q || '').trim();
    if (!raw) {
      return res.json({ exactGuest: null, matches: [] });
    }

    const exactRow = await findGuestRowByIdentifier(query, raw);
    if (exactRow) {
      const exactGuest = mapGuestRow(exactRow);
      return res.json({ exactGuest, matches: [exactGuest] });
    }

    const searchNormalized = raw.replace(/-+/g, ' ').trim();
    const searchRes = await query(
      `${GUEST_SELECT_SQL}
       WHERE g.full_name ILIKE $1 OR g.phone ILIKE $1 OR g.guest_code ILIKE $1
       ORDER BY g.full_name ASC
       LIMIT 12`,
      [`%${searchNormalized}%`]
    );

    return res.json({
      exactGuest: null,
      matches: searchRes.rows.map(mapGuestRow),
    });
  } catch (err) {
    return next(err);
  }
});

app.post('/api/admin/checkins', requireAdminAuth, async (req, res, next) => {
  try {
    const { guestId, guestCode, checkedInCount, checkedInBy = 'អ្នកទទួលភ្ញៀវ' } = req.body || {};

    let targetRow = null;
    if (guestId) {
      const byId = await query(`${GUEST_SELECT_SQL} WHERE g.id = $1 LIMIT 1`, [Number(guestId)]);
      targetRow = byId.rows[0];
    } else if (guestCode) {
      targetRow = await findGuestRowByIdentifier(query, guestCode);
    }

    if (!targetRow) {
      return res.status(404).json({ error: 'រកមិនឃើញព័ត៌មានភ្ញៀវកិត្តិយសនេះទេ។' });
    }

    if (targetRow.checkin_id) {
      return res.status(409).json({
        duplicate: true,
        error: `ភ្ញៀវ "${targetRow.full_name}" (${targetRow.guest_code}) បាន Check-in រួចហើយ!`,
        guest: mapGuestRow(targetRow),
      });
    }

    const arrivedCount =
      checkedInCount !== undefined && Number(checkedInCount) >= 1
        ? Math.min(30, Math.floor(Number(checkedInCount)))
        : Number(targetRow.confirmed_count) > 0
          ? Number(targetRow.confirmed_count)
          : Number(targetRow.invited_count);

    await query(
      `INSERT INTO guest_checkins (guest_id, checked_in_count, checked_in_by)
       VALUES ($1, $2, $3)`,
      [targetRow.id, arrivedCount, String(checkedInBy).trim() || 'អ្នកទទួលភ្ញៀវ']
    );

    const updatedRes = await query(`${GUEST_SELECT_SQL} WHERE g.id = $1`, [targetRow.id]);
    const totalsRes = await query(`
      SELECT
        COUNT(*)::int AS checked_in_invitations,
        COALESCE(SUM(checked_in_count), 0)::int AS total_checked_in_guests
      FROM guest_checkins
    `);

    return res.status(201).json({
      guest: mapGuestRow(updatedRes.rows[0]),
      totals: {
        checkedInInvitations: totalsRes.rows[0]?.checked_in_invitations || 0,
        totalCheckedInGuests: totalsRes.rows[0]?.total_checked_in_guests || 0,
      },
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        duplicate: true,
        error: 'ភ្ញៀវនេះបាន Check-in រួចហើយ!',
      });
    }
    return next(err);
  }
});

app.delete('/api/admin/checkins/:guestId', requireAdminAuth, async (req, res, next) => {
  try {
    const guestId = Number(req.params.guestId);
    await query('DELETE FROM guest_checkins WHERE guest_id = $1', [guestId]);
    res.json({ undoneGuestId: guestId });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 6. Production Static Serving & SPA Fallback
// ============================================================================

if (!process.env.VERCEL && fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get(/^\/(?!api).*/, (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// Global JSON Error Handler
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'មានបញ្ហាបច្ចេកទេសនៅលើម៉ាស៊ីនមេ (Internal Server Error)',
  });
});

export { app };

export async function startServer(customPort = PORT) {
  const info = await initDatabase();
  return new Promise((resolve, reject) => {
    const server = app.listen(customPort, '0.0.0.0', () => {
      console.log(
        `[Royal Khmer Wedding API] Listening on http://127.0.0.1:${customPort} (DB: ${info.engineType})`
      );
      resolve(server);
    });
    server.on('error', reject);
  });
}

if (process.env.SKIP_AUTO_LISTEN !== '1' && !process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('[Fatal] Failed to initialize database:', err);
    process.exit(1);
  });
}
