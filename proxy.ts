import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ROUTES, PUBLIC_ROUTES, AUTH_KEYS } from './constants';

function safeCallback(raw: string | null): string {
  if (!raw) return ROUTES.DASHBOARD;
  if (!raw.startsWith('/') || raw.startsWith('//')) return ROUTES.DASHBOARD;
  return raw;
}

// Bypass d'authentification ACTIVÉ PAR DÉFAUT : on court-circuite le garde
// d'auth et on laisse passer toutes les routes ('/' redirige directement vers
// le dashboard, sans passer par la page de login).
// Pour réactiver l'authentification, définir NEXT_PUBLIC_DISABLE_AUTH=false.
const AUTH_DISABLED = process.env.NEXT_PUBLIC_DISABLE_AUTH !== 'false';

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (AUTH_DISABLED) {
    if (pathname === ROUTES.HOME) {
      return NextResponse.redirect(new URL(ROUTES.DASHBOARD, request.url));
    }
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_KEYS.TOKEN)?.value;
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname as any);

  if (pathname === ROUTES.HOME) {
    const target = token ? ROUTES.DASHBOARD : ROUTES.LOGIN;
    return NextResponse.redirect(new URL(target, request.url));
  }

  if (token && isPublicRoute) {
    const target = safeCallback(searchParams.get('callbackUrl'));
    return NextResponse.redirect(new URL(target, request.url));
  }

  if (!token && !isPublicRoute) {
    const loginUrl = new URL(ROUTES.LOGIN, request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|api|favicon\\.ico|.*\\..*).*)',
  ],
};
