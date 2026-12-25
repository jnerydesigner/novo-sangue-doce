import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth-cookie";
import { getBetterAuthCookies } from "@/lib/backend-auth";
import { appendSetCookieHeaders, signOutWithBetterAuth } from "@/lib/better-auth-server";

export async function POST(request: NextRequest) {
  const sessionCookies = getBetterAuthCookies(request.cookies);
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(AUTH_COOKIE_NAME);

  if (sessionCookies) {
    const signOut = await signOutWithBetterAuth(
      sessionCookies,
      request.headers.get("origin"),
    ).catch(() => null);
    if (!signOut?.ok) {
      return NextResponse.json({ message: "Nao foi possivel sair da conta." }, { status: 503 });
    }

    appendSetCookieHeaders(response.headers, signOut.headers);
  }

  return response;
}
