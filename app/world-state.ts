import { ScenarioName, WorldState, RiskCard } from "./types";

const baselineState: WorldState = {
  timestamp: "2026-07-22T08:00:00Z",
  supplyMbd: 5.34,
  demandMbd: 5.12,
  sprDaysCover: 71,
  avgTransitDays: 19,
  brentUsd: 86,
  aiBriefing:
    "Supply remains adequate, but shipping corridors through Hormuz and the Red Sea are the top near-term volatility sources.",
  activeScenario: "baseline",
  facilities: [
    {
      id: "jamnagar",
      name: "Jamnagar Refinery",
      type: "refinery",
      lat: 22.47,
      lon: 70.07,
      status: "normal",
      throughputKbd: 1240,
    },
    {
      id: "vadinar",
      name: "Vadinar Refinery",
      type: "refinery",
      lat: 22.47,
      lon: 69.72,
      status: "normal",
      throughputKbd: 405,
    },
    {
      id: "kochi",
      name: "Kochi LNG Terminal",
      type: "import_terminal",
      lat: 9.97,
      lon: 76.27,
      status: "normal",
      throughputKbd: 180,
    },
    {
      id: "mundra",
      name: "Mundra Import Terminal",
      type: "import_terminal",
      lat: 22.84,
      lon: 69.72,
      status: "warning",
      throughputKbd: 320,
    },
    {
      id: "hormuz",
      name: "Strait of Hormuz",
      type: "chokepoint",
      lat: 26.56,
      lon: 56.25,
      status: "warning",
    },
    {
      id: "redsea",
      name: "Red Sea Corridor",
      type: "chokepoint",
      lat: 18.5,
      lon: 40.3,
      status: "warning",
    },
    {
      id: "malacca",
      name: "Strait of Malacca",
      type: "chokepoint",
      lat: 2.7,
      lon: 101.9,
      status: "normal",
    },
  ],
  routes: [
    {
      id: "iraq-jamnagar",
      name: "Basra → Jamnagar",
      fromFacilityId: "hormuz",
      toFacilityId: "jamnagar",
      risk: 72,
      commodity: "Crude",
    },
    {
      id: "saudi-vadinar",
      name: "Ras Tanura → Vadinar",
      fromFacilityId: "hormuz",
      toFacilityId: "vadinar",
      risk: 68,
      commodity: "Crude",
    },
    {
      id: "med-kochi",
      name: "Suez/Red Sea → Kochi",
      fromFacilityId: "redsea",
      toFacilityId: "kochi",
      risk: 61,
      commodity: "LNG",
    },
    {
      id: "seasia-mundra",
      name: "SE Asia → Mundra",
      fromFacilityId: "malacca",
      toFacilityId: "mundra",
      risk: 34,
      commodity: "Products",
    },
  ],
  vessels: [
    {
      id: "v1",
      name: "MT Sagar Prerna",
      commodity: "Crude",
      fromFacilityId: "hormuz",
      toFacilityId: "jamnagar",
      progress: 0.35,
    },
    {
      id: "v2",
      name: "MT Bharat One",
      commodity: "Crude",
      fromFacilityId: "hormuz",
      toFacilityId: "vadinar",
      progress: 0.56,
    },
    {
      id: "v3",
      name: "LNG Samudra",
      commodity: "LNG",
      fromFacilityId: "redsea",
      toFacilityId: "kochi",
      progress: 0.28,
    },
  ],
  events: [
    {
      id: "e1",
      headline: "Insurance premiums rise for tankers transiting Hormuz",
      affectedRoute: "Basra → Jamnagar",
      commodity: "Crude",
      severity: 79,
      impact: "Freight +12%, delivery windows widening by 1-2 days.",
    },
    {
      id: "e2",
      headline: "Port delays reported in Jeddah and Suez queue",
      affectedRoute: "Suez/Red Sea → Kochi",
      commodity: "LNG",
      severity: 64,
      impact: "Rerouting pressure expected over next 72h.",
    },
    {
      id: "e3",
      headline: "Cyclone watch in Arabian Sea",
      affectedRoute: "Ras Tanura → Vadinar",
      commodity: "Crude",
      severity: 58,
      impact: "Potential anchorage restrictions near west coast ports.",
    },
  ],
  routeAlternatives: [
    "Basra → Jamnagar (primary)",
    "West Africa blend via Cape route",
    "US Gulf cargo swap via Singapore",
  ],
  procurementOptions: [
    { source: "Iraq Basrah Medium", volumeKbd: 320, costDeltaUsdBbl: 0.8, riskScore: 70 },
    { source: "UAE Murban", volumeKbd: 260, costDeltaUsdBbl: 1.2, riskScore: 62 },
    { source: "US Gulf WTI Mix", volumeKbd: 180, costDeltaUsdBbl: 2.1, riskScore: 41 },
  ],
  sprRecommendation:
    "Hold SPR draw at 0.0 mbd. Pre-authorize 0.25 mbd emergency release trigger if dual chokepoint severity exceeds 85 for >24h.",
  agentStatuses: [
    { agent: "News", status: "tracking", confidence: 0.91, trace: "18 events normalized in last hour." },
    { agent: "Shipping", status: "watch", confidence: 0.86, trace: "3 vessel ETAs drifting +6h avg." },
    { agent: "Weather", status: "watch", confidence: 0.79, trace: "Arabian Sea pressure anomaly building." },
    { agent: "Risk", status: "tracking", confidence: 0.93, trace: "Top risk remains Hormuz insurance spread." },
    { agent: "Procurement", status: "tracking", confidence: 0.87, trace: "US Gulf swap remains best hedge." },
    { agent: "SPR", status: "tracking", confidence: 0.9, trace: "No drawdown trigger breached." },
  ],
};

const scenarioPatches: Record<ScenarioName, Partial<WorldState>> = {
  baseline: {
    supplyMbd: 5.34,
    demandMbd: 5.12,
    sprDaysCover: 71,
    avgTransitDays: 19,
    brentUsd: 86,
    aiBriefing:
      "Supply remains adequate, but shipping corridors through Hormuz and the Red Sea are the top near-term volatility sources.",
    routeAlternatives: [
      "Basra → Jamnagar (primary)",
      "West Africa blend via Cape route",
      "US Gulf cargo swap via Singapore",
    ],
    sprRecommendation:
      "Hold SPR draw at 0.0 mbd. Pre-authorize 0.25 mbd emergency release trigger if dual chokepoint severity exceeds 85 for >24h.",
  },
  hormuz_closure: {
    supplyMbd: 4.71,
    demandMbd: 5.12,
    sprDaysCover: 58,
    avgTransitDays: 28,
    brentUsd: 112,
    aiBriefing:
      "Hormuz closure shock: immediate supply deficit likely within 3 days unless alternate Atlantic cargoes are secured.",
    routeAlternatives: [
      "West Africa → Jamnagar via Cape",
      "US Gulf → Kochi LNG substitution",
      "SPR drawdown + domestic refinery run optimization",
    ],
    sprRecommendation:
      "Initiate controlled SPR release at 0.45 mbd for 14 days while procurement shifts to Atlantic basin.",
  },
  red_sea_disruption: {
    supplyMbd: 4.95,
    demandMbd: 5.12,
    sprDaysCover: 65,
    avgTransitDays: 24,
    brentUsd: 101,
    aiBriefing:
      "Red Sea disruption is lengthening routes and pushing freight costs; inventory buffers remain manageable this week.",
    routeAlternatives: [
      "Cape reroute for LNG cargoes",
      "Qatar spot LNG rebalancing",
      "Domestic demand-side peak shaving",
    ],
    sprRecommendation:
      "No immediate drawdown. Stage 0.2 mbd release authority if LNG terminal utilization drops below 82%.",
  },
  opec_cut: {
    supplyMbd: 5.02,
    demandMbd: 5.12,
    sprDaysCover: 67,
    avgTransitDays: 20,
    brentUsd: 106,
    aiBriefing:
      "OPEC cut risk is price-led rather than logistics-led; prioritize diversified term contracts over emergency routing.",
    routeAlternatives: [
      "Increase UAE Murban term share",
      "Spot Latin American medium sour",
      "Reduce low-margin product exports",
    ],
    sprRecommendation:
      "Preserve SPR volumes, avoid discretionary draws, hedge procurement through medium-term fixed contracts.",
  },
  port_congestion: {
    supplyMbd: 5.08,
    demandMbd: 5.12,
    sprDaysCover: 69,
    avgTransitDays: 27,
    brentUsd: 94,
    aiBriefing:
      "Port congestion is causing cascading delays at import terminals; throughput optimization can offset most impact.",
    routeAlternatives: [
      "Divert to east coast terminal slots",
      "Increase coastal shuttle movements",
      "Prioritize high-yield refinery feedstock windows",
    ],
    sprRecommendation:
      "No broad release. Use tactical 0.1 mbd swap loans to congested refiners with 7-day return terms.",
  },
  cyclone: {
    supplyMbd: 4.88,
    demandMbd: 5.12,
    sprDaysCover: 63,
    avgTransitDays: 25,
    brentUsd: 99,
    aiBriefing:
      "Cyclone scenario could disrupt west coast berthing for 48-72h; pre-position inventories inland.",
    routeAlternatives: [
      "Shift inbound cargo to east coast deepwater ports",
      "Temporarily increase rail draw from inland stocks",
      "Use Kochi LNG as balancing node",
    ],
    sprRecommendation:
      "Authorize contingent SPR draw up to 0.25 mbd if weather closure exceeds 48h and refinery intake drops below target.",
  },
};

function riskFromState(state: WorldState): RiskCard[] {
  const eventCards = state.events.map((event) => ({
    id: event.id,
    title: event.headline,
    severity: event.severity,
    whatHappened: event.impact,
    whyItMatters: `${event.affectedRoute} carries ${event.commodity} volumes that feed core west-coast demand centers.`,
    whatNext:
      state.activeScenario === "baseline"
        ? "Monitor route stress and prepare contingent cargo swaps."
        : `Execute scenario playbook for ${state.activeScenario.replaceAll("_", " ")} and rebalance procurement in next 12h.`,
  }));

  const balanceGap = Number((state.demandMbd - state.supplyMbd).toFixed(2));
  const systemCard: RiskCard = {
    id: "system-balance",
    title: "National supply-demand balance",
    severity: Math.min(95, Math.max(35, Math.round(50 + balanceGap * 65))),
    whatHappened: `Current modeled balance is ${balanceGap > 0 ? "deficit" : "surplus"} ${Math.abs(balanceGap).toFixed(2)} mbd.`,
    whyItMatters: "Persistent deficit accelerates SPR draw and raises delivered fuel prices.",
    whatNext: "Re-price cargo slate and trigger top-ranked procurement alternative if deficit persists >24h.",
  };

  return [...eventCards, systemCard].sort((a, b) => b.severity - a.severity).slice(0, 5);
}

export function getInitialWorldState(): WorldState {
  return structuredClone(baselineState);
}

export function applyScenario(current: WorldState, scenario: ScenarioName): WorldState {
  const patch = scenarioPatches[scenario];
  const next = {
    ...current,
    ...patch,
    activeScenario: scenario,
    timestamp: new Date().toISOString(),
    facilities: current.facilities.map((facility) => {
      if (scenario === "hormuz_closure" && facility.id === "hormuz") {
        return { ...facility, status: "critical" as const };
      }
      if (scenario === "red_sea_disruption" && facility.id === "redsea") {
        return { ...facility, status: "critical" as const };
      }
      if (scenario === "cyclone" && (facility.id === "mundra" || facility.id === "vadinar")) {
        return { ...facility, status: "warning" as const };
      }
      if (facility.type === "chokepoint") {
        return { ...facility, status: "warning" as const };
      }
      return { ...facility, status: "normal" as const };
    }),
    events: current.events.map((event, index) => ({
      ...event,
      severity: Math.min(
        98,
        Math.max(40, event.severity + (scenario === "baseline" ? -6 : 9) + index * 2),
      ),
    })),
  };

  next.agentStatuses = next.agentStatuses.map((agent) => {
    if (scenario === "baseline") {
      return { ...agent, status: "tracking", confidence: Math.min(0.96, agent.confidence + 0.02) };
    }
    if (agent.agent === "Risk" || agent.agent === "Shipping") {
      return { ...agent, status: "alert", confidence: Math.min(0.97, agent.confidence + 0.03) };
    }
    return { ...agent, status: "watch", confidence: Math.max(0.72, agent.confidence - 0.02) };
  });

  next.procurementOptions = next.procurementOptions
    .map((option, index) => ({
      ...option,
      costDeltaUsdBbl: Number((option.costDeltaUsdBbl + (scenario === "baseline" ? 0 : 0.5 + index * 0.4)).toFixed(1)),
      riskScore: Math.min(95, option.riskScore + (scenario === "baseline" ? -8 : 6 - index * 3)),
    }))
    .sort((a, b) => a.riskScore - b.riskScore)
    .slice(0, 3);

  return next;
}

export function buildTopRisks(state: WorldState): RiskCard[] {
  return riskFromState(state);
}

export function getCopilotResponse(message: string, state: WorldState): string {
  const prompt = message.toLowerCase();

  if (prompt.includes("top") && prompt.includes("risk")) {
    const topRisk = buildTopRisks(state)[0];
    return `Top risk is "${topRisk.title}" (${topRisk.severity}/100). Why: ${topRisk.whyItMatters} Next: ${topRisk.whatNext}`;
  }

  if (prompt.includes("spr") || prompt.includes("reserve")) {
    return `SPR now sits at ${state.sprDaysCover} days cover. Recommendation: ${state.sprRecommendation}`;
  }

  if (prompt.includes("route") || prompt.includes("reroute")) {
    return `Scenario ${state.activeScenario.replaceAll("_", " ")} alternatives: ${state.routeAlternatives.join("; ")}.`;
  }

  if (prompt.includes("price") || prompt.includes("brent")) {
    return `Modeled Brent under ${state.activeScenario.replaceAll("_", " ")} is $${state.brentUsd}/bbl with avg transit ${state.avgTransitDays} days.`;
  }

  return `Current snapshot: supply ${state.supplyMbd.toFixed(2)} mbd vs demand ${state.demandMbd.toFixed(2)} mbd, SPR ${state.sprDaysCover} days, active scenario ${state.activeScenario.replaceAll("_", " ")}. Ask about risks, routes, SPR, or price.`;
}
