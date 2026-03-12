import { create } from "zustand";
import { Capability } from "@/lib/schemas";

export type ViewMode = "galaxy" | "domain";

type UiState = {
  viewMode: ViewMode;
  selectedCapabilityId: string | null;
  highlightedCapabilityIds: string[];
  filters: {
    domains: string[];
    phases: string[];
    segments: string[];
    minBusinessValue: number;
    availableOnly: boolean;
  };
  setViewMode: (next: ViewMode) => void;
  setSelectedCapabilityId: (id: string | null) => void;
  setHighlightedCapabilityIds: (ids: string[]) => void;
  toggleFilterItem: (key: "domains" | "phases" | "segments", value: string) => void;
  setMinBusinessValue: (value: number) => void;
  setAvailableOnly: (value: boolean) => void;
  resetFilters: () => void;
  setFilters: (next: UiState["filters"]) => void;
  getFilteredCapabilities: (capabilities: Capability[]) => Capability[];
};

const defaultFilters = {
  domains: [] as string[],
  phases: [] as string[],
  segments: [] as string[],
  minBusinessValue: 1,
  availableOnly: false,
};

function isAvailable(date: string | null): boolean {
  if (!date) return false;
  return new Date(date).getTime() <= Date.now();
}

export const useUiStore = create<UiState>((set, get) => ({
  viewMode: "galaxy",
  selectedCapabilityId: null,
  highlightedCapabilityIds: [],
  filters: defaultFilters,
  setViewMode: (next) => set({ viewMode: next }),
  setSelectedCapabilityId: (id) => set({ selectedCapabilityId: id }),
  setHighlightedCapabilityIds: (ids) => set({ highlightedCapabilityIds: ids }),
  toggleFilterItem: (key, value) => {
    const current = get().filters[key];
    const exists = current.includes(value);
    const next = exists ? current.filter((item) => item !== value) : [...current, value];
    set({ filters: { ...get().filters, [key]: next } });
  },
  setMinBusinessValue: (value) => set({ filters: { ...get().filters, minBusinessValue: value } }),
  setAvailableOnly: (value) => set({ filters: { ...get().filters, availableOnly: value } }),
  resetFilters: () => set({ filters: defaultFilters }),
  setFilters: (next) => set({ filters: { ...next } }),
  getFilteredCapabilities: (capabilities) => {
    const { filters } = get();
    return capabilities.filter((capability) => {
      if (filters.domains.length > 0 && !filters.domains.includes(capability.domain)) return false;
      if (filters.phases.length > 0 && !filters.phases.includes(capability.phase)) return false;
      if (
        filters.segments.length > 0 &&
        !capability.institutionSegments.some((segment) => filters.segments.includes(segment))
      ) {
        return false;
      }
      if (capability.businessValueScore < filters.minBusinessValue) return false;
      if (filters.availableOnly && !isAvailable(capability.availabilityDate)) return false;
      return true;
    });
  },
}));
