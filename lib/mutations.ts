import { Store } from "@/lib/schemas";

export function renamePhaseAndReclassify(store: Store, phaseId: string, nextDisplayName: string): Store {
  const phase = store.phases.find((row) => row.id === phaseId);
  if (!phase) return store;

  const oldDisplayName = phase.displayName;

  return {
    ...store,
    phases: store.phases.map((row) =>
      row.id === phaseId ? { ...row, displayName: nextDisplayName } : row
    ),
    capabilities: store.capabilities.map((capability) =>
      capability.phase === oldDisplayName
        ? { ...capability, phase: nextDisplayName as typeof capability.phase }
        : capability
    ),
  };
}

export function reorderPhases(store: Store, orderedIds: string[]): Store {
  const phaseMap = new Map(store.phases.map((phase) => [phase.id, phase]));
  const reordered = orderedIds
    .map((id, index) => {
      const phase = phaseMap.get(id);
      if (!phase) return null;
      return { ...phase, ringPosition: index };
    })
    .filter((phase): phase is NonNullable<typeof phase> => Boolean(phase));

  const missing = store.phases.filter((phase) => !orderedIds.includes(phase.id));

  return {
    ...store,
    phases: [...reordered, ...missing].map((phase, index) => ({ ...phase, ringPosition: index })),
  };
}
