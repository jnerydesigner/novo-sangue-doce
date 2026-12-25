import type { AuthProfile, LoginPayload, VerifyEmailLoginCodePayload } from "./api";

export const BACKEND_URL =
  process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? process.env.FRONTEND_URL ?? "http://localhost:3010";

export function getSetCookieHeaders(headers: Headers) {
  const cookies = headers.getSetCookie?.();
  return cookies?.length ? cookies : (headers.get("set-cookie")?.split(/,(?=\s*[^;,]+=)/) ?? []);
}

export function appendSetCookieHeaders(target: Headers, source: Headers) {
  for (const cookie of getSetCookieHeaders(source)) {
    target.append("set-cookie", cookie);
  }
}

export function getResponseCookies(headers: Headers) {
  return getSetCookieHeaders(headers)
    .map((cookie) => cookie.split(";", 1)[0])
    .join("; ");
}

export function signInWithBetterAuth(payload: LoginPayload, origin: string | null) {
  return post(
    "/api/auth/sign-in/email",
    { ...payload, rememberMe: payload.rememberMe === true },
    origin,
  );
}

export function verifyWebEmailCode(payload: VerifyEmailLoginCodePayload, origin: string | null) {
  return post("/auth/web/email-code/verify", payload, origin);
}

export function completeGoogleLogin(proof: string) {
  return post("/auth/web/google/complete", { proof }, null);
}

export function signOutWithBetterAuth(cookieHeader: string, origin: string | null) {
  return post("/api/auth/sign-out", undefined, origin, cookieHeader);
}

export function renewWebSession(cookieHeader: string) {
  return fetch(`${BACKEND_URL}/api/auth/get-session`, {
    headers: { Cookie: cookieHeader },
    cache: "no-store",
  });
}

export function getLoginDestination(profile: AuthProfile) {
  if (profile.passwordSetupRequired) return "/dashboard/account/password";
  return profile.role === "ADMIN" ? "/admin" : "/dashboard";
}

function post(path: string, body: unknown, origin: string | null, cookieHeader?: string) {
  return fetch(`${BACKEND_URL}${path}`, {
    method: "POST",
    headers: {
      Origin: origin ?? new URL(SITE_URL).origin,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
}
