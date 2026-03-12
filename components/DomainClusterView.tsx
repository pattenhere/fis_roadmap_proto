"use client";

import { Capability } from "@/lib/schemas";

type Props = {
  capabilities: Capability[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export default function DomainClusterView({ capabilities, selectedId, onSelect }: Props) {
  const byDomain = capabilities.reduce<Record<string, Capability[]>>((acc, capability) => {
    acc[capability.domain] = acc[capability.domain] || [];
    acc[capability.domain].push(capability);
    return acc;
  }, {});

  return (
    <div className="domain-grid" aria-label="Domain cluster view">
      {Object.entries(byDomain).map(([domain, items]) => (
        <section key={domain} className="domain-card">
          <header>
            <h4>{domain}</h4>
            <span>{items.length} nodes</span>
          </header>
          <ul>
            {items.map((capability) => (
              <li key={capability.id}>
                <button
                  type="button"
                  className={selectedId === capability.id ? "node-link selected" : "node-link"}
                  onClick={() => onSelect(capability.id)}
                >
                  <span>{capability.name}</span>
                  <small>{capability.phase}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
