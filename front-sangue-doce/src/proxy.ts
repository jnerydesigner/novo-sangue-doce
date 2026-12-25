import { NextRequest, NextResponse } from "next/server";
import { getBetterAuthCookies } from "@/lib/backend-auth";
import { appendSetCookieHeaders, renewWebSession, SITE_URL } from "@/lib/better-auth-server";

export async function proxy(request: NextRequest) {
  const readOnly = request.method === "GET" || request.method === "HEAD";
  if (!readOnly) {
    const origin = request.headers.get("origin");
    if (
      request.headers.get("sec-fetch-site") === "cross-site" ||
      (origin && origin !== request.nextUrl.origin && origin !== new URL(SITE_URL).origin)
    ) {
      return NextResponse.json({ message: "Origem invalida." }, { status: 403 });
    }
  }

  const response = NextResponse.next();
  const sessionCookies = getBetterAuthCookies(request.cookies);
  // Login and logout must own their Set-Cookie headers, including on failed requests.
  if (!sessionCookies || request.nextUrl.pathname.startsWith("/api/auth/")) return response;
  if (request.headers.get("sec-fetch-site") === "cross-site") return response;

  const session = await renewWebSession(sessionCookies).catch(() => null);
  if (session?.ok) appendSetCookieHeaders(response.headers, session.headers);
  return response;
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/admin/:path*", "/api/:path*"],
};
