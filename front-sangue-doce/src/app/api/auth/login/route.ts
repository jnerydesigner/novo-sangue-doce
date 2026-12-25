import { NextResponse } from "next/server";
import { api, type LoginPayload } from "@/lib/api";
import { AUTH_COOKIE_NAME } from "@/lib/auth-cookie";
import {
  appendSetCookieHeaders,
  getLoginDestination,
  getResponseCookies,
  signInWithBetterAuth,
} from "@/lib/better-auth-server";

export async function POST(request: Request) {
  const payload = (await request.json()) as LoginPayload;
  const session = await signInWithBetterAuth(payload, request.headers.get("origin")).catch(
    () => null,
  );

  if (!session?.ok) {
    const status = session?.status === 429 ? 429 : session && session.status < 500 ? 401 : 503;
    return NextResponse.json(
      { message: "Nao foi possivel entrar. Verifique suas credenciais." },
      { status },
    );
  }

  const profile = await api.auth
    .profile({ Cookie: getResponseCookies(session.headers) })
    .catch(() => null);
  if (!profile) {
    return NextResponse.json({ message: "Nao foi possivel carregar sua conta." }, { status: 503 });
  }

  const response = NextResponse.json({ ok: true, redirectTo: getLoginDestination(profile) });
  response.cookies.delete(AUTH_COOKIE_NAME);
  appendSetCookieHeaders(response.headers, session.headers);
  return response;
}
