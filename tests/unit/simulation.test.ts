import { buildSeedStore } from "@/lib/seed";
import { scoreCapabilities } from "@/lib/simulation";

describe("simulation scoring", () => {
  it("is deterministic and sorted", () => {
    const store = buildSeedStore();
    const request = {
      profile: {
        profileText: "regional bank underwriting automation",
        assetSizeTier: "Regional",
        charterType: "Bank",
        primaryLendingVerticals: ["C&I"],
        technologyMaturity: "Moderate",
        painPoints: ["manual underwriting"],
      },
      topN: 10,
    };

    const run1 = scoreCapabilities(store.capabilities, request);
    const run2 = scoreCapabilities(store.capabilities, request);

    expect(run1[0].score).toBeGreaterThanOrEqual(run1[1].score);
    expect(run1.slice(0, 5).map((row) => row.capability.id)).toEqual(
      run2.slice(0, 5).map((row) => row.capability.id)
    );
  });
});
