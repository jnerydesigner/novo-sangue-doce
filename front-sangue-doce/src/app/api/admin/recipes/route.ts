import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { api, type CreateRecipePayload } from "@/lib/api";

function message(error: unknown) {
  if (!(error instanceof Error)) return "Nao foi possivel salvar a receita.";
  try {
    const parsed = JSON.parse(error.message) as { message?: string | string[] };
    return Array.isArray(parsed.message)
      ? parsed.message.join(" ")
      : (parsed.message ?? error.message);
  } catch {
    return error.message;
  }
}

export async function POST(request: Request) {
  const token = getBackendAuth(await cookies());
  if (!token) return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });
  try {
    return NextResponse.json(
      await api.recipes.create((await request.json()) as CreateRecipePayload, {
        credentials: token,
      }),
    );
  } catch (error) {
    return NextResponse.json({ message: message(error) }, { status: 400 });
  }
}
