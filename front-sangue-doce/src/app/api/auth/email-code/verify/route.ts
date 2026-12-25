import { NextResponse } from "next/server";
import type { AuthProfile, VerifyEmailLoginCodePayload } from "@/lib/api";
import { AUTH_COOKIE_NAME } from "@/lib/auth-cookie";
import {
  appendSetCookieHeaders,
  getLoginDestination,
  verifyWebEmailCode,
} from "@/lib/better-auth-server";

export async function POST(request: Request) {
  const payload = (await request.json()) as VerifyEmailLoginCodePayload;
  const session = await verifyWebEmailCode(payload, request.headers.get("origin")).catch(
    () => null,
  );

  if (!session?.ok) {
    const status = session && session.status < 500 ? session.status : 503;
    return NextResponse.json({ message: "Nao foi possivel validar o codigo." }, { status });
  }

  const { profile } = (await session.json()) as { profile: AuthProfile };
  const response = NextResponse.json({ ok: true, redirectTo: getLoginDestination(profile) });
  response.cookies.delete(AUTH_COOKIE_NAME);
  appendSetCookieHeaders(response.headers, session.headers);
  return response;
}
