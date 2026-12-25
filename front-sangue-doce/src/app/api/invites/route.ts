import { getBackendAuth } from "@/lib/backend-auth";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011";

export async function POST(request: Request) {
  const token = getBackendAuth(await cookies());
  if (!token) return NextResponse.json({ message: "Não autenticado." }, { status: 401 });

  const response = await fetch(`${API_URL}/invites`, {
    method: "POST",
    headers: { ...token, "Content-Type": "application/json" },
    body: JSON.stringify(await request.json()),
  });

  const body = await response.json().catch(() => ({ message: "Não foi possível enviar o convite." }));
  return NextResponse.json(body, { status: response.status });
}
