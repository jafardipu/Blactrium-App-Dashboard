import { NextRequest, NextResponse } from "next/server";
import { jwtDecode } from "jwt-decode";
import { authRoutes } from "./utils/authRoutes";
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from "./utils/authCookies";
import { TTokenUser } from "./types";

const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"];

const decodeUnexpired = (token?: string) => {
  if (!token) return null;
  try {
    const decoded = jwtDecode<TTokenUser>(token);
    return decoded.exp && decoded.exp > Date.now() / 1000 ? decoded : null;
  } catch {
    return null;
  }
};

/**
 * Both tokens are httpOnly cookies owned by the backend. An expired access token is
 * renewed client-side (baseApi -> /admin/auth/refresh) on the first 401, so a valid
 * refresh token is enough to let the page load. The middleware never refreshes itself.
 */
const hasAdminSession = (req: NextRequest) => {
  const session =
    decodeUnexpired(req.cookies.get(ACCESS_TOKEN_COOKIE)?.value) ??
    decodeUnexpired(req.cookies.get(REFRESH_TOKEN_COOKIE)?.value);
  return ADMIN_ROLES.includes(String(session?.role ?? "").toUpperCase());
};

const clearAuthCookies = (response: NextResponse) => {
  [ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE].forEach((name) =>
    response.cookies.set(name, "", { path: "/", maxAge: 0 }),
  );
  return response;
};

export default function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const isAuthRoute = authRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (isAuthRoute) {
    // Set by the client when the backend rejected the refresh token: drop the dead cookies.
    if (searchParams.get("session") === "expired") {
      return clearAuthCookies(NextResponse.redirect(new URL(pathname, req.url)));
    }
    if (hasAdminSession(req)) {
      return NextResponse.redirect(new URL("/admin/dashboard", req.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin") && !hasAdminSession(req)) {
    return clearAuthCookies(NextResponse.redirect(new URL("/login", req.url)));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/forget-password",
    "/verify-email",
    "/reset-password",
    "/admin/:path*",
  ],
};
