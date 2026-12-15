import 'server-only';

import { redirect } from 'next/navigation';

import { getSessionToken, bffUrl } from '@/lib/auth-cookies';

export async function fetchBff(path: string, init: RequestInit = {}) {
  const sessionToken = await getSessionToken();
  if (!sessionToken) redirect('/signin');

  const res = await fetch(bffUrl(path), {
    cache: 'no-store',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionToken}`,
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  if (res.status === 401) redirect('/signin');
  return res;
}
