import { NextResponse } from 'next/server';

import { bffUrl } from '@/lib/auth-cookies';

import type { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const forwardedFor = request.headers.get('x-forwarded-for');

  const res = await fetch(bffUrl('/auth/register'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(forwardedFor ? { 'X-Forwarded-For': forwardedFor } : {}),
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    return NextResponse.json(await res.json(), { status: res.status });
  }

  return NextResponse.json({ data: null });
}
