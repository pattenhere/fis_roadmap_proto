import { reorderPhases, renamePhaseAndReclassify } from "@/lib/mutations";
import { buildSeedStore } from "@/lib/seed";

describe("phase mutation behavior", () => {
  it("reclassifies capability phase values when displayName changes", () => {
    const seed = buildSeedStore();
    const renamed = renamePhaseAndReclassify(seed, "beta", "Pilot");

    const changedCaps = renamed.capabilities.filter((capability) => capability.phase === "Pilot");
    expect(changedCaps.length).toBeGreaterThan(0);
  });

  it("reorders phases without orphaning rows", () => {
    const seed = buildSeedStore();
    const ids = seed.phases.map((phase) => phase.id).reverse();
    const reordered = reorderPhases(seed, ids);

    expect(reordered.phases).toHaveLength(seed.phases.length);
    expect(reordered.phases[0].id).toBe(ids[0]);
    expect(reordered.phases[0].ringPosition).toBe(0);
  });
});
