import 'server-only';
import { createHash, randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE = 'melmii_bidder';

export interface Bidder {
  /** Hash of the private cookie id; safe to store and broadcast. */
  key: string;
  label: string;
}

export function labelFor(key: string): string {
  const digits = (parseInt(key.slice(0, 8), 16) % 9000) + 1000;
  return `Оролцогч №${digits}`;
}

function toBidder(secretId: string): Bidder {
  const salt = process.env.BIDDER_SALT ?? 'melmii-demo';
  const key = createHash('sha256').update(`${salt}:${secretId}`).digest('hex');
  return { key, label: labelFor(key) };
}

/**
 * Anonymous bidder identity via an httpOnly cookie.
 * Production: replace with Supabase Auth (verified accounts) before real money is involved.
 */
export async function getBidder(): Promise<Bidder> {
  const store = await cookies();
  const existing = store.get(COOKIE)?.value;
  if (existing) return toBidder(existing);

  const secretId = randomUUID();
  store.set(COOKIE, secretId, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
  return toBidder(secretId);
}
