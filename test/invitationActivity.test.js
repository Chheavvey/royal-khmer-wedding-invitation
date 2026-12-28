import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import express from 'express';
import pg from 'pg';
import { getDeviceInfo } from '../server/deviceInfo.js';
import { encodeGuestToken } from '../server/guestToken.js';

const reducedAndroid = 'Mozilla/5.0 (Linux; Android 10; K) Chrome/126.0.0.0 Mobile Safari/537.36';

test('reports only available device details and ignores redacted or invalid values', () => {
  const android = { type: 'phone', model: null, os: 'Android' };
  assert.deepEqual(getDeviceInfo(reducedAndroid), android);
  assert.deepEqual(getDeviceInfo(reducedAndroid, false, { model: 'K', platformVersion: '' }), android);
  assert.deepEqual(getDeviceInfo(reducedAndroid, false, { model: '<script>', platformVersion: ['15'] }), android);
  assert.deepEqual(getDeviceInfo(reducedAndroid, false, { model: 'A'.repeat(500), platformVersion: '15-beta' }), android);
  assert.deepEqual(getDeviceInfo('Mozilla/5.0 (Linux; Android 13; SM-A546E Build/TP1A.1; wv) Mobile'),
    { type: 'phone', model: 'Samsung SM-A546E', os: 'Android 13' });
  assert.deepEqual(getDeviceInfo('Mozilla/5.0 (Linux; Android 10; Pixel 3) Mobile'),
    { type: 'phone', model: 'Google Pixel 3', os: 'Android 10' });
  assert.deepEqual(getDeviceInfo('Mozilla/5.0 (Android 14; Mobile; rv:123.0) Firefox/123.0'),
    { type: 'phone', model: null, os: 'Android 14' });
  assert.deepEqual(getDeviceInfo('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5_1 like Mac OS X) Mobile'),
    { type: 'phone', model: 'iPhone', os: 'iOS 17.5.1' });
  assert.deepEqual(getDeviceInfo('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) Version/26.0 Mobile/15E148 Safari/604.1'),
    { type: 'phone', model: 'iPhone', os: 'iOS' });
  assert.deepEqual(getDeviceInfo('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) Version/18.6 Mobile/15E148 Safari/604.1'),
    { type: 'phone', model: 'iPhone', os: 'iOS 18.6' });
  assert.deepEqual(getDeviceInfo('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Safari/605', true),
    { type: 'tablet', model: 'iPad', os: 'iPadOS' });
  assert.deepEqual(getDeviceInfo('Mozilla/5.0 (Windows NT 10.0)', false, { model: 'SM-XX' }),
    { type: 'desktop', model: null, os: null });
});

test('personalized invitation activity and private history', async (t) => {
  // Exercise the production SQL against an isolated, pre-existing database.
  const db = new PGlite('memory://');
  t.after(() => db.close());
  const schema = await readFile(new URL('../server/schema.sql', import.meta.url), 'utf8');
  await db.exec(schema.split('ALTER TABLE invitation_events')[0]);
  await db.exec(`
    INSERT INTO guest_groups (slug, name_km, name_en) VALUES ('friends', 'Test', 'Friends');
    INSERT INTO guests (guest_code, full_name, group_id) VALUES
      ('KMW-1111', 'Guest A', 1), ('KMW-1112', 'Guest B', 1);
    INSERT INTO invitation_events (guest_id, event_type, event_key, device_type)
      VALUES (1, 'visit', '00000000-0000-0000-0000-000000000001', 'phone');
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

  async function record(type, agent, eventKey = randomBytes(16).toString('hex'), hints) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': agent },
      body: JSON.stringify({ type, eventKey, hints }),
    });
    return response.status;
  }

  assert.equal((await fetch(report)).status, 401);
  assert.equal((await fetch(history)).status, 401);
  const key = randomBytes(16).toString('hex');
  assert.equal(await record('visit', reducedAndroid, key, { model: 'SM-S918B', platformVersion: '14.0.0' }), 204);
  assert.equal(await record('visit', 'Android Mobile', key), 204);
  assert.equal(await record('visit', 'TelegramBot'), 204);
  assert.equal(await record('open', 'Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X) Mobile'), 204);
  assert.equal(await record('other', 'Mobile'), 400);
  assert.equal(await record('visit', 'Mobile', 'bad-key'), 400);
  const { guests } = await (await fetch(report, admin)).json();
  assert.equal(guests[0].visit.count, 2);
  assert.equal(guests[0].visit.device, 'phone');
  assert.equal(guests[0].visit.model, 'Samsung SM-S918B');
  assert.equal(guests[0].visit.os, 'Android 14');
  assert.equal(guests[0].open.count, 1);
  assert.equal(guests[0].open.device, 'tablet');
  assert.equal(guests[0].open.model, 'iPad');
  assert.equal(guests[0].open.os, 'iPadOS 17.4');
  assert.equal(guests[1].visit.count, 0);
  assert.equal(guests[1].open.count, 0);

  for (let i = 0; i < 20; i++) await record('visit', 'Windows');
  const first = await (await fetch(history, admin)).json();
  const last = await (await fetch(history + '&before=' + first.next, admin)).json();
  assert.equal(first.events.length, 20);
  assert.equal(first.events[0].device, 'desktop');
  assert.equal(last.events.length, 2);
  assert.equal(last.events[0].device, 'phone');
  assert.equal(last.events[0].model, guests[0].visit.model);
  assert.equal(last.events[0].os, guests[0].visit.os);
  assert.equal(last.events[1].device, 'phone');
  assert.equal(last.events[1].model, null);
  assert.equal(last.events[1].os, null);
  assert.equal(last.events[0].recordedAt, guests[0].visit.lastAt);
  assert.equal(last.next, null);
  await db.exec('DELETE FROM guests WHERE id = 1');
  assert.equal((await db.query('SELECT id FROM invitation_events')).rows.length, 0);
});
