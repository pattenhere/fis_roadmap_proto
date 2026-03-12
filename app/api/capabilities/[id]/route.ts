import { NextRequest, NextResponse } from "next/server";
import { CapabilityPatchSchema } from "@/lib/schemas";
import { readStore, updateStore } from "@/lib/store";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const payload = await request.json();
  const parsed = CapabilityPatchSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const store = await readStore();
  const index = store.capabilities.findIndex((item) => item.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Capability not found" }, { status: 404 });
  }

  const existing = store.capabilities[index];
  const next = {
    ...existing,
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };

  await updateStore((current) => ({
    ...current,
    capabilities: current.capabilities.map((item) => (item.id === id ? next : item)),
  }));

  return NextResponse.json(next);
}
