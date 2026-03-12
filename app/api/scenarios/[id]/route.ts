import { NextResponse } from "next/server";
import { readStore } from "@/lib/store";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const { id } = await context.params;
  const store = await readStore();
  const scenario = store.scenarios.find((item) => item.id === id);

  if (!scenario) {
    return NextResponse.json({ error: "Scenario not found" }, { status: 404 });
  }

  return NextResponse.json(scenario);
}
