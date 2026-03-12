"use client";

import { useEffect, useMemo, useRef } from "react";
import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation } from "d3-force";
import { zoom } from "d3-zoom";
import { select } from "d3-selection";
import { Capability } from "@/lib/schemas";

type NodeDatum = Capability & { x?: number; y?: number };

type Props = {
  capabilities: Capability[];
  selectedId: string | null;
  highlightedIds: string[];
  onSelect: (id: string) => void;
};

const domainColors: Record<string, string> = {
  Origination: "#1d63d1",
  Underwriting: "#047857",
  Closing: "#a16207",
  Servicing: "#7c3aed",
  Compliance: "#dc2626",
  Analytics: "#0f766e",
  Integration: "#334155",
};

export default function GalaxyGraph({ capabilities, selectedId, highlightedIds, onSelect }: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gRef = useRef<SVGGElement | null>(null);

  const links = useMemo(() => {
    const idSet = new Set(capabilities.map((capability) => capability.id));
    return capabilities.flatMap((capability) =>
      capability.dependencies
        .filter((dependencyId) => idSet.has(dependencyId))
        .map((dependencyId) => ({ source: dependencyId, target: capability.id }))
    );
  }, [capabilities]);

  useEffect(() => {
    if (!svgRef.current || !gRef.current) return;

    const svg = select(svgRef.current);
    const g = select(gRef.current);

    const z = zoom<SVGSVGElement, unknown>().scaleExtent([0.25, 4]).on("zoom", (event) => {
      g.attr("transform", event.transform.toString());
    });

    svg.call(z);

    return () => {
      svg.on(".zoom", null);
    };
  }, []);

  useEffect(() => {
    if (!gRef.current) return;

    const width = 980;
    const height = 560;
    const nodes: NodeDatum[] = capabilities.map((capability) => ({ ...capability }));

    const simulation = forceSimulation(nodes)
      .force("charge", forceManyBody().strength(-35))
      .force("center", forceCenter(width / 2, height / 2))
      .force("collision", forceCollide(22))
      .force("link", forceLink<NodeDatum, { source: string; target: string }>(links).id((node) => node.id).distance(80))
      .stop();

    for (let i = 0; i < 220; i += 1) {
      simulation.tick();
    }

    simulation.stop();

    const g = select(gRef.current);
    g.selectAll("*").remove();

    g.selectAll("line")
      .data(links)
      .join("line")
      .attr("x1", (line) => nodes.find((node) => node.id === line.source)?.x ?? 0)
      .attr("y1", (line) => nodes.find((node) => node.id === line.source)?.y ?? 0)
      .attr("x2", (line) => nodes.find((node) => node.id === line.target)?.x ?? 0)
      .attr("y2", (line) => nodes.find((node) => node.id === line.target)?.y ?? 0)
      .attr("stroke", (line) => {
        const selected = selectedId && (line.source === selectedId || line.target === selectedId);
        return selected ? "#f97316" : "#c7d2db";
      })
      .attr("stroke-width", (line) => {
        const selected = selectedId && (line.source === selectedId || line.target === selectedId);
        return selected ? 2.2 : 1;
      })
      .attr("opacity", (line) => {
        if (!selectedId) return 0.7;
        return line.source === selectedId || line.target === selectedId ? 1 : 0.2;
      });

    g.selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("cx", (node) => node.x ?? 0)
      .attr("cy", (node) => node.y ?? 0)
      .attr("r", (node) => 8 + node.businessValueScore * 0.7)
      .attr("fill", (node) => domainColors[node.domain] ?? "#64748b")
      .attr("stroke", (node) => {
        if (node.id === selectedId) return "#0f172a";
        if (highlightedIds.includes(node.id)) return "#16a34a";
        return "#ffffff";
      })
      .attr("stroke-width", (node) => (node.id === selectedId || highlightedIds.includes(node.id) ? 3 : 1.5))
      .attr("opacity", (node) => {
        if (highlightedIds.length === 0) return 0.95;
        return highlightedIds.includes(node.id) ? 1 : 0.22;
      })
      .attr("tabindex", 0)
      .attr("role", "button")
      .attr("aria-label", (node) => `${node.name} ${node.domain} ${node.phase}`)
      .style("cursor", "pointer")
      .on("click", (_, node) => onSelect(node.id))
      .on("keydown", (event, node) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(node.id);
        }
      });

    g.selectAll("text")
      .data(nodes)
      .join("text")
      .attr("x", (node) => (node.x ?? 0) + 10)
      .attr("y", (node) => (node.y ?? 0) + 4)
      .text((node) => node.name)
      .attr("font-size", 11)
      .attr("fill", "#374151")
      .attr("pointer-events", "none");
  }, [capabilities, selectedId, highlightedIds, links, onSelect]);

  return (
    <svg ref={svgRef} viewBox="0 0 980 560" className="galaxy-svg" aria-label="Galaxy roadmap graph">
      <g ref={gRef} />
    </svg>
  );
}
