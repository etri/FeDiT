import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure:
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === 'true'
      : process.env.NODE_ENV === 'production',
  path: '/',
};

const SESSION_MAX_AGE = 30 * 24 * 60 * 60;

export const UPSTREAM_TIMEOUT_MS = 30_000;

export function bffUrl(path: string) {
  const base = process.env.UNION_TWIN_BFF_URL;
  if (!base) throw new Error('UNION_TWIN_BFF_URL is not set');
  return `${base}/api${path}`;
}

export async function setSessionCookie(sessionToken: string) {
  const cookieStore = await cookies();
  cookieStore.set('session', sessionToken, {
    ...COOKIE_OPTIONS,
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete('session');
}

export async function getSessionToken() {
  const cookieStore = await cookies();
  return cookieStore.get('session')?.value;
}

export async function isSessionValid(sessionToken: string) {
  try {
    const res = await fetch(bffUrl('/auth/me'), {
      headers: { Authorization: `Bearer ${sessionToken}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function requireSession(): Promise<NextResponse | null> {
  const sessionToken = await getSessionToken();
  if (sessionToken && (await isSessionValid(sessionToken))) return null;

  return NextResponse.json(
    { data: null, error: { statusCode: 401, message: 'Unauthorized' } },
    { status: 401 },
  );
}
