import { requireSession } from '@/lib/auth-cookies';
import { proxyToUpstream } from '@/lib/proxy-to-upstream';

import type { NextRequest } from 'next/server';

type RouteParams = { params: Promise<{ path: string[] }> };

async function handler(request: NextRequest, { params }: RouteParams) {
  const unauthorized = await requireSession();
  if (unauthorized) return unauthorized;

  const { path } = await params;
  return proxyToUpstream(request, process.env.FDT_SYNC_API_URL, [
    'fedit',
    ...path,
  ]);
}

export { handler as GET };
