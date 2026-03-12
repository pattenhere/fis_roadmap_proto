import { CapabilitySchema, PhaseSchema, ScenarioSchema } from "@/lib/schemas";

describe("schema validation", () => {
  it("validates a capability record", () => {
    const payload = {
      id: "00000000-0000-4000-8000-000000000001",
      name: "Capability A",
      domain: "Origination",
      description: "Capability description",
      phase: "Current",
      institutionSegments: ["CommunityBank"],
      businessValueScore: 7,
      dependencies: [],
      availabilityDate: null,
      featureOwner: "Product",
      tags: ["origination"],
      demoNarrative: "Narrative",
      isDraft: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    expect(() => CapabilitySchema.parse(payload)).not.toThrow();
  });

  it("validates a phase record", () => {
    expect(() =>
      PhaseSchema.parse({
        id: "beta",
        displayName: "Beta",
        startDate: "2026-01-01",
        endDate: "2026-06-30",
        color: "#123456",
        ringPosition: 2,
        isArchived: false,
      })
    ).not.toThrow();
  });

  it("validates a scenario record", () => {
    expect(() =>
      ScenarioSchema.parse({
        id: "00000000-0000-4000-8000-000000000005",
        name: "Scenario",
        narrativeArc: "Custom",
        institutionProfile: {
          profileText: "profile",
          assetSizeTier: "Regional",
          charterType: "Commercial",
          primaryLendingVerticals: [],
          technologyMaturity: "Moderate",
          painPoints: [],
        },
        selectedCapabilityIds: [],
        steps: [],
        presenterNotes: "notes",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    ).not.toThrow();
  });
});
