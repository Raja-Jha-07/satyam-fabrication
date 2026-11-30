import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(scryptCallback);
export const hashToken = (token) => createHash('sha256').update(token).digest('hex');
export async function passwordHash(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scrypt(password, salt, 64);
  return `${salt}:${hash.toString('hex')}`;
}
export async function verifyPassword(password, stored) {
  const [salt, expected] = stored.split(':');
  const actual = await scrypt(password, salt, 64);
  return timingSafeEqual(Buffer.from(expected, 'hex'), actual);
}
export async function setAdmin(db, email, password) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 14 || password.length > 128)
    throw new Error('Use a valid email and a password with 14–128 characters.');
  const normalized = email.toLowerCase().trim();
  db.prepare(
    'INSERT INTO admins VALUES(?,?) ON CONFLICT(email) DO UPDATE SET password_hash=excluded.password_hash',
  ).run(normalized, await passwordHash(password));
  db.prepare('DELETE FROM sessions WHERE email=?').run(normalized);
}
export function createSession(db, email) {
  const token = randomBytes(32).toString('hex'),
    csrf = randomBytes(32).toString('hex');
  const expires = Date.now() + 8 * 60 * 60 * 1000;
  db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now());
  db.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(hashToken(token), email, csrf, expires);
  return { token, csrf, expires, email };
}
export function readSession(db, req) {
  const token = req.headers.cookie
    ?.split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith('sf_session='))
    ?.slice(11);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const session = db
    .prepare('SELECT * FROM sessions WHERE token_hash=? AND expires>?')
    .get(hashToken(token), Date.now());
  return session || null;
}
