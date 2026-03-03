import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const publicRoutes = [
  "/",
  "/campaigns",
  "/about",
  "/how-it-works",
  "/contact",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-otp",
  "/terms",
  "/privacy",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublicRoute = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith("/campaigns/")
  );
  if (isPublicRoute) return NextResponse.next();

  // Tokens are stored in localStorage (client-side only), so server-side
  // middleware cannot verify authentication. Protected route checks are
  // handled client-side by the auth store / hooks. Allow all requests through.
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"],
};
