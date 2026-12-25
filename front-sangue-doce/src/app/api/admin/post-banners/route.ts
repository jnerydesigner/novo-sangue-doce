import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { api } from "@/lib/api";

export async function POST(request: Request) {
  const credentials = getBackendAuth(await cookies());
  if (!credentials) return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });

  try {
    const { postId, recipeId, style } = (await request.json()) as { postId?: string; recipeId?: string; style?: "infographic" | "photo" };
    if (recipeId) return NextResponse.json(await api.postBanners.generateRecipe(recipeId, style ?? "infographic", { credentials }), { status: 202 });
    if (!postId) return NextResponse.json({ message: "A materia e obrigatoria." }, { status: 400 });

    return NextResponse.json(await api.postBanners.generate(postId, { credentials }), {
      status: 202,
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Nao foi possivel gerar o banner." },
      { status: 400 },
    );
  }
}
