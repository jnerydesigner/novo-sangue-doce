import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API_URL =
  process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011";

export async function POST(request: Request) {
  const token = getBackendAuth(await cookies());
  if (!token) return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });
  const response = await fetch(`${API_URL}/uploads/recipe/images`, {
    method: "POST",
    headers: { ...token },
    body: await request.formData(),
  });
  return NextResponse.json(await response.json(), { status: response.status });
}
