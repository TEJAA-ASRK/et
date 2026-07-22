"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { ScenarioName } from "./types";
import {
  applyScenario,
  buildTopRisks,
  getCopilotResponse,
  getInitialWorldState,
} from "./world-state";

const EnergyMap = dynamic(
  () => import("./components/energy-map").then((mod) => mod.EnergyMap),
  { ssr: false },
);

const scenarioOptions: { label: string; value: ScenarioName }[] = [
  { label: "Baseline", value: "baseline" },
  { label: "Hormuz closure", value: "hormuz_closure" },
  { label: "Red Sea disruption", value: "red_sea_disruption" },
  { label: "OPEC cut", value: "opec_cut" },
  { label: "Port congestion", value: "port_congestion" },
  { label: "Cyclone", value: "cyclone" },
];

type ChatMessage = { role: "user" | "assistant"; text: string };

export default function Home() {
  const [state, setState] = useState(getInitialWorldState);
  const [selectedScenario, setSelectedScenario] = useState<ScenarioName>("baseline");
  const [vesselPulse, setVesselPulse] = useState(0);
  const [copilotOpen, setCopilotOpen] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Energy Axis Copilot online. Ask about top risks, SPR cover, routes, or price impact.",
    },
  ]);

  useEffect(() => {
    const timer = window.setInterval(() => setVesselPulse((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKeydown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "j") {
        event.preventDefault();
        setCopilotOpen((open) => !open);
      }
    };

    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, []);

  const risks = useMemo(() => buildTopRisks(state), [state]);

  const executeScenario = (scenario: ScenarioName) => {
    setSelectedScenario(scenario);
    setState((current) => applyScenario(current, scenario));
    setPaletteOpen(false);
  };

  const commandItems = useMemo(
    () => [
      { label: "Run baseline", action: () => executeScenario("baseline") },
      { label: "Simulate Hormuz closure", action: () => executeScenario("hormuz_closure") },
      { label: "Simulate Red Sea disruption", action: () => executeScenario("red_sea_disruption") },
      { label: "Simulate OPEC cut", action: () => executeScenario("opec_cut") },
      { label: "Simulate port congestion", action: () => executeScenario("port_congestion") },
      { label: "Simulate cyclone shock", action: () => executeScenario("cyclone") },
      { label: "Toggle AI copilot", action: () => setCopilotOpen((open) => !open) },
    ],
    [],
  );

  const filteredCommands = commandItems.filter((command) =>
    command.label.toLowerCase().includes(query.toLowerCase()),
  );

  const submitMessage = () => {
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    const answer = getCopilotResponse(trimmed, state);
    setMessages((existing) => [
      ...existing,
      { role: "user", text: trimmed },
      { role: "assistant", text: answer },
    ]);
    setChatInput("");
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div>
          <h1>Energy Axis</h1>
          <p>AI Operating System — India Energy Supply Chain</p>
        </div>
        <div className="top-actions">
          <button onClick={() => setPaletteOpen(true)}>Command Palette (⌘K)</button>
          <button onClick={() => setCopilotOpen((open) => !open)}>AI Copilot (⌘J)</button>
        </div>
      </header>

      <main className="grid">
        <section className="panel executive">
          <h2>Executive Command Center</h2>
          <div className="metric-grid">
            <article>
              <span>Supply</span>
              <strong>{state.supplyMbd.toFixed(2)} mbd</strong>
            </article>
            <article>
              <span>Demand</span>
              <strong>{state.demandMbd.toFixed(2)} mbd</strong>
            </article>
            <article>
              <span>SPR Cover</span>
              <strong>{state.sprDaysCover} days</strong>
            </article>
            <article>
              <span>Brent</span>
              <strong>${state.brentUsd}/bbl</strong>
            </article>
          </div>
          <p className="briefing">Today&apos;s AI briefing: {state.aiBriefing}</p>
          <ul className="risk-strip">
            {risks.map((risk) => (
              <li key={risk.id}>
                <span>{risk.title}</span>
                <strong>{risk.severity}</strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel map-panel">
          <div className="section-head">
            <h2>Interactive World Energy Map</h2>
            <small>Refineries, terminals, chokepoints, routes, live vessel tracks</small>
          </div>
          <EnergyMap state={state} vesselPulse={vesselPulse} />
          <div className="route-list">
            {state.routeAlternatives.map((route) => (
              <span key={route}>{route}</span>
            ))}
          </div>
        </section>

        <section className="panel feed">
          <h2>Geopolitical Intelligence Feed</h2>
          <div className="feed-list">
            {state.events.map((event) => (
              <motion.article
                key={event.id}
                initial={{ opacity: 0.55, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <header>
                  <strong>{event.headline}</strong>
                  <b>{event.severity}</b>
                </header>
                <p>{event.impact}</p>
                <footer>
                  <span>{event.affectedRoute}</span>
                  <span>{event.commodity}</span>
                </footer>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="panel risks">
          <h2>AI Risk Engine</h2>
          <div className="risk-cards">
            <AnimatePresence initial={false}>
              {risks.map((risk) => (
                <motion.article
                  key={risk.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <header>
                    <strong>{risk.title}</strong>
                    <b>{risk.severity}</b>
                  </header>
                  <p><span>What happened:</span> {risk.whatHappened}</p>
                  <p><span>Why:</span> {risk.whyItMatters}</p>
                  <p><span>What&apos;s next:</span> {risk.whatNext}</p>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        </section>

        <section className="panel simulator">
          <h2>Scenario Simulator</h2>
          <div className="sim-row">
            <select
              value={selectedScenario}
              onChange={(event) => setSelectedScenario(event.target.value as ScenarioName)}
            >
              {scenarioOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button onClick={() => executeScenario(selectedScenario)}>Run scenario</button>
          </div>
          <ul>
            <li>Transit time: {state.avgTransitDays} days</li>
            <li>SPR utilization runway: {state.sprDaysCover} days</li>
            <li>Modeled price: ${state.brentUsd}/bbl</li>
          </ul>
        </section>

        <section className="panel twin">
          <h2>Supply Chain Digital Twin</h2>
          <div className="node-grid">
            {state.facilities.map((facility) => (
              <article key={facility.id}>
                <strong>{facility.name}</strong>
                <span>{facility.type.replace("_", " ")}</span>
                <b>{facility.status}</b>
              </article>
            ))}
          </div>
        </section>

        <section className="panel depth">
          <h2>Procurement &amp; Reserve Recommendations</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Volume (kbd)</th>
                  <th>Cost Δ</th>
                  <th>Risk</th>
                </tr>
              </thead>
              <tbody>
                {state.procurementOptions.map((option) => (
                  <tr key={option.source}>
                    <td>{option.source}</td>
                    <td>{option.volumeKbd}</td>
                    <td>+${option.costDeltaUsdBbl}/bbl</td>
                    <td>{option.riskScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="briefing">SPR optimizer: {state.sprRecommendation}</p>
        </section>

        <section className="panel agents">
          <h2>Multi-Agent Console</h2>
          <div className="agent-grid">
            {state.agentStatuses.map((agent) => (
              <article key={agent.agent}>
                <strong>{agent.agent}</strong>
                <span>{agent.status}</span>
                <b>{Math.round(agent.confidence * 100)}%</b>
                <p>{agent.trace}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <AnimatePresence>
        {paletteOpen && (
          <motion.section
            className="overlay-panel command-palette"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
          >
            <header>
              <strong>Command Palette</strong>
              <button onClick={() => setPaletteOpen(false)}>Close</button>
            </header>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Run scenario, toggle copilot..."
            />
            <div>
              {filteredCommands.map((command) => (
                <button key={command.label} onClick={command.action}>
                  {command.label}
                </button>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {copilotOpen && (
          <motion.aside
            className="overlay-panel copilot-drawer"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <header>
              <strong>AI Copilot</strong>
              <button onClick={() => setCopilotOpen(false)}>Hide</button>
            </header>
            <div className="chat-log">
              {messages.map((message, index) => (
                <article key={`${message.role}-${index}`} className={message.role}>
                  {message.text}
                </article>
              ))}
            </div>
            <div className="chat-entry">
              <input
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") submitMessage();
                }}
                placeholder="Ask: top risk? SPR? reroute options?"
              />
              <button onClick={submitMessage}>Send</button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
