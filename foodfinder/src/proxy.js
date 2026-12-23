import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/session";
import { SESSION_COOKIE } from "@/constants";

const AREAS = { "/reviewer": "reviewer", "/owner": "owner", "/admin": "admin" };

/** First line of defence for private areas; layouts and API routes re-check against the database. */
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const area = Object.keys(AREAS).find((p) => pathname === p || pathname.startsWith(`${p}/`));
  const session = await verifyToken(request.cookies.get(SESSION_COOKIE)?.value, "session");
  if (!session) return NextResponse.redirect(new URL("/login", request.url));
  if (session.role !== AREAS[area]) return NextResponse.redirect(new URL("/", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/reviewer/:path*", "/owner/:path*", "/admin/:path*"] };
