import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  // Support both development (better-auth.session_token) and production secure cookies
  const sessionToken = 
    request.cookies.get("better-auth.session_token") || 
    request.cookies.get("__Secure-better-auth.session_token");
    
  const { pathname } = request.nextUrl;

  // Protect /dashboard and /test paths: redirect to /login if not logged in
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/test")) {
    if (!sessionToken) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // Protect auth paths (/login, /register): redirect to /dashboard if already logged in
  if (pathname === "/login" || pathname === "/register") {
    if (sessionToken) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Apply proxy logic only to protected and auth-related routes
  matcher: ["/dashboard/:path*", "/test/:path*", "/login", "/register"],
};
