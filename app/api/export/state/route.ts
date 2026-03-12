import { NextRequest, NextResponse } from "next/server";
import { decodeShareState, maxShareStateLength } from "@/lib/urlState";

export async function GET(request: NextRequest) {
  const state = request.nextUrl.searchParams.get("state") || "";
  const baseUrl = request.nextUrl.origin;

  if (!state) {
    return NextResponse.json({ error: "Missing state query parameter" }, { status: 400 });
  }

  if (state.length > maxShareStateLength()) {
    return NextResponse.json({ error: "State exceeds max URL-safe size" }, { status: 413 });
  }

  try {
    const decoded = decodeShareState(state);
    return NextResponse.json({
      shareUrl: `${baseUrl}/?s=${state}`,
      decoded,
    });
  } catch {
    return NextResponse.json({ error: "Invalid state payload" }, { status: 400 });
  }
}
