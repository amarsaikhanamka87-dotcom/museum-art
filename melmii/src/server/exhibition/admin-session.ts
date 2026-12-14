import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE = 'melmii_admin';
const SESSION_HOURS = 12;

export type AdminMode = 'password' | 'open-dev' | 'disabled';

/**
 * With ADMIN_PASSWORD set, the admin needs a login. Without it the admin is open
 * during `next dev` only, and switched off in production.
 */
export function adminMode(): AdminMode {
  if (process.env.ADMIN_PASSWORD) return 'password';
  return process.env.NODE_ENV === 'development' ? 'open-dev' : 'disabled';
}

function sign(expiresAt: number): string {
  const secret = `${process.env.ADMIN_PASSWORD}:${process.env.BIDDER_SALT ?? 'melmii'}`;
  return createHmac('sha256', secret).update(`admin:${expiresAt}`).digest('hex');
}

function sameText(first: string, second: string): boolean {
  const a = Buffer.from(first);
  const b = Buffer.from(second);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function passwordMatches(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  return Boolean(expected) && sameText(password, expected ?? '');
}

export async function startSession(): Promise<void> {
  const expiresAt = Date.now() + SESSION_HOURS * 3600 * 1000;
  const store = await cookies();
  store.set(COOKIE, `${expiresAt}.${sign(expiresAt)}`, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const mode = adminMode();
  if (mode === 'open-dev') return true;
  if (mode === 'disabled') return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [expiry, signature] = value.split('.');
  const expiresAt = Number(expiry);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now() || !signature) return false;
  return sameText(signature, sign(expiresAt));
}

export const NOT_ALLOWED = { error: 'Админ эрхээр нэвтэрнэ үү.' };
