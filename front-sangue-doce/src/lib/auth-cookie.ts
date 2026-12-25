export const AUTH_COOKIE_NAME = "sangue_doce_token";

const authCookieSecure = process.env.AUTH_COOKIE_SECURE === "true";
const legacySessionMaxAge = 60 * 60 * 24 * 7;

export const authCookieOptions = {
  httpOnly: true,
  maxAge: legacySessionMaxAge,
  path: "/",
  sameSite: "lax",
  secure: authCookieSecure,
} as const;

export const GOOGLE_PROOF_COOKIE = "sangue_doce_google_proof";
export const googleProofCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: authCookieSecure || process.env.NODE_ENV === "production",
  path: "/api/auth/google",
  maxAge: 300,
} as const;
