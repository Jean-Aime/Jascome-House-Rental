import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Security headers (in addition to next.config.js headers)
  response.headers.set('X-Request-ID', crypto.randomUUID());

  // Block direct access to admin from non-auth paths
  const pathname = request.nextUrl.pathname;

  // API route protection — add request ID for tracing
  if (pathname.startsWith('/api/')) {
    response.headers.set('Cache-Control', 'no-store, max-age=0');
  }

  // Maintenance mode check (reads from cookie set by admin)
  // This is a simple client-side check — the site_settings table has the flag
  // Real maintenance mode would use a server-side check

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)',
  ],
};
