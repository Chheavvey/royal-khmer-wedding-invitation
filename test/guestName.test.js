import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatGuestName } from '../src/utils/guestName.js';

test('guest name digits follow the lettering, not the riel sign', () => {
  assert.equal(formatGuestName('ធីម 1500៛'), 'ធីម ១៥០០៛');
  assert.equal(formatGuestName('Team 1500៛'), 'Team 1500៛');
  assert.equal(formatGuestName('ធីម 001,500៛ + Team 2'), 'ធីម ០០១,៥០០៛ + Team 2');
  assert.equal(formatGuestName('Team 12 / ធីម 34567890'), 'Team 12 / ធីម ៣៤៥៦៧៨៩០');
  assert.equal(formatGuestName('1500៛ ធីម'), '១៥០០៛ ធីម');
  assert.equal(formatGuestName('ធីម ១៥០០៛'), 'ធីម ១៥០០៛');
  assert.equal(formatGuestName('1500៛'), '1500៛');
  assert.equal(formatGuestName(''), '');
});
