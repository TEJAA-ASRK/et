"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

type ScenarioKey =
  | "baseline"
  | "hormuzClosure"
  | "redSeaDisruption"
  | "opecCut"
  | "portCongestion"
  | "cyclone";

type Facility = {
  id: string;
  name: string;
  type: "refinery" | "terminal" | "pipeline" | "chokepoint";
  x: number;
  y: number;
  status: "normal" | "watch" | "stressed";
};

type Vessel = {
  id: string;
  label: string;
  x: number;
  y: number;
  delayHours: number;
};

type FeedEvent = {
  id: string;
  headline: string;
  route: string;
  commodity: string;
  severity: number;
};

type WorldState = {
  scenario: ScenarioKey;
  supplyMbd: number;
  demandMbd: number;
  sprDays: number;
  priceIndex: number;
  transitDays: number;
  utilizationPct: number;
  altRoutes: string[];
  facilities: Facility[];
  vessels: Vessel[];
  feed: FeedEvent[];
};

type RiskCard = {
  id: string;
  title: string;
  score: number;
  what: string;
  why: string;
  next: string;
};

const baseFacilities: Facility[] = [
  { id: "f1", name: "Jamnagar", type: "refinery", x: 72, y: 61, status: "normal" },
  { id: "f2", name: "Paradip", type: "refinery", x: 77, y: 63, status: "normal" },
  { id: "f3", name: "Mundra LNG", type: "terminal", x: 70, y: 59, status: "watch" },
  { id: "f4", name: "Vizag Terminal", type: "terminal", x: 80, y: 67, status: "normal" },
  { id: "f5", name: "Kandla-Bhatinda", type: "pipeline", x: 69, y: 54, status: "normal" },
  { id: "c1", name: "Strait of Hormuz", type: "chokepoint", x: 56, y: 55, status: "watch" },
  { id: "c2", name: "Red Sea", type: "chokepoint", x: 52, y: 52, status: "watch" },
  { id: "c3", name: "Malacca", type: "chokepoint", x: 66, y: 63, status: "normal" },
];

const baseVessels: Vessel[] = [
  { id: "v1", label: "VLCC-AI001", x: 58, y: 55, delayHours: 8 },
  { id: "v2", label: "LR2-AI002", x: 63, y: 60, delayHours: 2 },
  { id: "v3", label: "LNG-AI003", x: 68, y: 64, delayHours: 5 },
  { id: "v4", label: "MR-AI004", x: 72, y: 60, delayHours: 1 },
];

const baseFeed: FeedEvent[] = [
  {
    id: "n1",
    headline: "Insurer war-risk premium up 18% on Gulf corridor",
    route: "Hormuz-West Coast India",
    commodity: "Crude",
    severity: 71,
  },
  {
    id: "n2",
    headline: "Container queue builds at Colombo transshipment window",
    route: "Indian Ocean Hub",
    commodity: "Refined Products",
    severity: 58,
  },
  {
    id: "n3",
    headline: "Cyclonic system forms in Bay of Bengal",
    route: "East Coast India",
    commodity: "LNG",
    severity: 67,
  },
  {
    id: "n4",
    headline: "OPEC compliance chatter signals tighter near-term supply",
    route: "Middle East-Asia",
    commodity: "Crude",
    severity: 62,
  },
];

const scenarioConfig: Record<ScenarioKey, Omit<WorldState, "facilities" | "vessels" | "feed">> = {
  baseline: {
    scenario: "baseline",
    supplyMbd: 5.4,
    demandMbd: 5.2,
    sprDays: 10.8,
    priceIndex: 100,
    transitDays: 18,
    utilizationPct: 67,
    altRoutes: ["Hormuz → Arabian Sea → West Coast", "Malacca → Bay of Bengal → East Coast"],
  },
  hormuzClosure: {
    scenario: "hormuzClosure",
    supplyMbd: 4.7,
    demandMbd: 5.2,
    sprDays: 8.1,
    priceIndex: 124,
    transitDays: 26,
    utilizationPct: 84,
    altRoutes: ["Red Sea → Suez → Mediterranean swap", "US Gulf spot cargoes", "West Africa blend via Cape"],
  },
  redSeaDisruption: {
    scenario: "redSeaDisruption",
    supplyMbd: 5,
    demandMbd: 5.2,
    sprDays: 9.3,
    priceIndex: 116,
    transitDays: 23,
    utilizationPct: 78,
    altRoutes: ["Cape of Good Hope reroute", "Med storage draw", "Oman direct charter"],
  },
  opecCut: {
    scenario: "opecCut",
    supplyMbd: 4.9,
    demandMbd: 5.2,
    sprDays: 9,
    priceIndex: 121,
    transitDays: 20,
    utilizationPct: 74,
    altRoutes: ["US shale blend imports", "Russian ESPO via Far East", "Latin America medium sour"],
  },
  portCongestion: {
    scenario: "portCongestion",
    supplyMbd: 5.1,
    demandMbd: 5.2,
    sprDays: 9.8,
    priceIndex: 109,
    transitDays: 25,
    utilizationPct: 76,
    altRoutes: ["Mundra overflow to Kandla", "Paradip priority berthing", "Floating storage relay"],
  },
  cyclone: {
    scenario: "cyclone",
    supplyMbd: 4.8,
    demandMbd: 5.2,
    sprDays: 8.8,
    priceIndex: 118,
    transitDays: 24,
    utilizationPct: 81,
    altRoutes: ["West coast refinery balancing", "Rail dispatch surge", "East coast defer + SPR cover"],
  },
};

const scenarioLabels: Record<ScenarioKey, string> = {
  baseline: "Baseline",
  hormuzClosure: "Hormuz Closure",
  redSeaDisruption: "Red Sea Disruption",
  opecCut: "OPEC Cut",
  portCongestion: "Port Congestion",
  cyclone: "Cyclone",
};

function buildWorldState(scenario: ScenarioKey): WorldState {
  const core = scenarioConfig[scenario];
  const statusByScenario: Record<ScenarioKey, Facility["status"]> = {
    baseline: "watch",
    hormuzClosure: "stressed",
    redSeaDisruption: "stressed",
    opecCut: "watch",
    portCongestion: "stressed",
    cyclone: "stressed",
  };

  const updatedFacilities = baseFacilities.map((facility) =>
    facility.type === "chokepoint" && scenario !== "baseline"
      ? { ...facility, status: statusByScenario[scenario] }
      : facility,
  );

  const vesselDelayMultiplier = scenario === "baseline" ? 1 : 2.4;
  const updatedVessels = baseVessels.map((vessel) => ({
    ...vessel,
    delayHours: Math.round(vessel.delayHours * vesselDelayMultiplier),
  }));

  const updatedFeed = baseFeed.map((event) => ({
    ...event,
    severity: Math.min(99, event.severity + (scenario === "baseline" ? 0 : 14)),
  }));

  return {
    ...core,
    facilities: updatedFacilities,
    vessels: updatedVessels,
    feed: updatedFeed,
  };
}

function buildRisks(world: WorldState): RiskCard[] {
  return world.feed
    .map((event, index) => {
      const supplyGap = Math.max(0, world.demandMbd - world.supplyMbd);
      const score = Math.min(99, event.severity + supplyGap * 20 + index * 2);
      return {
        id: event.id,
        title: `${event.commodity}: ${event.route}`,
        score: Math.round(score),
        what: event.headline,
        why: `Supply gap ${supplyGap.toFixed(1)} mbd and transit ${world.transitDays}d are amplifying pressure on ${event.route}.`,
        next: `Activate ${world.altRoutes[0]} and monitor SPR at ${world.sprDays.toFixed(1)} days cover.`,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

function buildBriefing(world: WorldState, risks: RiskCard[]) {
  const top = risks[0];
  return `Scenario ${scenarioLabels[world.scenario]}: primary risk ${top?.title ?? "stable"} at score ${top?.score ?? 0}. Recommend immediate routing shift to ${world.altRoutes[0]} and keep SPR drawdown under ${world.utilizationPct}% utilization threshold.`;
}

function answerCopilot(question: string, world: WorldState, risks: RiskCard[]) {
  const q = question.toLowerCase();
  if (q.includes("spr") || q.includes("reserve")) {
    return `SPR posture: ${world.sprDays.toFixed(1)} days cover. Under ${scenarioLabels[world.scenario]}, hold 2-day contingency and trigger staged draw if cover drops below 8 days.`;
  }
  if (q.includes("route") || q.includes("reroute") || q.includes("shipping")) {
    return `Best routing now: ${world.altRoutes.slice(0, 2).join("; ")}. This trims delay risk against current ${world.transitDays}-day transit expectation.`;
  }
  if (q.includes("price") || q.includes("cost")) {
    return `Price pressure index is ${world.priceIndex}. Main driver is ${risks[0]?.title}; hedge near-month exposure while procurement shifts to alternative blends.`;
  }
  return `Top national risk is ${risks[0]?.title} (score ${risks[0]?.score}). Next 24h action: approve reroute package, pre-stage SPR release options, and prioritize berth windows for critical cargoes.`;
}

export default function Home() {
  const [world, setWorld] = useState<WorldState>(() => buildWorldState("baseline"));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(true);
  const [copilotInput, setCopilotInput] = useState("");
  const [copilotResponse, setCopilotResponse] = useState("Ask about routes, SPR posture, or price risk.");

  const risks = useMemo(() => buildRisks(world), [world]);
  const briefing = useMemo(() => buildBriefing(world, risks), [world, risks]);

  const applyScenario = (scenario: ScenarioKey) => {
    setWorld(buildWorldState(scenario));
    setPaletteOpen(false);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInput = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if (!isInput && event.shiftKey && event.key.toLowerCase() === "c") {
        event.preventDefault();
        setCopilotOpen((open) => !open);
      }
      if (!isInput && /^[1-6]$/.test(event.key)) {
        const list: ScenarioKey[] = [
          "baseline",
          "hormuzClosure",
          "redSeaDisruption",
          "opecCut",
          "portCongestion",
          "cyclone",
        ];
        applyScenario(list[Number(event.key) - 1]);
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const actions: Array<{ title: string; keyHint: string; run: () => void }> = [
    { title: "Scenario: Baseline", keyHint: "1", run: () => applyScenario("baseline") },
    { title: "Scenario: Hormuz Closure", keyHint: "2", run: () => applyScenario("hormuzClosure") },
    { title: "Scenario: Red Sea Disruption", keyHint: "3", run: () => applyScenario("redSeaDisruption") },
    { title: "Scenario: OPEC Cut", keyHint: "4", run: () => applyScenario("opecCut") },
    { title: "Scenario: Port Congestion", keyHint: "5", run: () => applyScenario("portCongestion") },
    { title: "Scenario: Cyclone", keyHint: "6", run: () => applyScenario("cyclone") },
    { title: "Toggle Copilot Drawer", keyHint: "Shift+C", run: () => setCopilotOpen((open) => !open) },
  ];

  return (
    <div className="min-h-screen bg-[#070a12] p-4 text-slate-100 md:p-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-slate-800 bg-slate-950/70 px-4 py-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Energy Axis · AI Operating System</p>
          <h1 className="text-lg font-semibold">Executive Command Center</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
          <button className="border border-slate-700 px-3 py-1 hover:border-sky-400" onClick={() => setPaletteOpen(true)}>
            Cmd/Ctrl + K
          </button>
          <button className="border border-slate-700 px-3 py-1 hover:border-sky-400" onClick={() => setCopilotOpen((open) => !open)}>
            Shift + C Copilot
          </button>
          <span className="border border-slate-700 px-3 py-1">Scenario: {scenarioLabels[world.scenario]}</span>
        </div>
      </header>

      <main className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <section className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Supply", value: `${world.supplyMbd.toFixed(1)} mbd` },
              { label: "Demand", value: `${world.demandMbd.toFixed(1)} mbd` },
              { label: "SPR Cover", value: `${world.sprDays.toFixed(1)} days` },
              { label: "Price Index", value: `${world.priceIndex}` },
            ].map((item) => (
              <motion.div layout key={item.label} className="border border-slate-800 bg-slate-950/80 p-3" transition={{ duration: 0.2 }}>
                <p className="text-xs uppercase tracking-wider text-slate-400">{item.label}</p>
                <p className="mt-2 text-2xl font-semibold">{item.value}</p>
              </motion.div>
            ))}
          </div>

          <motion.article layout className="border border-slate-800 bg-slate-950/80 p-3" transition={{ duration: 0.2 }}>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">Today&apos;s AI Briefing</h2>
            <p className="mt-2 text-sm text-slate-200">{briefing}</p>
          </motion.article>

          <section className="border border-slate-800 bg-slate-950/80 p-3">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">Interactive World Energy Map</h2>
            <div className="relative h-72 overflow-hidden border border-slate-800 bg-[#03060d]">
              <div className="absolute inset-0 opacity-50" style={{ backgroundImage: "linear-gradient(to right, #142035 1px, transparent 1px), linear-gradient(to bottom, #142035 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
              {world.facilities.map((facility) => (
                <motion.div
                  key={facility.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${facility.x}%`, top: `${facility.y}%` }}
                  animate={{ scale: facility.status === "stressed" ? [1, 1.3, 1] : [1, 1.1, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                >
                  <div
                    className={`h-3 w-3 rounded-full ${
                      facility.status === "stressed" ? "bg-rose-500" : facility.status === "watch" ? "bg-amber-400" : "bg-emerald-400"
                    }`}
                    title={`${facility.name} · ${facility.type}`}
                  />
                  <p className="mt-1 whitespace-nowrap text-[10px] text-slate-300">{facility.name}</p>
                </motion.div>
              ))}
              {world.vessels.map((vessel) => (
                <motion.div
                  key={vessel.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 text-[10px]"
                  style={{ left: `${vessel.x}%`, top: `${vessel.y}%` }}
                  animate={{ x: [0, 14, 0], y: [0, -8, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="rounded bg-sky-500/90 px-1 py-0.5 text-black">{vessel.label}</div>
                  <p className="text-slate-300">delay {vessel.delayHours}h</p>
                </motion.div>
              ))}
            </div>
            <div className="mt-2 grid gap-2 text-xs text-slate-300 md:grid-cols-3">
              {world.altRoutes.slice(0, 3).map((route) => (
                <div key={route} className="border border-slate-800 bg-slate-900/70 p-2">
                  Alt route: {route}
                </div>
              ))}
            </div>
          </section>

          <section className="border border-slate-800 bg-slate-950/80 p-3">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">Scenario Simulator</h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {(Object.keys(scenarioLabels) as ScenarioKey[]).map((scenario, index) => (
                <button
                  key={scenario}
                  onClick={() => applyScenario(scenario)}
                  className={`border px-3 py-2 text-left text-xs ${
                    world.scenario === scenario ? "border-sky-400 bg-sky-500/10" : "border-slate-700 hover:border-slate-500"
                  }`}
                >
                  <p className="font-semibold">{scenarioLabels[scenario]}</p>
                  <p className="mt-1 text-slate-400">Shortcut {index + 1}</p>
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs md:grid-cols-4">
              <div className="border border-slate-800 p-2">Transit: {world.transitDays}d</div>
              <div className="border border-slate-800 p-2">SPR Utilization: {world.utilizationPct}%</div>
              <div className="border border-slate-800 p-2">Supply Gap: {(world.demandMbd - world.supplyMbd).toFixed(1)} mbd</div>
              <div className="border border-slate-800 p-2">Price Delta: +{world.priceIndex - 100}</div>
            </div>
          </section>
        </section>

        <aside className="space-y-4">
          <section className="border border-slate-800 bg-slate-950/80 p-3">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">AI Risk Engine</h2>
            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {risks.map((risk) => (
                  <motion.article
                    key={risk.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="border border-slate-800 bg-slate-900/70 p-2"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-100">{risk.title}</p>
                      <span className="text-xs text-rose-300">{risk.score}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{risk.what}</p>
                    <p className="mt-1 text-[11px] text-slate-400">Why: {risk.why}</p>
                    <p className="mt-1 text-[11px] text-slate-400">Next: {risk.next}</p>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          </section>

          <section className="border border-slate-800 bg-slate-950/80 p-3">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">Geopolitical Intelligence Feed</h2>
            <div className="space-y-2">
              {world.feed.map((item) => (
                <article key={item.id} className="border border-slate-800 bg-slate-900/70 p-2 text-xs">
                  <p className="text-slate-100">{item.headline}</p>
                  <p className="mt-1 text-slate-400">{item.route} · {item.commodity}</p>
                  <p className="mt-1 text-rose-300">Severity {item.severity}</p>
                </article>
              ))}
            </div>
          </section>
        </aside>
      </main>

      <AnimatePresence>
        {paletteOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-start justify-center bg-black/60 p-6"
            onClick={() => setPaletteOpen(false)}
          >
            <motion.div
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
              className="glass-panel mt-10 w-full max-w-xl border border-slate-700 p-3"
            >
              <p className="mb-2 text-xs uppercase tracking-widest text-slate-300">Command Palette</p>
              <div className="space-y-1">
                {actions.map((action) => (
                  <button
                    key={action.title}
                    onClick={action.run}
                    className="flex w-full items-center justify-between border border-transparent px-2 py-2 text-left text-sm hover:border-slate-500 hover:bg-slate-800/50"
                  >
                    <span>{action.title}</span>
                    <span className="text-xs text-slate-400">{action.keyHint}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {copilotOpen && (
          <motion.section
            initial={{ x: 360 }}
            animate={{ x: 0 }}
            exit={{ x: 360 }}
            transition={{ type: "spring", damping: 24, stiffness: 220 }}
            className="glass-panel fixed right-4 top-20 z-30 w-80 border border-slate-700 p-3"
          >
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">AI Copilot</h2>
            <p className="mt-2 text-xs text-slate-200">{copilotResponse}</p>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                setCopilotResponse(answerCopilot(copilotInput, world, risks));
                setCopilotInput("");
              }}
            >
              <input
                value={copilotInput}
                onChange={(event) => setCopilotInput(event.target.value)}
                placeholder="Ask: best route? SPR?"
                className="w-full border border-slate-700 bg-slate-950/70 px-2 py-1 text-xs outline-none focus:border-sky-400"
              />
              <button type="submit" className="border border-slate-700 px-2 text-xs hover:border-sky-400">
                Send
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
