import { NextRequest, NextResponse } from "next/server";
import { SimulateRequestSchema } from "@/lib/schemas";
import { buildTalkingPoints, scoreCapabilities } from "@/lib/simulation";
import { readStore } from "@/lib/store";

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const parsed = SimulateRequestSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const store = await readStore();
  const ranked = scoreCapabilities(store.capabilities, parsed.data).slice(0, parsed.data.topN);

  return NextResponse.json({
    topN: parsed.data.topN,
    results: ranked.map((row) => ({
      capabilityId: row.capability.id,
      score: row.score,
      rationale: row.rationale,
      talkingPoints: buildTalkingPoints(row.capability),
      capability: row.capability,
    })),
  });
}
