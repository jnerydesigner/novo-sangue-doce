import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { api } from "@/lib/api";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const credentials = getBackendAuth(await cookies());
  if (!credentials) return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });

  try {
    return NextResponse.json(
      await api.institutionalPublications.update((await params).id, await request.json(), {
        credentials,
      }),
    );
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Nao foi possivel salvar." },
      { status: 400 },
    );
  }
}
