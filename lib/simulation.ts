import { Capability, SimulationRequest } from "./schemas";

type RankedCapability = {
  capability: Capability;
  score: number;
  rationale: string;
};

function normalize(text: string): string {
  return text.toLowerCase().trim();
}

export function scoreCapabilities(capabilities: Capability[], request: SimulationRequest): RankedCapability[] {
  const profile = request.profile;
  const profileText = normalize(
    [
      profile.profileText,
      profile.assetSizeTier,
      profile.charterType,
      profile.technologyMaturity,
      ...profile.primaryLendingVerticals,
      ...profile.painPoints,
    ]
      .filter(Boolean)
      .join(" ")
  );

  return capabilities
    .map((capability) => {
      let score = capability.businessValueScore;
      const rationale: string[] = [`Base business value ${capability.businessValueScore}`];

      const tagHit = capability.tags.some((tag) => profileText.includes(normalize(tag)));
      if (tagHit) {
        score += 3;
        rationale.push("Tag alignment with institution profile");
      }

      const domainHit = profileText.includes(normalize(capability.domain));
      if (domainHit) {
        score += 2;
        rationale.push(`Domain match: ${capability.domain}`);
      }

      const segmentHit = capability.institutionSegments.some((segment) =>
        profileText.includes(normalize(segment))
      );
      if (segmentHit) {
        score += 4;
        rationale.push("Institution segment match");
      }

      const painPointHit = profile.painPoints.some((pain) =>
        normalize(capability.description).includes(normalize(pain))
      );
      if (painPointHit) {
        score += 2;
        rationale.push("Pain-point overlap");
      }

      return { capability, score, rationale: rationale.join("; ") };
    })
    .sort((a, b) => b.score - a.score || a.capability.name.localeCompare(b.capability.name));
}

export function buildTalkingPoints(capability: Capability): string[] {
  return [
    `${capability.name} supports ${capability.domain.toLowerCase()} outcomes for ${capability.institutionSegments.join(", "
    )}.`,
    `Business value score ${capability.businessValueScore}/10 with phase ${capability.phase}.`,
    capability.demoNarrative,
  ];
}
