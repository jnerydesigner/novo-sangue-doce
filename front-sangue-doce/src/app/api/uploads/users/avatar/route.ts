import { getBackendAuth } from "@/lib/backend-auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API_URL =
  process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011";

function getErrorMessage(error: unknown) {
  if (!(error instanceof Error)) {
    return "Nao foi possivel enviar sua imagem de perfil.";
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

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const credentials = getBackendAuth(cookieStore);

  if (!credentials) {
    return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const uploadResponse = await fetch(`${API_URL}/uploads/users/avatar`, {
      body: formData,
      headers: {
        ...credentials,
      },
      method: "POST",
    });

    if (!uploadResponse.ok) {
      throw new Error(await uploadResponse.text());
    }

    const payload = (await uploadResponse.json()) as {
      access_token?: string;
      avatarUrl: string;
      bucket: string;
      objectName: string;
      profile?: unknown;
    };
    const { avatarUrl, bucket, objectName, profile } = payload;
    return NextResponse.json({ avatarUrl, bucket, objectName, profile });
  } catch (error) {
    return NextResponse.json({ message: getErrorMessage(error) }, { status: 400 });
  }
}
