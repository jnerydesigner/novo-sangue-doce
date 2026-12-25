import { AUTH_COOKIE_NAME } from "./auth-cookie";

export type BackendAuth = { Cookie: string } | { Authorization: string };

type CookieReader = {
  getAll(): { name: string; value: string }[];
  get(name: string): { value: string } | undefined;
};

export function getBetterAuthCookies(cookies: CookieReader): string | null {
  const sessionCookies = cookies
    .getAll()
    .filter(({ name }) =>
      /^(?:__Secure-)?better-auth\.(?:session_token|dont_remember)$/.test(name),
    );

  if (!sessionCookies.some(({ name }) => name.endsWith(".session_token"))) return null;

  return sessionCookies.map(({ name, value }) => `${name}=${encodeURIComponent(value)}`).join("; ");
}

export function getBackendAuth(cookies: CookieReader): BackendAuth | null {
  const session = getBetterAuthCookies(cookies);
  if (session) return { Cookie: session };

  const legacyToken = cookies.get(AUTH_COOKIE_NAME)?.value;
  return legacyToken ? { Authorization: `Bearer ${legacyToken}` } : null;
}
