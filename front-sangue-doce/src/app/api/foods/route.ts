import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011";

export async function GET(request: Request) {
  const token = getBackendAuth(await cookies());
  if (!token) return NextResponse.json({ message: "Sessao expirada." }, { status: 401 });

  const { search } = new URL(request.url);
  const response = await fetch(`${API_URL}/foods${search}`, {
    cache: "no-store",
    headers: { ...token },
  });
  const body = await response.text();
  return new NextResponse(body, { status: response.status, headers: { "Content-Type": "application/json" } });
}

export async function POST(request: Request) {
  const token = getBackendAuth(await cookies());
  if (!token) return NextResponse.json({ message: "Sessao expirada." }, { status: 401 });

  const response = await fetch(`${API_URL}/foods`, {
    method: "POST",
    body: await request.formData(),
    headers: { ...token },
  });
  const body = await response.text();
  return new NextResponse(body, { status: response.status, headers: { "Content-Type": "application/json" } });
}
