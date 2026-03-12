import { Capability, Domain, InstitutionSegment, Phase, Scenario, Store } from "./schemas";

const domains: Domain[] = [
  "Origination",
  "Underwriting",
  "Closing",
  "Servicing",
  "Compliance",
  "Analytics",
  "Integration",
];

const segments: InstitutionSegment[] = [
  "CommunityBank",
  "RegionalBank",
  "CreditUnion",
  "CommercialLender",
  "AgriLender",
];

const phases: Phase[] = [
  {
    id: "current",
    displayName: "Current",
    startDate: "2025-01-01",
    endDate: "2025-12-31",
    color: "#0b8d41",
    ringPosition: 0,
    isArchived: false,
  },
  {
    id: "alpha",
    displayName: "Alpha",
    startDate: "2026-01-01",
    endDate: "2026-06-30",
    color: "#1d63d1",
    ringPosition: 1,
    isArchived: false,
  },
  {
    id: "beta",
    displayName: "Beta",
    startDate: "2026-07-01",
    endDate: "2026-12-31",
    color: "#8a4cd8",
    ringPosition: 2,
    isArchived: false,
  },
  {
    id: "ga",
    displayName: "GA",
    startDate: "2027-01-01",
    endDate: "2027-09-30",
    color: "#ee7a26",
    ringPosition: 3,
    isArchived: false,
  },
  {
    id: "vision",
    displayName: "Vision",
    startDate: "2027-10-01",
    endDate: null,
    color: "#0b4a6d",
    ringPosition: 4,
    isArchived: false,
  },
];

function uuidFromIndex(index: number): string {
  return `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`;
}

const capabilityNames = [
  "Digital Intake Workbench",
  "AI Credit Spread Summaries",
  "Covenant Monitoring Grid",
  "Exception Workflow Router",
  "Portfolio Concentration Lens",
  "ESG Covenant Tracking",
  "Auto-UCC Checklist",
  "Collateral Revaluation Alerts",
  "Borrower Health Signal",
  "Relationship Expansion Radar",
  "Document Deficiency Tracker",
  "Loan Boarding Studio",
  "Risk-Based Pricing Coach",
  "Syndication Position Tracker",
  "Treasury Cross-Sell Prompt",
  "Policy Deviation Audit",
  "Draw Request Automation",
  "Commercial Renewal Console",
  "Cashflow Stress Explorer",
  "Credit Memo Copilot",
  "Covenant Breach Simulator",
  "Agri Seasonal Exposure View",
  "Construction Inspection Feed",
  "Problem Loan Early Warning",
  "Delinquency Recovery Planner",
  "Smart Workflow Templates",
  "Institution API Marketplace",
  "Data Quality Rule Studio",
  "Regulatory Change Radar",
  "Customer 360 Loan Timeline",
  "Dynamic Limit Rebalancer",
  "Risk Appetite Mapping",
  "Pricing Elasticity Explorer",
  "Market Benchmark Overlay",
  "Institution Readiness Predictor",
];

function pickSegments(i: number): InstitutionSegment[] {
  return [segments[i % segments.length], segments[(i + 2) % segments.length]];
}

const capabilities: Capability[] = capabilityNames.map((name, i) => {
  const domain = domains[i % domains.length];
  const phase = phases[i % phases.length].displayName as Capability["phase"];
  const id = uuidFromIndex(i + 1);
  const depIndex = i > 2 ? i - 2 : null;
  const now = new Date(2026, 2, 1 + (i % 7)).toISOString();

  return {
    id,
    name,
    domain,
    description: `${name} capability for ${domain.toLowerCase()} operations and targeted institution outcomes.`,
    phase,
    institutionSegments: pickSegments(i),
    businessValueScore: (i % 10) + 1,
    dependencies: depIndex ? [uuidFromIndex(depIndex)] : [],
    availabilityDate: i % 4 === 0 ? `2026-${String((i % 12) + 1).padStart(2, "0")}-15` : null,
    featureOwner: ["Product", "Engineering", "Sales Engineering", "UX"][i % 4],
    tags: [domain.toLowerCase(), "roadmap", i % 2 === 0 ? "automation" : "insights"],
    demoNarrative: `Show how ${name} reduces cycle time and improves portfolio confidence.`,
    isDraft: false,
    createdAt: now,
    updatedAt: now,
  };
});

const scenarios: Scenario[] = [
  {
    id: uuidFromIndex(9001),
    name: "Regional Bank - Origination Modernization",
    narrativeArc: "Pain-to-Solution",
    institutionProfile: {
      profileText: "Regional bank modernizing commercial origination and underwriting throughput",
      assetSizeTier: "Regional",
      charterType: "Bank",
      primaryLendingVerticals: ["Commercial Real Estate", "C&I"],
      technologyMaturity: "Moderate",
      painPoints: ["manual underwriting", "slow approvals"],
    },
    selectedCapabilityIds: [uuidFromIndex(1), uuidFromIndex(2), uuidFromIndex(20)],
    steps: [
      {
        capabilityId: uuidFromIndex(1),
        talkingPoint: "Start with intake to reduce handoffs and improve submission quality.",
      },
      {
        capabilityId: uuidFromIndex(2),
        talkingPoint: "Apply AI summaries to accelerate credit package preparation.",
      },
      {
        capabilityId: uuidFromIndex(20),
        talkingPoint: "Use memo copilot to standardize decision communication.",
      },
    ],
    presenterNotes: "Focus on speed to decision and credit quality consistency.",
    createdAt: new Date(2026, 2, 1).toISOString(),
    updatedAt: new Date(2026, 2, 1).toISOString(),
  },
];

export function buildSeedStore(): Store {
  return {
    phases,
    capabilities,
    scenarios,
  };
}
