import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeIndonesianPhone } from './phone.js';

test('normalizes pasted WhatsApp Indonesia numbers to local 08 format', () => {
  assert.equal(normalizeIndonesianPhone('+62 851-123-4567'), '08511234567');
  assert.equal(normalizeIndonesianPhone('0062 851 123 4567'), '08511234567');
  assert.equal(normalizeIndonesianPhone('0851-123-4567'), '08511234567');
});
