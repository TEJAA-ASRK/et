export type FacilityType = "refinery" | "import_terminal" | "chokepoint";

export type Facility = {
  id: string;
  name: string;
  type: FacilityType;
  lat: number;
  lon: number;
  status: "normal" | "warning" | "critical";
  throughputKbd?: number;
};

export type Vessel = {
  id: string;
  name: string;
  commodity: string;
  fromFacilityId: string;
  toFacilityId: string;
  progress: number;
};

export type Route = {
  id: string;
  name: string;
  fromFacilityId: string;
  toFacilityId: string;
  risk: number;
  commodity: string;
};

export type GeoEvent = {
  id: string;
  headline: string;
  affectedRoute: string;
  commodity: string;
  severity: number;
  impact: string;
};

export type RiskCard = {
  id: string;
  title: string;
  severity: number;
  whatHappened: string;
  whyItMatters: string;
  whatNext: string;
};

export type ProcurementOption = {
  source: string;
  volumeKbd: number;
  costDeltaUsdBbl: number;
  riskScore: number;
};

export type AgentStatus = {
  agent: string;
  status: "tracking" | "watch" | "alert";
  confidence: number;
  trace: string;
};

export type ScenarioName =
  | "baseline"
  | "hormuz_closure"
  | "red_sea_disruption"
  | "opec_cut"
  | "port_congestion"
  | "cyclone";

export type WorldState = {
  timestamp: string;
  supplyMbd: number;
  demandMbd: number;
  sprDaysCover: number;
  avgTransitDays: number;
  brentUsd: number;
  aiBriefing: string;
  activeScenario: ScenarioName;
  facilities: Facility[];
  routes: Route[];
  vessels: Vessel[];
  events: GeoEvent[];
  routeAlternatives: string[];
  procurementOptions: ProcurementOption[];
  sprRecommendation: string;
  agentStatuses: AgentStatus[];
};
