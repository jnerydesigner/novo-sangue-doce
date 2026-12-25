import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { api } from "@/lib/api";

export async function GET(_request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const credentials = getBackendAuth(await cookies());
  if (!credentials) return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });

  try {
    return NextResponse.json(await api.postBanners.status((await params).jobId, { credentials }));
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Nao foi possivel acompanhar o banner." },
      { status: 400 },
    );
  }
}
