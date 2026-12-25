import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { api, type SocialNetwork } from "@/lib/api";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const credentials = getBackendAuth(await cookies());

  if (!credentials) {
    return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      scheduledPublishAt?: string;
      socialNetworks: SocialNetwork[];
    };

    return NextResponse.json(
      await api.socialPublications.schedule((await params).id, body, { credentials }),
    );
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Nao foi possivel agendar a publicacao.",
      },
      { status: 400 },
    );
  }
}
