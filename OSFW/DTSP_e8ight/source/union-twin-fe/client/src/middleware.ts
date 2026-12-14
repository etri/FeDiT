import { NextResponse } from 'next/server';

import { isSessionValid } from '@/lib/auth-cookies';

import type { NextRequest } from 'next/server';

const AUTH_ROUTES = ['/signin', '/signup'];
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function guardApiRequest(request: NextRequest): NextResponse {
  if (SAFE_METHODS.has(request.method)) return NextResponse.next();
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: { message: 'Origin mismatch' } },
      { status: 403 },
    );
  }
  return NextResponse.next();
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    return guardApiRequest(request);
  }

  const sessionToken = request.cookies.get('session')?.value;
  const onAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  if (sessionToken && onAuthRoute) {
    if (await isSessionValid(sessionToken)) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    const response = NextResponse.next();
    response.cookies.delete('session');
    return response;
  }

  if (!sessionToken && !onAuthRoute) {
    return NextResponse.redirect(new URL('/signin', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
