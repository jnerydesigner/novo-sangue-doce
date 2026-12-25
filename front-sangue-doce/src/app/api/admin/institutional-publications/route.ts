import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { api } from "@/lib/api";

export async function GET(request: Request) {
  const credentials = getBackendAuth(await cookies());
  if (!credentials) return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });

  const { searchParams } = new URL(request.url);

  try {
    return NextResponse.json(
      await api.institutionalPublications.list({
        credentials,
        page: Number(searchParams.get("page") ?? "1"),
        limit: Number(searchParams.get("limit") ?? "20"),
      }),
    );
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Nao foi possivel carregar." },
      { status: 400 },
    );
  }
}

export async function POST(request: Request) {
  const credentials = getBackendAuth(await cookies());
  if (!credentials) return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });

  try {
    return NextResponse.json(
      await api.institutionalPublications.create(await request.json(), { credentials }),
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Nao foi possivel criar." },
      { status: 400 },
    );
  }
}
