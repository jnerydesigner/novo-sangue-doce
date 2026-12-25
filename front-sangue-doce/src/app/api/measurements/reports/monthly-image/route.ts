import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011";

export async function GET(request: NextRequest) {
  const token = getBackendAuth(await cookies());
  if (!token) return NextResponse.json({ message: "Sessao expirada." }, { status: 401 });
  const response = await fetch(`${API_URL}/measurements/reports/monthly.png?${request.nextUrl.searchParams}`, { cache: "no-store", headers: { ...token } });
  if (!response.ok) return NextResponse.json({ message: "Nao foi possivel gerar a imagem." }, { status: response.status });
  return new NextResponse(await response.arrayBuffer(), { headers: { "Content-Type": "image/png", "Content-Disposition": response.headers.get("Content-Disposition") ?? 'attachment; filename="relatorio-glicemia.png"' } });
}
