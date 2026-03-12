import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { CapabilityCreateSchema } from "@/lib/schemas";
import { updateStore } from "@/lib/store";

const BulkSchema = z.object({
  capabilities: z.array(CapabilityCreateSchema).min(1),
});

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const parsed = BulkSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const now = new Date().toISOString();
  const created = parsed.data.capabilities.map((item) => ({
    ...item,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  }));

  await updateStore((store) => ({
    ...store,
    capabilities: [...store.capabilities, ...created],
  }));

  return NextResponse.json({ createdCount: created.length, capabilities: created }, { status: 201 });
}
