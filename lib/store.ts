import { promises as fs } from "fs";
import path from "path";
import { buildSeedStore } from "./seed";
import { Capability, Phase, Scenario, Store, StoreSchema } from "./schemas";

const storePath = path.join(process.cwd(), "data", "store.json");
let writeChain = Promise.resolve();

async function ensureStoreFile(): Promise<void> {
  try {
    await fs.access(storePath);
  } catch {
    await fs.mkdir(path.dirname(storePath), { recursive: true });
    await fs.writeFile(storePath, JSON.stringify(buildSeedStore(), null, 2), "utf8");
  }
}

export async function readStore(): Promise<Store> {
  await ensureStoreFile();
  const raw = await fs.readFile(storePath, "utf8");
  const parsed = JSON.parse(raw);
  const validated = StoreSchema.safeParse(parsed);

  if (!validated.success) {
    const seed = buildSeedStore();
    await fs.writeFile(storePath, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }

  if (validated.data.capabilities.length === 0 || validated.data.phases.length === 0) {
    const seed = buildSeedStore();
    await fs.writeFile(storePath, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }

  return validated.data;
}

export async function writeStore(nextStore: Store): Promise<Store> {
  const validated = StoreSchema.parse(nextStore);

  writeChain = writeChain.then(async () => {
    await fs.writeFile(storePath, JSON.stringify(validated, null, 2), "utf8");
  });

  await writeChain;
  return validated;
}

export async function updateStore(mutator: (store: Store) => Store): Promise<Store> {
  const current = await readStore();
  const next = mutator(current);
  return writeStore(next);
}

export function touchCapability(capability: Capability): Capability {
  return { ...capability, updatedAt: new Date().toISOString() };
}

export function touchPhase(phase: Phase): Phase {
  return { ...phase };
}

export function touchScenario(scenario: Scenario): Scenario {
  return { ...scenario, updatedAt: new Date().toISOString() };
}
