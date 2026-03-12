export type ShareState = {
  filters: {
    domains: string[];
    phases: string[];
    segments: string[];
    minBusinessValue: number;
    availableOnly: boolean;
  };
  viewMode: "galaxy" | "domain";
  scenarioId?: string;
  highlightedIds?: string[];
};

const MAX_STATE_PARAM_LENGTH = 1800;

function toBase64Url(value: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(value, "utf8").toString("base64url");
  }
  return btoa(value).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(value, "base64url").toString("utf8");
  }
  const padded = value + "=".repeat((4 - (value.length % 4)) % 4);
  return atob(padded.replaceAll("-", "+").replaceAll("_", "/"));
}

export function encodeShareState(state: ShareState): string {
  const compact = {
    f: {
      d: state.filters.domains,
      p: state.filters.phases,
      s: state.filters.segments,
      b: state.filters.minBusinessValue,
      a: state.filters.availableOnly ? 1 : 0,
    },
    v: state.viewMode,
    c: state.scenarioId,
    h: state.highlightedIds ?? [],
  };

  const encoded = toBase64Url(JSON.stringify(compact));
  if (encoded.length > MAX_STATE_PARAM_LENGTH) {
    throw new Error("State too large to encode in URL");
  }

  return encoded;
}

export function decodeShareState(value: string): ShareState {
  const decoded = JSON.parse(fromBase64Url(value));

  return {
    filters: {
      domains: decoded?.f?.d ?? [],
      phases: decoded?.f?.p ?? [],
      segments: decoded?.f?.s ?? [],
      minBusinessValue: Number(decoded?.f?.b ?? 1),
      availableOnly: Boolean(decoded?.f?.a),
    },
    viewMode: decoded?.v === "domain" ? "domain" : "galaxy",
    scenarioId: decoded?.c,
    highlightedIds: Array.isArray(decoded?.h) ? decoded.h : [],
  };
}

export function maxShareStateLength(): number {
  return MAX_STATE_PARAM_LENGTH;
}
