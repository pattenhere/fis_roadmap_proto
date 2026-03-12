import { NextRequest, NextResponse } from "next/server";
import { renamePhaseAndReclassify } from "@/lib/mutations";
import { PhasePatchSchema } from "@/lib/schemas";
import { readStore, updateStore } from "@/lib/store";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const payload = await request.json();
  const parsed = PhasePatchSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const store = await readStore();
  const existing = store.phases.find((phase) => phase.id === id);
  if (!existing) {
    return NextResponse.json({ error: "Phase not found" }, { status: 404 });
  }

  if (parsed.data.displayName && parsed.data.displayName !== existing.displayName) {
    await updateStore((current) => renamePhaseAndReclassify(current, id, parsed.data.displayName!));
    const refreshed = await readStore();
    return NextResponse.json(refreshed.phases.find((phase) => phase.id === id));
  }

  const nextPhase = { ...existing, ...parsed.data };

  await updateStore((current) => ({
    ...current,
    phases: current.phases.map((phase) => (phase.id === id ? nextPhase : phase)),
  }));

  return NextResponse.json(nextPhase);
}
