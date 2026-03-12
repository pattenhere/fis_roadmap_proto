"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import DomainClusterView from "@/components/DomainClusterView";
import GalaxyGraph from "@/components/GalaxyGraph";
import { Capability, Phase, Scenario } from "@/lib/schemas";
import { useUiStore } from "@/lib/uiStore";
import { decodeShareState, encodeShareState } from "@/lib/urlState";

type SimulationRow = {
  capabilityId: string;
  score: number;
  rationale: string;
  talkingPoints: string[];
  capability: Capability;
};

const domains = ["Origination", "Underwriting", "Closing", "Servicing", "Compliance", "Analytics", "Integration"];
const segments = ["CommunityBank", "RegionalBank", "CreditUnion", "CommercialLender", "AgriLender"];

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed request: ${url}`);
  return response.json() as Promise<T>;
}

export default function PrototypeApp() {
  const [capabilities, setCapabilities] = useState<Capability[]>([]);
  const [phases, setPhases] = useState<Phase[]>([]);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [simRows, setSimRows] = useState<SimulationRow[]>([]);
  const [scenarioName, setScenarioName] = useState("");
  const [profileText, setProfileText] = useState("Regional bank focused on C&I underwriting modernization");
  const [activeScenarioId, setActiveScenarioId] = useState<string | undefined>(undefined);
  const [shareUrl, setShareUrl] = useState("");

  const {
    viewMode,
    selectedCapabilityId,
    highlightedCapabilityIds,
    filters,
    setViewMode,
    setSelectedCapabilityId,
    setHighlightedCapabilityIds,
    toggleFilterItem,
    setMinBusinessValue,
    setAvailableOnly,
    setFilters,
    getFilteredCapabilities,
    resetFilters,
  } = useUiStore();

  const selectedCapability = useMemo(
    () => capabilities.find((capability) => capability.id === selectedCapabilityId) ?? null,
    [capabilities, selectedCapabilityId]
  );

  const filteredCapabilities = useMemo(
    () => getFilteredCapabilities(capabilities),
    [capabilities, getFilteredCapabilities]
  );

  async function refreshAll(): Promise<void> {
    const [capabilityRows, phaseRows, scenarioRows] = await Promise.all([
      getJson<Capability[]>("/api/capabilities"),
      getJson<Phase[]>("/api/phases"),
      getJson<Scenario[]>("/api/scenarios"),
    ]);
    setCapabilities(capabilityRows);
    setPhases(phaseRows.sort((a, b) => a.ringPosition - b.ringPosition));
    setScenarios(scenarioRows);
  }

  useEffect(() => {
    refreshAll().catch((error) => {
      console.error(error);
    });
  }, []);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("s");
    if (param) {
      try {
        const decoded = decodeShareState(param);
        setFilters(decoded.filters);
        setViewMode(decoded.viewMode);
        setHighlightedCapabilityIds(decoded.highlightedIds ?? []);
        setActiveScenarioId(decoded.scenarioId);
        return;
      } catch {
        // ignore malformed share states
      }
    }

    const saved = window.localStorage.getItem("roadmap-v05-ui-state");
    if (!saved) return;

    try {
      const decoded = decodeShareState(saved);
      setFilters(decoded.filters);
      setViewMode(decoded.viewMode);
      setHighlightedCapabilityIds(decoded.highlightedIds ?? []);
      setActiveScenarioId(decoded.scenarioId);
    } catch {
      // ignore malformed local state
    }
  }, [setFilters, setHighlightedCapabilityIds, setViewMode]);

  useEffect(() => {
    try {
      const encoded = encodeShareState({
        filters,
        viewMode,
        scenarioId: activeScenarioId,
        highlightedIds: highlightedCapabilityIds,
      });
      window.localStorage.setItem("roadmap-v05-ui-state", encoded);
    } catch {
      // ignore serialization failure
    }
  }, [filters, viewMode, activeScenarioId, highlightedCapabilityIds]);

  async function runSimulation(): Promise<void> {
    const response = await fetch("/api/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profile: {
          profileText,
          assetSizeTier: "Regional",
          charterType: "Commercial",
          primaryLendingVerticals: ["C&I", "Commercial Real Estate"],
          technologyMaturity: "Moderate",
          painPoints: ["manual underwriting", "slow approvals"],
        },
        topN: 10,
      }),
    });

    const body = (await response.json()) as { results: SimulationRow[] };
    setSimRows(body.results || []);
    setHighlightedCapabilityIds((body.results || []).map((item) => item.capabilityId));
  }

  async function saveScenario(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!scenarioName.trim()) return;

    const body = {
      name: scenarioName,
      narrativeArc: "Custom",
      institutionProfile: {
        profileText,
        assetSizeTier: "Regional",
        charterType: "Commercial",
        primaryLendingVerticals: ["C&I"],
        technologyMaturity: "Moderate",
        painPoints: ["manual underwriting"],
      },
      selectedCapabilityIds: highlightedCapabilityIds,
      steps: highlightedCapabilityIds.slice(0, 10).map((id) => ({
        capabilityId: id,
        talkingPoint: simRows.find((row) => row.capabilityId === id)?.talkingPoints?.[0] || "Capability highlight",
      })),
      presenterNotes: "Generated from v0.5 simulator.",
    };

    const response = await fetch("/api/scenarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) return;
    const created = (await response.json()) as Scenario;
    setScenarioName("");
    setActiveScenarioId(created.id);
    await refreshAll();
  }

  async function createShareUrl(): Promise<void> {
    try {
      const encoded = encodeShareState({
        filters,
        viewMode,
        scenarioId: activeScenarioId,
        highlightedIds: highlightedCapabilityIds,
      });
      const response = await fetch(`/api/export/state?state=${encodeURIComponent(encoded)}`);
      const body = (await response.json()) as { shareUrl?: string };
      if (body.shareUrl) setShareUrl(body.shareUrl);
    } catch (error) {
      console.error(error);
      setShareUrl("State too large to share");
    }
  }

  async function addPhase(): Promise<void> {
    const label = window.prompt("New phase display name", "H1 2028");
    if (!label) return;
    const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    await fetch("/api/phases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        displayName: label,
        startDate: null,
        endDate: null,
        color: "#0f766e",
        ringPosition: phases.length,
        isArchived: false,
      }),
    });

    await refreshAll();
  }

  async function renamePhase(phase: Phase): Promise<void> {
    const nextName = window.prompt("Rename phase", phase.displayName);
    if (!nextName || nextName === phase.displayName) return;

    await fetch(`/api/phases/${phase.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName: nextName }),
    });

    await refreshAll();
  }

  async function movePhase(phaseId: string, direction: -1 | 1): Promise<void> {
    const ordered = [...phases].sort((a, b) => a.ringPosition - b.ringPosition).map((phase) => phase.id);
    const index = ordered.indexOf(phaseId);
    const swapIndex = index + direction;
    if (index < 0 || swapIndex < 0 || swapIndex >= ordered.length) return;

    [ordered[index], ordered[swapIndex]] = [ordered[swapIndex], ordered[index]];

    await fetch("/api/phases/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: ordered }),
    });

    await refreshAll();
  }

  async function archivePhase(phase: Phase): Promise<void> {
    if (!window.confirm(`Archive ${phase.displayName}?`)) return;

    await fetch(`/api/phases/${phase.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: true }),
    });

    await refreshAll();
  }

  async function saveCapabilityEdits(formData: FormData): Promise<void> {
    if (!selectedCapability) return;
    const nextPhase = String(formData.get("phase") || selectedCapability.phase);
    const nextValue = Number(formData.get("businessValue") || selectedCapability.businessValueScore);
    const nextOwner = String(formData.get("featureOwner") || selectedCapability.featureOwner);

    await fetch(`/api/capabilities/${selectedCapability.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phase: nextPhase,
        businessValueScore: nextValue,
        featureOwner: nextOwner,
      }),
    });

    await refreshAll();
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <button className="icon-btn" type="button" aria-label="Open menu">
            <svg aria-hidden="true"><use href="/icons.svg#icon-menu" /></svg>
          </button>
          <div className="brand-lockup">
            <span className="brand-mark">FIS</span>
            <span className="brand-name">Commercial Loan Servicing</span>
          </div>
        </div>
        <div className="topbar-right">
          <button className="icon-btn" type="button" aria-label="Search">
            <svg aria-hidden="true"><use href="/icons.svg#icon-search" /></svg>
          </button>
          <div className="profile-pill">FL</div>
        </div>
      </header>

      <header className="context-header">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <a href="#">Home</a>
          <span className="crumb-sep">›</span>
          <a href="#">Yellow Motors</a>
          <span className="crumb-sep">›</span>
          <span>Galaxy Roadmap</span>
        </nav>
        <div className="facility-row">
          <div className="facility-headline-wrap">
            <h1 className="facility-title">Galaxy Roadmap v0.5</h1>
            <span className="status-chip">Active</span>
          </div>
          <div className="facility-actions">
            <button className="link-action" type="button" onClick={createShareUrl}>
              Generate Share URL
            </button>
            <button className="outline-action" type="button" onClick={runSimulation}>
              Run Simulator
            </button>
          </div>
        </div>
      </header>

      <div className="workspace">
        <aside className="left-nav" aria-label="Section navigation">
          <button className="nav-item active" type="button">
            <svg aria-hidden="true"><use href="/icons.svg#icon-payoff" /></svg>
            <span>Galaxy Explorer</span>
          </button>
          <button className="nav-item" type="button">
            <svg aria-hidden="true"><use href="/icons.svg#icon-risk" /></svg>
            <span>Phase Manager</span>
          </button>
          <button className="nav-item" type="button">
            <svg aria-hidden="true"><use href="/icons.svg#icon-history" /></svg>
            <span>Scenarios</span>
          </button>
        </aside>

        <main className="content-area">
          <section className="panel board-panel">
            <div className="panel-header">
              <h2>Roadmap Visualization</h2>
              <div className="view-toggle" role="tablist" aria-label="Visualization mode">
                <button type="button" onClick={() => setViewMode("galaxy")} className={viewMode === "galaxy" ? "active" : ""}>
                  Galaxy View
                </button>
                <button type="button" onClick={() => setViewMode("domain")} className={viewMode === "domain" ? "active" : ""}>
                  Domain Cluster View
                </button>
              </div>
            </div>

            <div className="filters-grid" aria-label="Filter controls">
              <div>
                <strong>Domain</strong>
                <div className="chip-row">
                  {domains.map((domain) => (
                    <button
                      type="button"
                      key={domain}
                      className={filters.domains.includes(domain) ? "chip selected" : "chip"}
                      onClick={() => toggleFilterItem("domains", domain)}
                    >
                      {domain}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <strong>Phase</strong>
                <div className="chip-row">
                  {phases.map((phase) => (
                    <button
                      type="button"
                      key={phase.id}
                      className={filters.phases.includes(phase.displayName) ? "chip selected" : "chip"}
                      onClick={() => toggleFilterItem("phases", phase.displayName)}
                    >
                      {phase.displayName}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <strong>Institution Segment</strong>
                <div className="chip-row">
                  {segments.map((segment) => (
                    <button
                      type="button"
                      key={segment}
                      className={filters.segments.includes(segment) ? "chip selected" : "chip"}
                      onClick={() => toggleFilterItem("segments", segment)}
                    >
                      {segment}
                    </button>
                  ))}
                </div>
              </div>

              <div className="range-row">
                <label>
                  Min Business Value: {filters.minBusinessValue}
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={filters.minBusinessValue}
                    onChange={(event) => setMinBusinessValue(Number(event.target.value))}
                  />
                </label>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={filters.availableOnly}
                    onChange={(event) => setAvailableOnly(event.target.checked)}
                  />
                  Available only
                </label>
                <button type="button" className="text-btn" onClick={resetFilters}>
                  Reset filters
                </button>
              </div>
            </div>

            {viewMode === "galaxy" ? (
              <GalaxyGraph
                capabilities={filteredCapabilities}
                selectedId={selectedCapabilityId}
                highlightedIds={highlightedCapabilityIds}
                onSelect={setSelectedCapabilityId}
              />
            ) : (
              <DomainClusterView
                capabilities={filteredCapabilities}
                selectedId={selectedCapabilityId}
                onSelect={setSelectedCapabilityId}
              />
            )}
          </section>

          <section className="panel subpanel">
            <h3>Phase Manager</h3>
            <button type="button" className="text-btn" onClick={addPhase}>
              + Add Phase
            </button>
            <ul className="phase-list">
              {phases.map((phase) => (
                <li key={phase.id}>
                  <span>
                    {phase.displayName} {phase.isArchived ? "(Archived)" : ""}
                  </span>
                  <div>
                    <button type="button" onClick={() => movePhase(phase.id, -1)}>
                      ↑
                    </button>
                    <button type="button" onClick={() => movePhase(phase.id, 1)}>
                      ↓
                    </button>
                    <button type="button" onClick={() => renamePhase(phase)}>
                      Rename
                    </button>
                    {!phase.isArchived && (
                      <button type="button" onClick={() => archivePhase(phase)}>
                        Archive
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel subpanel">
            <h3>Institution Simulator</h3>
            <textarea
              value={profileText}
              onChange={(event) => setProfileText(event.target.value)}
              rows={3}
              placeholder="Describe institution profile"
            />
            <button className="outline-action" type="button" onClick={runSimulation}>
              Analyze & Highlight
            </button>
            <ul className="sim-list">
              {simRows.map((row) => (
                <li key={row.capabilityId}>
                  <strong>{row.capability.name}</strong>
                  <span>Score: {row.score}</span>
                  <p>{row.rationale}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel subpanel">
            <h3>Scenario Builder Lite</h3>
            <form onSubmit={saveScenario} className="scenario-form">
              <input
                value={scenarioName}
                onChange={(event) => setScenarioName(event.target.value)}
                placeholder="Scenario name"
                required
              />
              <button type="submit">Save Scenario</button>
            </form>
            <label>
              Replay Scenario
              <select
                value={activeScenarioId ?? ""}
                onChange={(event) => {
                  const id = event.target.value || undefined;
                  setActiveScenarioId(id);
                  const scenario = scenarios.find((row) => row.id === id);
                  if (scenario) setHighlightedCapabilityIds(scenario.selectedCapabilityIds);
                }}
              >
                <option value="">Select scenario</option>
                {scenarios.map((scenario) => (
                  <option key={scenario.id} value={scenario.id}>
                    {scenario.name}
                  </option>
                ))}
              </select>
            </label>
            {shareUrl ? <p className="share-url">Share URL: {shareUrl}</p> : null}
          </section>
        </main>
      </div>

      {selectedCapability ? (
        <aside className="detail-drawer" aria-label="Capability detail">
          <h3>{selectedCapability.name}</h3>
          <p>{selectedCapability.description}</p>
          <dl>
            <dt>Domain</dt>
            <dd>{selectedCapability.domain}</dd>
            <dt>Phase</dt>
            <dd>{selectedCapability.phase}</dd>
            <dt>Business Value</dt>
            <dd>{selectedCapability.businessValueScore}/10</dd>
            <dt>Segments</dt>
            <dd>{selectedCapability.institutionSegments.join(", ")}</dd>
            <dt>Dependencies</dt>
            <dd>{selectedCapability.dependencies.length || "None"}</dd>
          </dl>
          <form
            className="drawer-form"
            onSubmit={async (event) => {
              event.preventDefault();
              await saveCapabilityEdits(new FormData(event.currentTarget));
            }}
          >
            <label>
              Phase
              <select name="phase" defaultValue={selectedCapability.phase}>
                {phases.map((phase) => (
                  <option key={phase.id} value={phase.displayName}>
                    {phase.displayName}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Business Value
              <input
                type="number"
                name="businessValue"
                min={1}
                max={10}
                defaultValue={selectedCapability.businessValueScore}
              />
            </label>
            <label>
              Feature Owner
              <input name="featureOwner" defaultValue={selectedCapability.featureOwner} />
            </label>
            <button type="submit">Save Metadata</button>
          </form>
          <button type="button" onClick={() => setSelectedCapabilityId(null)}>
            Close
          </button>
        </aside>
      ) : null}
    </div>
  );
}
