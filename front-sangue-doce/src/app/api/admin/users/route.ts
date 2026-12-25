import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011";

export async function GET() {
  const token = getBackendAuth(await cookies());
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });

  const response = await fetch(`${API_URL}/users`, {
    cache: "no-store",
    headers: { ...token },
  });
  const body = await response.json().catch(() => []);
  return NextResponse.json(body, { status: response.status });
}
