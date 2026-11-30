import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "./app/lib/auth";

const authenticatedPrefixes = [
  "/scoping",
  "/extraction",
  "/restoration",
  "/change-password",
  "/profile",
  "/edit-requests",
];

const adminPrefixes = [
  "/admin",
  "/scoping/admin",
  "/extraction/admin",
  "/restoration/admin",
  "/import",
];

const publicRoutes = ["/", "/login", "/setup-admin"];

function startsWithAny(pathname: string, prefixes: string[]) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = getSessionFromRequest(request);
  const isPublicRoute = publicRoutes.includes(pathname);
  const isAdminRoute = startsWithAny(pathname, adminPrefixes);
  const isAuthenticatedRoute = startsWithAny(pathname, authenticatedPrefixes);

  if (!session && (isAuthenticatedRoute || isAdminRoute)) {
    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }

  if (session && isAdminRoute && session.role !== "admin") {
    return NextResponse.redirect(new URL("/", request.nextUrl));
  }

  if (session && pathname === "/login" && !isPublicRoute) {
    return NextResponse.redirect(new URL("/", request.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
