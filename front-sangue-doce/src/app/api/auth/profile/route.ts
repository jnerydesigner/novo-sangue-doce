import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { api, ApiError, type UpdateProfilePayload } from "@/lib/api";
import { AUTH_COOKIE_NAME, authCookieOptions } from "@/lib/auth-cookie";
import { getBackendAuth } from "@/lib/backend-auth";
import { appendSetCookieHeaders, renewWebSession } from "@/lib/better-auth-server";

function getErrorMessage(error: unknown) {
  if (!(error instanceof Error)) {
    return "Nao foi possivel atualizar sua conta.";
  }

  try {
    const parsed = JSON.parse(error.message) as {
      message?: string | string[];
    };

    if (Array.isArray(parsed.message)) {
      return parsed.message.join(" ");
    }

    return parsed.message ?? error.message;
  } catch {
    return error.message;
  }
}

function expiredSessionResponse() {
  const response = NextResponse.json({ message: "Sessao expirada." }, { status: 401 });
  response.cookies.delete(AUTH_COOKIE_NAME);

  return response;
}

export async function GET(request: NextRequest) {
  const credentials = getBackendAuth(request.cookies);
  if (!credentials) return expiredSessionResponse();

  try {
    const profile = await api.auth.profile(credentials);
    const response = NextResponse.json({ ok: true, profile });
    if ("Cookie" in credentials && request.headers.get("sec-fetch-site") !== "cross-site") {
      const session = await renewWebSession(credentials.Cookie).catch(() => null);
      if (session?.ok) appendSetCookieHeaders(response.headers, session.headers);
    }
    return response;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return expiredSessionResponse();
    return NextResponse.json(
      { message: "Nao foi possivel consultar sua sessao." },
      { status: 503 },
    );
  }
}

export async function PATCH(request: Request) {
  const credentials = getBackendAuth(await cookies());

  if (!credentials) {
    return expiredSessionResponse();
  }

  const payload = (await request.json()) as UpdateProfilePayload;
  const updateResponse = await api.auth.updateProfile(payload, credentials).catch((error) => {
    return NextResponse.json({ message: getErrorMessage(error) }, { status: 400 });
  });

  if (updateResponse instanceof NextResponse) {
    return updateResponse;
  }

  const response = NextResponse.json({ ok: true, profile: updateResponse.profile });
  if (updateResponse.access_token) {
    response.cookies.set(AUTH_COOKIE_NAME, updateResponse.access_token, authCookieOptions);
  }

  return response;
}
