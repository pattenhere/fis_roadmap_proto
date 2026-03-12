import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { CapabilityCreateSchema } from "@/lib/schemas";
import { readStore, updateStore } from "@/lib/store";

export async function GET() {
  const store = await readStore();
  return NextResponse.json(store.capabilities);
}

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const parsed = CapabilityCreateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const now = new Date().toISOString();
  const capability = {
    ...parsed.data,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  };

  await updateStore((store) => ({
    ...store,
    capabilities: [...store.capabilities, capability],
  }));

  return NextResponse.json(capability, { status: 201 });
}
