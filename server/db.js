// import fs from 'node:fs';
// import os from 'node:os';
// import path from 'node:path';
// import { fileURLToPath } from 'node:url';
// import pg from 'pg';
// import { PGlite } from '@electric-sql/pglite';

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const { Pool, Client } = pg;

// let engineType = 'uninitialized';
// let pgPool = null;
// let pgliteInstance = null;
// let initPromise = null;

// const FALLBACK_SCHEMA_SQL = `
// CREATE TABLE IF NOT EXISTS guest_groups (
//   id SERIAL PRIMARY KEY,
//   slug VARCHAR(40) UNIQUE NOT NULL,
//   name_km VARCHAR(120) NOT NULL,
//   name_en VARCHAR(120) NOT NULL,
//   sort_order INTEGER NOT NULL DEFAULT 0
// );
// CREATE TABLE IF NOT EXISTS guests (
//   id SERIAL PRIMARY KEY,
//   guest_code VARCHAR(32) UNIQUE NOT NULL,
//   full_name VARCHAR(200) NOT NULL,
//   phone VARCHAR(50) NOT NULL DEFAULT '',
//   group_id INTEGER NOT NULL REFERENCES guest_groups(id) ON DELETE RESTRICT,
//   invited_count INTEGER NOT NULL DEFAULT 2 CHECK (invited_count >= 1 AND invited_count <= 30),
//   invitation_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (invitation_status IN ('pending', 'sent')),
//   attendance_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (attendance_status IN ('pending', 'attending', 'not_attending')),
//   confirmed_count INTEGER NOT NULL DEFAULT 0 CHECK (confirmed_count >= 0 AND confirmed_count <= 30),
//   notes TEXT NOT NULL DEFAULT '',
//   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
//   updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
// );
// CREATE TABLE IF NOT EXISTS rsvp_responses (
//   id SERIAL PRIMARY KEY,
//   guest_id INTEGER REFERENCES guests(id) ON DELETE SET NULL,
//   respondent_name VARCHAR(200) NOT NULL,
//   attendance VARCHAR(20) NOT NULL CHECK (attendance IN ('attending', 'not_attending')),
//   attendees_count INTEGER NOT NULL DEFAULT 0 CHECK (attendees_count >= 0 AND attendees_count <= 30),
//   message TEXT NOT NULL DEFAULT '',
//   submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
// );
// CREATE TABLE IF NOT EXISTS guest_checkins (
//   id SERIAL PRIMARY KEY,
//   guest_id INTEGER UNIQUE NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
//   checked_in_count INTEGER NOT NULL DEFAULT 1 CHECK (checked_in_count >= 1 AND checked_in_count <= 30),
//   checked_in_by VARCHAR(100) NOT NULL DEFAULT 'អ្នកគ្រប់គ្រង',
//   checked_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
// );
// CREATE INDEX IF NOT EXISTS idx_guests_code ON guests(guest_code);
// CREATE INDEX IF NOT EXISTS idx_guests_group_id ON guests(group_id);
// CREATE INDEX IF NOT EXISTS idx_guests_inv_status ON guests(invitation_status);
// CREATE INDEX IF NOT EXISTS idx_guests_att_status ON guests(attendance_status);
// CREATE INDEX IF NOT EXISTS idx_rsvp_guest_id ON rsvp_responses(guest_id);
// CREATE INDEX IF NOT EXISTS idx_rsvp_submitted_at ON rsvp_responses(submitted_at DESC);
// CREATE INDEX IF NOT EXISTS idx_checkins_at ON guest_checkins(checked_in_at DESC);
// `;

// const DEFAULT_GROUPS = [
//   { slug: 'groom_family', nameKm: 'គ្រួសារខាងកូនប្រុស', nameEn: "Groom's Family", sortOrder: 1 },
//   { slug: 'bride_family', nameKm: 'គ្រួសារខាងកូនស្រី', nameEn: "Bride's Family", sortOrder: 2 },
//   { slug: 'friends', nameKm: 'មិត្តភក្តិ', nameEn: 'Friends', sortOrder: 3 },
//   { slug: 'colleagues', nameKm: 'មិត្តរួមការងារ', nameEn: 'Colleagues', sortOrder: 4 },
//   { slug: 'relatives', nameKm: 'សាច់ញាតិ', nameEn: 'Relatives', sortOrder: 5 },
//   { slug: 'others', nameKm: 'ផ្សេងៗ', nameEn: 'Others', sortOrder: 6 },
// ];

// const INITIAL_SAMPLE_GUESTS = [
//   {
//     code: 'KMW-1001',
//     name: 'ឯកឧត្តម សុខ សុវណ្ណារ៉ា និង លោកជំទាវ',
//     phone: '012 888 168',
//     groupSlug: 'groom_family',
//     invitedCount: 2,
//     invitationStatus: 'sent',
//     attendanceStatus: 'attending',
//     confirmedCount: 2,
//     notes: 'ភ្ញៀវកិត្តិយសជាន់ខ្ពស់ (តុ VIP ទី១)',
//   },
//   {
//     code: 'KMW-1002',
//     name: 'លោកឧកញ៉ា ចាន់ វិបុល និង លោកជំទាវ',
//     phone: '017 999 288',
//     groupSlug: 'bride_family',
//     invitedCount: 2,
//     invitationStatus: 'sent',
//     attendanceStatus: 'attending',
//     confirmedCount: 2,
//     notes: 'តុ VIP ទី២',
//   },
//   {
//     code: 'KMW-1003',
//     name: 'លោក សម្បត្តិ និង ភរិយា',
//     phone: '010 456 789',
//     groupSlug: 'friends',
//     invitedCount: 2,
//     invitationStatus: 'sent',
//     attendanceStatus: 'attending',
//     confirmedCount: 2,
//     notes: 'មិត្តភក្តិសាកលវិទ្យាល័យ',
//   },
//   {
//     code: 'KMW-1004',
//     name: 'កញ្ញា លីនដា មុន្នីរ័ត្ន',
//     phone: '096 234 5678',
//     groupSlug: 'colleagues',
//     invitedCount: 1,
//     invitationStatus: 'sent',
//     attendanceStatus: 'pending',
//     confirmedCount: 0,
//     notes: 'ក្រុមការងារផ្នែកបច្ចេកទេស',
//   },
//   {
//     code: 'KMW-1005',
//     name: 'លោក ហេង ពិសិដ្ឋ និង គ្រួសារ',
//     phone: '011 334 455',
//     groupSlug: 'relatives',
//     invitedCount: 4,
//     invitationStatus: 'pending',
//     attendanceStatus: 'pending',
//     confirmedCount: 0,
//     notes: 'សាច់ញាតិខាងភ្នំពេញ',
//   },
//   {
//     code: 'KMW-1006',
//     name: 'លោក ប៊ុនណា វិរៈ',
//     phone: '089 776 655',
//     groupSlug: 'friends',
//     invitedCount: 1,
//     invitationStatus: 'sent',
//     attendanceStatus: 'not_attending',
//     confirmedCount: 0,
//     notes: 'ជាប់បេសកកម្មនៅក្រៅប្រទេស',
//   },
// ];

// function buildPgConfig(rawConnectionString) {
//   const parsed = new URL(rawConnectionString);
//   const host = parsed.hostname.toLowerCase();
//   const isLocal = host === '127.0.0.1' || host === 'localhost' || host === '::1';
//   const sslMode = (parsed.searchParams.get('sslmode') || '').toLowerCase();
//   const disableSsl = sslMode === 'disable';

//   // Avoid pg v8 strict sslmode verification issues on managed cloud Postgres (Neon, Supabase, Vercel)
//   if (!isLocal && !disableSsl) {
//     parsed.searchParams.delete('sslmode');
//   }

//   return {
//     connectionString: parsed.toString(),
//     ssl: isLocal || disableSsl ? false : { rejectUnauthorized: false },
//     connectionTimeoutMillis: isLocal ? 6000 : 25000,
//     max: process.env.VERCEL ? 3 : 10,
//     idleTimeoutMillis: process.env.VERCEL ? 10000 : 30000,
//   };
// }

// async function execRawSql(sql) {
//   if (engineType === 'pg') {
//     await pgPool.query(sql);
//   } else {
//     await pgliteInstance.exec(sql);
//   }
// }

// async function executeQueryInternal(text, params = []) {
//   if (engineType === 'pg') {
//     const res = await pgPool.query(text, params);
//     return {
//       rows: res.rows,
//       rowCount: res.rowCount ?? res.rows.length,
//     };
//   }
//   const res = await pgliteInstance.query(text, params);
//   return {
//     rows: res.rows,
//     rowCount: res.affectedRows ?? res.rows.length,
//   };
// }

// export async function query(text, params = []) {
//   await initDatabase();
//   return executeQueryInternal(text, params);
// }

// export async function withTransaction(callback) {
//   await initDatabase();
//   if (engineType === 'pg') {
//     const client = await pgPool.connect();
//     try {
//       await client.query('BEGIN');
//       const txQuery = async (text, params = []) => {
//         const res = await client.query(text, params);
//         return { rows: res.rows, rowCount: res.rowCount ?? res.rows.length };
//       };
//       const result = await callback(txQuery);
//       await client.query('COMMIT');
//       return result;
//     } catch (err) {
//       await client.query('ROLLBACK');
//       throw err;
//     } finally {
//       client.release();
//     }
//   }

//   return pgliteInstance.transaction(async (tx) => {
//     const txQuery = async (text, params = []) => {
//       const res = await tx.query(text, params);
//       return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
//     };
//     return callback(txQuery);
//   });
// }

// async function ensurePostgresDatabaseExists(connectionString) {
//   const url = new URL(connectionString);
//   const host = url.hostname.toLowerCase();
//   const isLocal = host === '127.0.0.1' || host === 'localhost' || host === '::1';
//   if (!isLocal) return;

//   const dbName = decodeURIComponent(url.pathname.replace(/^\//, ''));
//   if (!dbName || !/^[a-zA-Z0-9_-]+$/.test(dbName)) return;

//   const adminUrl = new URL(connectionString);
//   adminUrl.pathname = '/postgres';

//   const adminClient = new Client(buildPgConfig(adminUrl.toString()));
//   await adminClient.connect();
//   try {
//     const check = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
//     if (check.rows.length === 0) {
//       await adminClient.query(`CREATE DATABASE "${dbName}"`);
//       console.log(`[DB] Automatically created PostgreSQL database "${dbName}".`);
//     }
//   } finally {
//     await adminClient.end();
//   }
// }

// async function seedInitialData() {
//   const groupCountRes = await executeQueryInternal(
//     'SELECT COUNT(*)::int AS total FROM guest_groups'
//   );
//   if (groupCountRes.rows[0].total < DEFAULT_GROUPS.length) {
//     for (const g of DEFAULT_GROUPS) {
//       await executeQueryInternal(
//         `INSERT INTO guest_groups (slug, name_km, name_en, sort_order)
//          VALUES ($1, $2, $3, $4)
//          ON CONFLICT (slug) DO UPDATE
//          SET name_km = EXCLUDED.name_km,
//              name_en = EXCLUDED.name_en,
//              sort_order = EXCLUDED.sort_order`,
//         [g.slug, g.nameKm, g.nameEn, g.sortOrder]
//       );
//     }
//   }

//   const existingCount = await executeQueryInternal('SELECT COUNT(*)::int AS total FROM guests');
//   if (existingCount.rows[0].total > 0) {
//     return;
//   }

//   const groupRows = await executeQueryInternal('SELECT id, slug FROM guest_groups');
//   const groupMap = new Map(groupRows.rows.map((r) => [r.slug, r.id]));

//   for (const item of INITIAL_SAMPLE_GUESTS) {
//     const groupId = groupMap.get(item.groupSlug) || groupMap.get('others');
//     await executeQueryInternal(
//       `INSERT INTO guests (
//         guest_code, full_name, phone, group_id, invited_count,
//         invitation_status, attendance_status, confirmed_count, notes
//       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
//       [
//         item.code,
//         item.name,
//         item.phone,
//         groupId,
//         item.invitedCount,
//         item.invitationStatus,
//         item.attendanceStatus,
//         item.confirmedCount,
//         item.notes,
//       ]
//     );
//   }

//   const sambath = await executeQueryInternal(
//     'SELECT id, full_name FROM guests WHERE guest_code = $1',
//     ['KMW-1003']
//   );
//   const sovannara = await executeQueryInternal(
//     'SELECT id, full_name FROM guests WHERE guest_code = $1',
//     ['KMW-1001']
//   );
//   const virak = await executeQueryInternal(
//     'SELECT id, full_name FROM guests WHERE guest_code = $1',
//     ['KMW-1006']
//   );

//   if (sovannara.rows[0]) {
//     await executeQueryInternal(
//       `INSERT INTO rsvp_responses (guest_id, respondent_name, attendance, attendees_count, message)
//        VALUES ($1, $2, 'attending', 2, $3)`,
//       [
//         sovannara.rows[0].id,
//         sovannara.rows[0].full_name,
//         'សូមប្រសិទ្ធពរជ័យ សិរីសួស្តី ជ័យមង្គល ដល់ ឈាវវៃ និង កញ្ជនា ឲ្យមានសុភមង្គលជារៀងរហូត!',
//       ]
//     );
//   }

//   if (sambath.rows[0]) {
//     await executeQueryInternal(
//       `INSERT INTO rsvp_responses (guest_id, respondent_name, attendance, attendees_count, message)
//        VALUES ($1, $2, 'attending', 2, $3)`,
//       [
//         sambath.rows[0].id,
//         sambath.rows[0].full_name,
//         'សូមជូនពរគូស្វាមីភរិយាថ្មី មានសុភមង្គល ស្រឡាញ់គ្នាដល់ចាស់កោងខ្នង!',
//       ]
//     );
//   }

//   if (virak.rows[0]) {
//     await executeQueryInternal(
//       `INSERT INTO rsvp_responses (guest_id, respondent_name, attendance, attendees_count, message)
//        VALUES ($1, $2, 'not_attending', 0, $3)`,
//       [
//         virak.rows[0].id,
//         virak.rows[0].full_name,
//         'សូមអធ្យាស្រ័យដែលមិនអាចចូលរួមបាន សូមជូនពរឲ្យគូស្វាមីភរិយាថ្មីជួបតែសុភមង្គល និងជោគជ័យគ្រប់ភារកិច្ច!',
//       ]
//     );
//   }
// }

// export async function initDatabase() {
//   if (initPromise) return initPromise;

//   initPromise = (async () => {
//     const schemaPath = path.join(__dirname, 'schema.sql');
//     const schemaSql = fs.existsSync(schemaPath)
//       ? fs.readFileSync(schemaPath, 'utf8')
//       : FALLBACK_SCHEMA_SQL;

//     const connectionString = (
//       process.env.DATABASE_URL ||
//       process.env.POSTGRES_URL ||
//       process.env.POSTGRES_PRISMA_URL ||
//       ''
//     ).trim();

//     if (connectionString) {
//       try {
//         let pool = new Pool(buildPgConfig(connectionString));
//         try {
//           await pool.query('SELECT 1');
//         } catch (err) {
//           if (err.code === '3D000') {
//             await pool.end().catch(() => {});
//             await ensurePostgresDatabaseExists(connectionString);
//             pool = new Pool(buildPgConfig(connectionString));
//             await pool.query('SELECT 1');
//           } else {
//             throw err;
//           }
//         }
//         pgPool = pool;
//         engineType = 'pg';
//         console.log('[DB] Connected to PostgreSQL server via DATABASE_URL.');
//       } catch (err) {
//         console.warn(
//           `[DB] Could not connect via DATABASE_URL (${err.message}). Falling back to embedded PostgreSQL (PGlite)...`
//         );
//       }
//     }

//     if (engineType !== 'pg') {
//       // On Vercel Serverless (/var/task is read-only), write temporary fallback DB to os.tmpdir()
//       const dataDir = process.env.VERCEL
//         ? path.join(os.tmpdir(), 'royal_khmer_wedding_pgdata')
//         : path.join(__dirname, 'data', 'pgdata');
//       fs.mkdirSync(dataDir, { recursive: true });
//       pgliteInstance = new PGlite(dataDir);
//       await pgliteInstance.waitReady;
//       engineType = 'pglite';
//       console.log(`[DB] Initialized PostgreSQL engine (PGlite) at ${dataDir}`);
//     }

//     await execRawSql(schemaSql);
//     await seedInitialData();
//     return { engineType };
//   })();

//   return initPromise;
// }

// export function getDatabaseEngineInfo() {
//   if (engineType === 'pg') {
//     return {
//       engine: 'pg',
//       labelKm: 'PostgreSQL Server (Cloud / External)',
//     };
//   }
//   if (process.env.VERCEL) {
//     return {
//       engine: 'pglite-tmp',
//       labelKm: 'បណ្ដោះអាសន្ន (សូមកំណត់ DATABASE_URL លើ Vercel)',
//     };
//   }
//   return {
//     engine: 'pglite',
//     labelKm: 'PostgreSQL (Persistent Local Engine)',
//   };
// }
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { PGlite } from '@electric-sql/pglite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool, Client } = pg;

let engineType = 'uninitialized';
let pgPool = null;
let pgliteInstance = null;
let initPromise = null;

const FALLBACK_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS guest_groups (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(40) UNIQUE NOT NULL,
  name_km VARCHAR(120) NOT NULL,
  name_en VARCHAR(120) NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS guests (
  id SERIAL PRIMARY KEY,
  guest_code VARCHAR(32) UNIQUE NOT NULL,
  full_name VARCHAR(200) NOT NULL,
  phone VARCHAR(50) NOT NULL DEFAULT '',
  group_id INTEGER NOT NULL REFERENCES guest_groups(id) ON DELETE RESTRICT,
  invited_count INTEGER NOT NULL DEFAULT 2 CHECK (invited_count >= 1 AND invited_count <= 30),
  invitation_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (invitation_status IN ('pending', 'sent')),
  attendance_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (attendance_status IN ('pending', 'attending', 'not_attending')),
  confirmed_count INTEGER NOT NULL DEFAULT 0 CHECK (confirmed_count >= 0 AND confirmed_count <= 30),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS rsvp_responses (
  id SERIAL PRIMARY KEY,
  guest_id INTEGER REFERENCES guests(id) ON DELETE SET NULL,
  respondent_name VARCHAR(200) NOT NULL,
  attendance VARCHAR(20) NOT NULL CHECK (attendance IN ('attending', 'not_attending')),
  attendees_count INTEGER NOT NULL DEFAULT 0 CHECK (attendees_count >= 0 AND attendees_count <= 30),
  message TEXT NOT NULL DEFAULT '',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS guest_checkins (
  id SERIAL PRIMARY KEY,
  guest_id INTEGER UNIQUE NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  checked_in_count INTEGER NOT NULL DEFAULT 1 CHECK (checked_in_count >= 1 AND checked_in_count <= 30),
  checked_in_by VARCHAR(100) NOT NULL DEFAULT 'អ្នកគ្រប់គ្រង',
  checked_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_guests_code ON guests(guest_code);
CREATE INDEX IF NOT EXISTS idx_guests_group_id ON guests(group_id);
CREATE INDEX IF NOT EXISTS idx_guests_inv_status ON guests(invitation_status);
CREATE INDEX IF NOT EXISTS idx_guests_att_status ON guests(attendance_status);
CREATE INDEX IF NOT EXISTS idx_rsvp_guest_id ON rsvp_responses(guest_id);
CREATE INDEX IF NOT EXISTS idx_rsvp_submitted_at ON rsvp_responses(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_checkins_at ON guest_checkins(checked_in_at DESC);

CREATE TABLE IF NOT EXISTS invitation_events (
  id SERIAL PRIMARY KEY,
  event_key UUID NOT NULL UNIQUE,
  guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  event_type VARCHAR(8) NOT NULL CHECK (event_type IN ('visit', 'open')),
  device_type VARCHAR(10) NOT NULL CHECK (device_type IN ('phone', 'tablet', 'desktop', 'other')),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_invitation_events_guest_type
  ON invitation_events(guest_id, event_type, id DESC);

ALTER TABLE invitation_events
  ADD COLUMN IF NOT EXISTS device_model VARCHAR(64),
  ADD COLUMN IF NOT EXISTS device_os VARCHAR(32);
`;

const DEFAULT_GROUPS = [
  { slug: 'groom_family', nameKm: 'គ្រួសារខាងកូនប្រុស', nameEn: "Groom's Family", sortOrder: 1 },
  { slug: 'bride_family', nameKm: 'គ្រួសារខាងកូនស្រី', nameEn: "Bride's Family", sortOrder: 2 },
  { slug: 'friends', nameKm: 'មិត្តភក្តិ', nameEn: 'Friends', sortOrder: 3 },
  { slug: 'colleagues', nameKm: 'មិត្តរួមការងារ', nameEn: 'Colleagues', sortOrder: 4 },
  { slug: 'relatives', nameKm: 'សាច់ញាតិ', nameEn: 'Relatives', sortOrder: 5 },
  { slug: 'others', nameKm: 'ផ្សេងៗ', nameEn: 'Others', sortOrder: 6 },
];

const INITIAL_SAMPLE_GUESTS = [
  {
    code: 'KMW-1001',
    name: 'ឯកឧត្តម សុខ សុវណ្ណារ៉ា និង លោកជំទាវ',
    phone: '012 888 168',
    groupSlug: 'groom_family',
    invitedCount: 2,
    invitationStatus: 'sent',
    attendanceStatus: 'attending',
    confirmedCount: 2,
    notes: 'ភ្ញៀវកិត្តិយសជាន់ខ្ពស់ (តុ VIP ទី១)',
  },
  {
    code: 'KMW-1002',
    name: 'លោកឧកញ៉ា ចាន់ វិបុល និង លោកជំទាវ',
    phone: '017 999 288',
    groupSlug: 'bride_family',
    invitedCount: 2,
    invitationStatus: 'sent',
    attendanceStatus: 'attending',
    confirmedCount: 2,
    notes: 'តុ VIP ទី២',
  },
  {
    code: 'KMW-1003',
    name: 'លោក សម្បត្តិ និង ភរិយា',
    phone: '010 456 789',
    groupSlug: 'friends',
    invitedCount: 2,
    invitationStatus: 'sent',
    attendanceStatus: 'attending',
    confirmedCount: 2,
    notes: 'មិត្តភក្តិសាកលវិទ្យាល័យ',
  },
  {
    code: 'KMW-1004',
    name: 'កញ្ញា លីនដា មុន្នីរ័ត្ន',
    phone: '096 234 5678',
    groupSlug: 'colleagues',
    invitedCount: 1,
    invitationStatus: 'sent',
    attendanceStatus: 'pending',
    confirmedCount: 0,
    notes: 'ក្រុមការងារផ្នែកបច្ចេកទេស',
  },
  {
    code: 'KMW-1005',
    name: 'លោក ហេង ពិសិដ្ឋ និង គ្រួសារ',
    phone: '011 334 455',
    groupSlug: 'relatives',
    invitedCount: 4,
    invitationStatus: 'pending',
    attendanceStatus: 'pending',
    confirmedCount: 0,
    notes: 'សាច់ញាតិខាងភ្នំពេញ',
  },
  {
    code: 'KMW-1006',
    name: 'លោក ប៊ុនណា វិរៈ',
    phone: '089 776 655',
    groupSlug: 'friends',
    invitedCount: 1,
    invitationStatus: 'sent',
    attendanceStatus: 'not_attending',
    confirmedCount: 0,
    notes: 'ជាប់បេសកកម្មនៅក្រៅប្រទេស',
  },
];

function buildPgConfig(rawConnectionString) {
  const parsed = new URL(rawConnectionString);
  const host = parsed.hostname.toLowerCase();
  const isLocal = host === '127.0.0.1' || host === 'localhost' || host === '::1';
  const sslMode = (parsed.searchParams.get('sslmode') || '').toLowerCase();
  const disableSsl = sslMode === 'disable';

  if (!isLocal && !disableSsl) {
    parsed.searchParams.delete('sslmode');
  }

  return {
    connectionString: parsed.toString(),
    ssl: isLocal || disableSsl ? false : { rejectUnauthorized: false },
    connectionTimeoutMillis: isLocal ? 6000 : 25000,
    max: process.env.VERCEL ? 3 : 10,
    idleTimeoutMillis: process.env.VERCEL ? 10000 : 30000,
  };
}

async function execRawSql(sql) {
  if (engineType === 'pg') {
    await pgPool.query(sql);
  } else {
    await pgliteInstance.exec(sql);
  }
}

async function executeQueryInternal(text, params = []) {
  if (engineType === 'pg') {
    const res = await pgPool.query(text, params);
    return {
      rows: res.rows,
      rowCount: res.rowCount ?? res.rows.length,
    };
  }

  const res = await pgliteInstance.query(text, params);
  return {
    rows: res.rows,
    rowCount: res.affectedRows ?? res.rows.length,
  };
}

export async function query(text, params = []) {
  await initDatabase();
  return executeQueryInternal(text, params);
}

export async function withTransaction(callback) {
  await initDatabase();

  if (engineType === 'pg') {
    const client = await pgPool.connect();

    try {
      await client.query('BEGIN');

      const txQuery = async (text, params = []) => {
        const res = await client.query(text, params);
        return {
          rows: res.rows,
          rowCount: res.rowCount ?? res.rows.length,
        };
      };

      const result = await callback(txQuery);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  return pgliteInstance.transaction(async (tx) => {
    const txQuery = async (text, params = []) => {
      const res = await tx.query(text, params);
      return {
        rows: res.rows,
        rowCount: res.affectedRows ?? res.rows.length,
      };
    };

    return callback(txQuery);
  });
}

async function ensurePostgresDatabaseExists(connectionString) {
  const url = new URL(connectionString);
  const host = url.hostname.toLowerCase();
  const isLocal = host === '127.0.0.1' || host === 'localhost' || host === '::1';

  if (!isLocal) return;

  const dbName = decodeURIComponent(url.pathname.replace(/^\//, ''));

  if (!dbName || !/^[a-zA-Z0-9_-]+$/.test(dbName)) return;

  const adminUrl = new URL(connectionString);
  adminUrl.pathname = '/postgres';

  const adminClient = new Client(buildPgConfig(adminUrl.toString()));

  await adminClient.connect();

  try {
    const check = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName]
    );

    if (check.rows.length === 0) {
      await adminClient.query(`CREATE DATABASE "${dbName}"`);
      console.log(`[DB] Automatically created PostgreSQL database "${dbName}".`);
    }
  } finally {
    await adminClient.end();
  }
}
async function seedInitialData() {
  const groupCountRes = await executeQueryInternal(
    'SELECT COUNT(*)::int AS total FROM guest_groups'
  );

  if (groupCountRes.rows[0].total < DEFAULT_GROUPS.length) {
    for (const g of DEFAULT_GROUPS) {
      await executeQueryInternal(
        `INSERT INTO guest_groups (slug, name_km, name_en, sort_order)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (slug) DO UPDATE
         SET name_km = EXCLUDED.name_km,
             name_en = EXCLUDED.name_en,
             sort_order = EXCLUDED.sort_order`,
        [g.slug, g.nameKm, g.nameEn, g.sortOrder]
      );
    }
  }

  const existingCount = await executeQueryInternal(
    'SELECT COUNT(*)::int AS total FROM guests'
  );

  if (existingCount.rows[0].total > 0) {
    return;
  }

  const groupRows = await executeQueryInternal(
    'SELECT id, slug FROM guest_groups'
  );

  const groupMap = new Map(groupRows.rows.map((r) => [r.slug, r.id]));

  for (const item of INITIAL_SAMPLE_GUESTS) {
    const groupId = groupMap.get(item.groupSlug) || groupMap.get('others');

    await executeQueryInternal(
      `INSERT INTO guests (
        guest_code, full_name, phone, group_id, invited_count,
        invitation_status, attendance_status, confirmed_count, notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        item.code,
        item.name,
        item.phone,
        groupId,
        item.invitedCount,
        item.invitationStatus,
        item.attendanceStatus,
        item.confirmedCount,
        item.notes,
      ]
    );
  }

  const sambath = await executeQueryInternal(
    'SELECT id, full_name FROM guests WHERE guest_code = $1',
    ['KMW-1003']
  );

  const sovannara = await executeQueryInternal(
    'SELECT id, full_name FROM guests WHERE guest_code = $1',
    ['KMW-1001']
  );

  const virak = await executeQueryInternal(
    'SELECT id, full_name FROM guests WHERE guest_code = $1',
    ['KMW-1006']
  );

  if (sovannara.rows[0]) {
    await executeQueryInternal(
      `INSERT INTO rsvp_responses (
        guest_id, respondent_name, attendance, attendees_count, message
      ) VALUES ($1, $2, 'attending', 2, $3)`,
      [
        sovannara.rows[0].id,
        sovannara.rows[0].full_name,
        'សូមប្រសិទ្ធពរជ័យ សិរីសួស្តី ជ័យមង្គល ដល់ ឈាវវៃ និង កញ្ជនា ឲ្យមានសុភមង្គលជារៀងរហូត!',
      ]
    );
  }

  if (sambath.rows[0]) {
    await executeQueryInternal(
      `INSERT INTO rsvp_responses (
        guest_id, respondent_name, attendance, attendees_count, message
      ) VALUES ($1, $2, 'attending', 2, $3)`,
      [
        sambath.rows[0].id,
        sambath.rows[0].full_name,
        'សូមជូនពរគូស្វាមីភរិយាថ្មី មានសុភមង្គល ស្រឡាញ់គ្នាដល់ចាស់កោងខ្នង!',
      ]
    );
  }

  if (virak.rows[0]) {
    await executeQueryInternal(
      `INSERT INTO rsvp_responses (
        guest_id, respondent_name, attendance, attendees_count, message
      ) VALUES ($1, $2, 'not_attending', 0, $3)`,
      [
        virak.rows[0].id,
        virak.rows[0].full_name,
        'សូមអធ្យាស្រ័យដែលមិនអាចចូលរួមបាន សូមជូនពរឲ្យគូស្វាមីភរិយាថ្មីជួបតែសុភមង្គល និងជោគជ័យគ្រប់ភារកិច្ច!',
      ]
    );
  }
}

function databaseUrl() {
  return (process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || '').trim();
}

function getVercelPool() {
  if (pgPool) return pgPool;
  const connectionString = databaseUrl();
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL is required on Vercel. Add it in Project Settings > Environment Variables.'
    );
  }
  pgPool = new Pool(buildPgConfig(connectionString));
  engineType = 'pg';
  return pgPool;
}

// An existing production database can serve the invitation in one round trip.
// Missing tables or new columns trigger schema setup and one retry.
export async function queryPublicGuest(text, params) {
  if (process.env.VERCEL && !initPromise) {
    try {
      return await getVercelPool().query(text, params);
    } catch (error) {
      if (error.code !== '42P01' && error.code !== '42703') throw error;
    }
  }
  return query(text, params);
}

export async function initDatabase() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const schemaPath = path.join(__dirname, 'schema.sql');

    const schemaSql = fs.existsSync(schemaPath)
      ? fs.readFileSync(schemaPath, 'utf8')
      : FALLBACK_SCHEMA_SQL;

    const connectionString = databaseUrl();
    if (process.env.VERCEL) {
      getVercelPool();
    } else if (connectionString) {
      let pool;

      try {
        pool = new Pool(buildPgConfig(connectionString));

        try {
          await pool.query('SELECT 1');
        } catch (err) {
          if (err.code === '3D000') {
            await pool.end().catch(() => {});

            await ensurePostgresDatabaseExists(connectionString);

            pool = new Pool(buildPgConfig(connectionString));
            await pool.query('SELECT 1');
          } else {
            throw err;
          }
        }

        pgPool = pool;
        engineType = 'pg';

        console.log(
          '[DB] Connected to PostgreSQL successfully via DATABASE_URL.'
        );
      } catch (err) {
        if (pool) {
          await pool.end().catch(() => {});
        }

        console.error('[DB] PostgreSQL connection failed:', err.message);

        throw new Error(
          `DATABASE_URL was provided but PostgreSQL connection failed: ${err.message}`
        );
      }
    }

    // PGlite is only a local development fallback when DATABASE_URL is absent.
    if (engineType !== 'pg') {
      const dataDir = path.join(__dirname, 'data', 'pgdata');

      fs.mkdirSync(dataDir, { recursive: true });

      pgliteInstance = new PGlite(dataDir);
      await pgliteInstance.waitReady;

      engineType = 'pglite';

      console.log(`[DB] Initialized local PGlite database at ${dataDir}`);
    }

    await execRawSql(schemaSql);
    await seedInitialData();
    await syncIdSequences();

    return { engineType };
  })().catch((err) => {
    // Allow the next request to retry (e.g. Neon cold start / brief network error)
    initPromise = null;
    throw err;
  });

  return initPromise;
}

// Keeps SERIAL id counters ahead of existing rows (e.g. after importing data with explicit ids)
async function syncIdSequences() {
  const tables = ['guest_groups', 'guests', 'rsvp_responses', 'guest_checkins'];
  for (const table of tables) {
    await executeQueryInternal(
      `SELECT setval(
         pg_get_serial_sequence('${table}', 'id'),
         GREATEST((SELECT COALESCE(MAX(id), 0) FROM ${table}), 1),
         (SELECT COUNT(*) > 0 FROM ${table})
       )
       WHERE (SELECT COALESCE(MAX(id), 0) FROM ${table}) >= (
         SELECT CASE WHEN is_called THEN last_value + 1 ELSE last_value END
         FROM ${table}_id_seq
       )`
    );
  }
}

export function getDatabaseEngineInfo() {
  if (engineType === 'pg') {
    return {
      engine: 'pg',
      labelKm: 'PostgreSQL Server (Cloud / External)',
    };
  }

  if (process.env.VERCEL) {
    return {
      engine: 'pglite-tmp',
      labelKm: 'បណ្ដោះអាសន្ន (សូមកំណត់ DATABASE_URL លើ Vercel)',
    };
  }

  return {
    engine: 'pglite',
    labelKm: 'PostgreSQL (Persistent Local Engine)',
  };
}
