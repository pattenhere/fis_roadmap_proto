import { z } from "zod";

export const domainValues = [
  "Origination",
  "Underwriting",
  "Closing",
  "Servicing",
  "Compliance",
  "Analytics",
  "Integration",
] as const;

export const phaseValues = ["Current", "Alpha", "Beta", "GA", "Vision"] as const;

export const institutionSegmentValues = [
  "CommunityBank",
  "RegionalBank",
  "CreditUnion",
  "CommercialLender",
  "AgriLender",
] as const;

export const DomainSchema = z.enum(domainValues);
export const PhaseValueSchema = z.string().min(2);
export const InstitutionSegmentSchema = z.enum(institutionSegmentValues);

export const PhaseSchema = z.object({
  id: z.string().min(2),
  displayName: z.string().min(2),
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
  color: z.string().min(3),
  ringPosition: z.number().int().min(0),
  isArchived: z.boolean(),
});

export const CapabilitySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(3),
  domain: DomainSchema,
  description: z.string().min(5),
  phase: PhaseValueSchema,
  institutionSegments: z.array(InstitutionSegmentSchema).min(1),
  businessValueScore: z.number().int().min(1).max(10),
  dependencies: z.array(z.string().uuid()),
  availabilityDate: z.string().nullable(),
  featureOwner: z.string().min(2),
  tags: z.array(z.string()).default([]),
  demoNarrative: z.string().default(""),
  isDraft: z.boolean().default(false),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const ScenarioStepSchema = z.object({
  capabilityId: z.string().uuid(),
  talkingPoint: z.string().min(3),
});

export const InstitutionProfileSchema = z.object({
  profileText: z.string().optional().default(""),
  assetSizeTier: z.string().default("Mid"),
  charterType: z.string().default("Commercial"),
  primaryLendingVerticals: z.array(z.string()).default([]),
  technologyMaturity: z.string().default("Moderate"),
  painPoints: z.array(z.string()).default([]),
});

export const ScenarioSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(3),
  narrativeArc: z.enum([
    "Pain-to-Solution",
    "Competitive Differentiation",
    "Innovation Journey",
    "Custom",
  ]),
  institutionProfile: InstitutionProfileSchema,
  selectedCapabilityIds: z.array(z.string().uuid()).default([]),
  steps: z.array(ScenarioStepSchema).default([]),
  presenterNotes: z.string().default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const StoreSchema = z.object({
  phases: z.array(PhaseSchema),
  capabilities: z.array(CapabilitySchema),
  scenarios: z.array(ScenarioSchema),
});

export const CapabilityCreateSchema = CapabilitySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  dependencies: true,
}).extend({
  dependencies: z.array(z.string().uuid()).optional().default([]),
});

export const CapabilityPatchSchema = CapabilityCreateSchema.partial();

export const PhaseCreateSchema = PhaseSchema;

export const PhasePatchSchema = PhaseSchema.partial().omit({ id: true });

export const ScenarioCreateSchema = ScenarioSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const SimulateRequestSchema = z.object({
  profile: InstitutionProfileSchema,
  topN: z.number().int().min(1).max(20).default(10),
});

export type Domain = z.infer<typeof DomainSchema>;
export type PhaseValue = z.infer<typeof PhaseValueSchema>;
export type InstitutionSegment = z.infer<typeof InstitutionSegmentSchema>;
export type Capability = z.infer<typeof CapabilitySchema>;
export type Phase = z.infer<typeof PhaseSchema>;
export type Scenario = z.infer<typeof ScenarioSchema>;
export type Store = z.infer<typeof StoreSchema>;
export type SimulationRequest = z.infer<typeof SimulateRequestSchema>;
