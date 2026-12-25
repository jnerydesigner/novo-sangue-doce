import { NextRequest, NextResponse } from "next/server";
import type { AuthProfile } from "@/lib/api";
import { AUTH_COOKIE_NAME, GOOGLE_PROOF_COOKIE, googleProofCookieOptions } from "@/lib/auth-cookie";
import {
  appendSetCookieHeaders,
  completeGoogleLogin,
  getLoginDestination,
  SITE_URL,
} from "@/lib/better-auth-server";

export async function GET(request: NextRequest) {
  const proof = request.cookies.get(GOOGLE_PROOF_COOKIE)?.value;
  const session = proof ? await completeGoogleLogin(proof).catch(() => null) : null;
  const result = session?.ok ? ((await session.json()) as { profile: AuthProfile }) : null;

  const response = NextResponse.redirect(
    new URL(result ? getLoginDestination(result.profile) : "/login?error=google", SITE_URL),
  );
  response.cookies.set(GOOGLE_PROOF_COOKIE, "", { ...googleProofCookieOptions, maxAge: 0 });

  if (result && session) {
    response.cookies.delete(AUTH_COOKIE_NAME);
    appendSetCookieHeaders(response.headers, session.headers);
  }

  return response;
}
