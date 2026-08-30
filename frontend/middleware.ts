import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const pathname = request.nextUrl.pathname;

  // Security headers (in addition to next.config.js headers)
  response.headers.set('X-Request-ID', crypto.randomUUID());

  // API route protection — add request ID for tracing
  if (pathname.startsWith('/api/')) {
    response.headers.set('Cache-Control', 'no-store, max-age=0');
  }

  // ─── Admin route protection ───
  // Check the role cookie set by AuthProvider. Non-admins are redirected
  // to /dashboard before the admin page even loads.
  if (pathname.startsWith('/admin')) {
    const roleCookie = request.cookies.get('rp-role')?.value;
    if (!roleCookie || roleCookie !== 'admin') {
      // Not an admin (or not logged in) — redirect to dashboard
      const url = request.nextUrl.clone();
      url.pathname = roleCookie ? '/dashboard' : '/login';
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)',
  ],
};
