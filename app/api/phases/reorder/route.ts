import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { reorderPhases } from "@/lib/mutations";
import { updateStore } from "@/lib/store";

const ReorderSchema = z.object({
  orderedIds: z.array(z.string()).min(1),
});

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const parsed = ReorderSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const updated = await updateStore((store) => {
    return reorderPhases(store, parsed.data.orderedIds);
  });

  return NextResponse.json(updated.phases.sort((a, b) => a.ringPosition - b.ringPosition));
}
