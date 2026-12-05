import { NextResponse } from "next/server";

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011";

export async function GET(_request: Request, { params }: { params: Promise<{ placement: string }> }) {
  const { placement } = await params;
  if (!/^[A-Za-z]{1,40}$/.test(placement)) return new Response(null, { status: 404 });
  try {
    const response = await fetch(`${API_URL}/advertisements/${encodeURIComponent(placement)}`, { cache: "no-store" });
    if (!response.ok) return new Response(null, { status: response.status });
    return NextResponse.json(await response.json(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return new Response(null, { status: 502 });
  }
}
