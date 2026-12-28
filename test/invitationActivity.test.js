import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import express from 'express';
import pg from 'pg';
import { encodeGuestToken } from '../server/guestToken.js';

test('personalized invitation activity and private history', async (t) => {
  // Exercise the production SQL against an isolated, pre-existing database.
  const db = new PGlite('memory://');
  t.after(() => db.close());
  const schema = await readFile(new URL('../server/schema.sql', import.meta.url), 'utf8');
  await db.exec(schema.split('CREATE TABLE IF NOT EXISTS invitation_events')[0]);
  await db.exec(`
    INSERT INTO guest_groups (slug, name_km, name_en) VALUES ('friends', 'Test', 'Friends');
    INSERT INTO guests (guest_code, full_name, group_id) VALUES
      ('KMW-1111', 'Guest A', 1), ('KMW-1112', 'Guest B', 1);
  `);

  process.env.VERCEL = '1';
  process.env.DATABASE_URL = 'postgres://localhost:1/test';
  process.env.ADMIN_PASSWORD = randomBytes(16).toString('hex');
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  t.mock.method(pg.Pool.prototype, 'query', async (sql, params) => {
    return params ? db.query(sql, params) : (await db.exec(sql)).at(-1);
  });
  const { invitationActivity } = await import('../server/invitationActivity.js');
  const { authenticateAdminPassword } = await import('../server/auth.js');
  const app = express().use(express.json()).use('/api', invitationActivity);
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const endpoint = origin + '/api/public/guests/' + encodeGuestToken('KMW-1111') + '/activity';
  const report = origin + '/api/admin/activity';
  const history = report + '/1?type=visit';
  const session = authenticateAdminPassword(process.env.ADMIN_PASSWORD);
  const admin = { headers: { Authorization: 'Bearer ' + session.token } };

  async function record(type, agent, eventKey = randomBytes(16).toString('hex')) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': agent },
      body: JSON.stringify({ type, eventKey }),
    });
    return response.status;
  }

  assert.equal((await fetch(report)).status, 401);
  assert.equal((await fetch(history)).status, 401);
  const key = randomBytes(16).toString('hex');
  assert.equal(await record('visit', 'Android Mobile', key), 204);
  assert.equal(await record('visit', 'Android Mobile', key), 204);
  assert.equal(await record('visit', 'TelegramBot'), 204);
  assert.equal(await record('open', 'iPad'), 204);
  assert.equal(await record('other', 'Mobile'), 400);
  assert.equal(await record('visit', 'Mobile', 'bad-key'), 400);
  const { guests } = await (await fetch(report, admin)).json();
  assert.equal(guests[0].visit.count, 1);
  assert.equal(guests[0].visit.device, 'phone');
  assert.equal(guests[0].open.count, 1);
  assert.equal(guests[0].open.device, 'tablet');
  assert.equal(guests[1].visit.count, 0);
  assert.equal(guests[1].open.count, 0);

  for (let i = 0; i < 20; i++) await record('visit', 'Windows');
  const first = await (await fetch(history, admin)).json();
  const last = await (await fetch(history + '&before=' + first.next, admin)).json();
  assert.equal(first.events.length, 20);
  assert.equal(first.events[0].device, 'desktop');
  assert.equal(last.events.length, 1);
  assert.equal(last.events[0].device, 'phone');
  assert.equal(last.events[0].recordedAt, guests[0].visit.lastAt);
  assert.equal(last.next, null);
  await db.exec('DELETE FROM guests WHERE id = 1');
  assert.equal((await db.query('SELECT id FROM invitation_events')).rows.length, 0);
});
