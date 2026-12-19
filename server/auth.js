import { createHmac, timingSafeEqual } from 'node:crypto';

const SESSION_TTL_SECONDS = 60 * 60 * 8;

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 bytes.');
  }
  return secret;
}

function sign(value, secret) {
  return createHmac('sha256', secret).update(value).digest('base64url');
}

export function createSessionToken(user, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({
    sub: user.id,
    email: user.email,
    role: user.role,
    employeeId: user.employeeId || null,
    name: user.name,
    avatar: user.avatar || null,
    exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS
  })).toString('base64url');

  return `${payload}.${sign(payload, getSecret())}`;
}

export function verifySessionToken(token, now = Date.now()) {
  if (typeof token !== 'string') return null;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return null;

  const expected = sign(payload, getSecret());
  const actualBytes = Buffer.from(signature);
  const expectedBytes = Buffer.from(expected);
  if (actualBytes.length !== expectedBytes.length || !timingSafeEqual(actualBytes, expectedBytes)) {
    return null;
  }

  try {
    const user = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!user.sub || !user.exp || user.exp <= Math.floor(now / 1000)) return null;
    return user;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE_NAME = 'hrms_session';
export const SESSION_TTL_SECONDS_VALUE = SESSION_TTL_SECONDS;
