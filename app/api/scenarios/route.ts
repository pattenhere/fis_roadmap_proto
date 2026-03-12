import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { ScenarioCreateSchema } from "@/lib/schemas";
import { readStore, updateStore } from "@/lib/store";

export async function GET() {
  const store = await readStore();
  return NextResponse.json(store.scenarios);
}

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const parsed = ScenarioCreateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const now = new Date().toISOString();
  const scenario = {
    ...parsed.data,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  };

  await updateStore((store) => ({
    ...store,
    scenarios: [...store.scenarios, scenario],
  }));

  return NextResponse.json(scenario, { status: 201 });
}
