/**
 * Lightweight middleware: protect /dashboard/* by checking BetterAuth session cookie.
 * Real role check happens server-side inside the page (requireRole).
 */
import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "better-auth.session_token";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Only gate dashboard routes here. Auth API + public pages pass through.
  if (!pathname.startsWith("/dashboard")) return NextResponse.next();

  const hasSession =
    req.cookies.has(SESSION_COOKIE) || req.cookies.has("__Secure-" + SESSION_COOKIE);

  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/sign-in";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
