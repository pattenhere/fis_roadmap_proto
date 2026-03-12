import { buildSeedStore } from "@/lib/seed";

describe("seed coverage", () => {
  it("includes at least 30 capabilities across all 7 domains", () => {
    const seed = buildSeedStore();
    const domainCount = new Set(seed.capabilities.map((capability) => capability.domain)).size;

    expect(seed.capabilities.length).toBeGreaterThanOrEqual(30);
    expect(domainCount).toBe(7);
  });

  it("includes all default phase labels", () => {
    const seed = buildSeedStore();
    const phaseNames = new Set(seed.phases.map((phase) => phase.displayName));

    ["Current", "Alpha", "Beta", "GA", "Vision"].forEach((name) => {
      expect(phaseNames.has(name)).toBe(true);
    });
  });
});
