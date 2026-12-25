import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { GOOGLE_PROOF_COOKIE, googleProofCookieOptions } from "@/lib/auth-cookie";

export function GET() {
  const proof = randomBytes(32).toString("base64url");
  const googleUrl = new URL(
    "/auth/google",
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011",
  );
  googleUrl.searchParams.set("state", createHash("sha256").update(proof).digest("base64url"));

  const response = NextResponse.redirect(googleUrl);
  response.cookies.set(GOOGLE_PROOF_COOKIE, proof, googleProofCookieOptions);
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
