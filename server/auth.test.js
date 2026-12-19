import assert from 'node:assert/strict';
import test from 'node:test';

process.env.SESSION_SECRET = 'test-session-secret-with-more-than-32-bytes';

const { createSessionToken, verifySessionToken } = await import('./auth.js');

test('session tokens validate the signed user payload', () => {
  const token = createSessionToken({
    id: 'user-id',
    email: 'admin@example.invalid',
    role: 'admin'
  }, 1_800_000_000_000);

  assert.equal(verifySessionToken(token, 1_800_000_001_000)?.sub, 'user-id');
  assert.equal(verifySessionToken(`${token}tampered`, 1_800_000_001_000), null);
});

test('session tokens expire after their configured lifetime', () => {
  const issuedAt = 1_800_000_000_000;
  const token = createSessionToken({ id: 'user-id', role: 'employee' }, issuedAt);

  assert.equal(verifySessionToken(token, issuedAt + 8 * 60 * 60 * 1000), null);
});
