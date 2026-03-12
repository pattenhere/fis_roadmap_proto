import { decodeShareState, encodeShareState } from "@/lib/urlState";

describe("url share state", () => {
  it("round-trips serialized state", () => {
    const state = {
      filters: {
        domains: ["Origination"],
        phases: ["Current", "Beta"],
        segments: ["RegionalBank"],
        minBusinessValue: 4,
        availableOnly: true,
      },
      viewMode: "galaxy" as const,
      scenarioId: "abc",
      highlightedIds: ["id1", "id2"],
    };

    const encoded = encodeShareState(state);
    const decoded = decodeShareState(encoded);

    expect(decoded).toEqual(state);
  });
});
