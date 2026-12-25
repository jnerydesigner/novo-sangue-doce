import { cookies } from "next/headers";
import { api } from "./api";
import { getBackendAuth } from "./backend-auth";

export async function getCurrentAuth() {
  const credentials = getBackendAuth(await cookies());
  const profile = credentials ? await api.auth.profile(credentials).catch(() => null) : null;

  return { credentials: profile ? credentials : null, profile };
}
