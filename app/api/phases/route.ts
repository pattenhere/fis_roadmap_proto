import { NextRequest, NextResponse } from "next/server";
import { PhaseCreateSchema } from "@/lib/schemas";
import { readStore, updateStore } from "@/lib/store";

export async function GET() {
  const store = await readStore();
  return NextResponse.json(store.phases.sort((a, b) => a.ringPosition - b.ringPosition));
}

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const parsed = PhaseCreateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const store = await readStore();
  if (store.phases.some((phase) => phase.id === parsed.data.id)) {
    return NextResponse.json({ error: "Phase id already exists" }, { status: 409 });
  }

  await updateStore((current) => ({
    ...current,
    phases: [...current.phases, parsed.data],
  }));

  return NextResponse.json(parsed.data, { status: 201 });
}
