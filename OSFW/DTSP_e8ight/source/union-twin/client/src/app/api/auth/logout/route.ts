import { NextResponse } from 'next/server';

import {
  clearSessionCookie,
  getSessionToken,
  bffUrl,
} from '@/lib/auth-cookies';

export async function POST() {
  const sessionToken = await getSessionToken();

  if (sessionToken) {
    try {
      const res = await fetch(bffUrl('/auth/logout'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (!res.ok) {
        console.warn('upstream logout failed', res.status);
      }
    } catch (e: unknown) {
      console.warn('upstream logout failed', e);
    }
  }

  await clearSessionCookie();

  return NextResponse.json({ data: null });
}
