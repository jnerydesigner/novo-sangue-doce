import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { api, type CreatePostCategoryPayload } from "@/lib/api";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function getErrorMessage(error: unknown) {
  if (!(error instanceof Error)) {
    return "Nao foi possivel atualizar a categoria.";
  }

  try {
    const parsed = JSON.parse(error.message) as {
      message?: string | string[];
    };

    if (Array.isArray(parsed.message)) {
      return parsed.message.join(" ");
    }

    return parsed.message ?? error.message;
  } catch {
    return error.message;
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const cookieStore = await cookies();
  const credentials = getBackendAuth(cookieStore);

  if (!credentials) {
    return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });
  }

  const { id } = await context.params;
  const payload = (await request.json()) as CreatePostCategoryPayload;

  try {
    const category = await api.posts.updateCategory(id, payload, { credentials });

    return NextResponse.json(category);
  } catch (error) {
    return NextResponse.json({ message: getErrorMessage(error) }, { status: 400 });
  }
}
