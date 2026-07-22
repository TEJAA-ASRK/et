# Energy Axis

Energy Axis is a Next.js prototype for an AI operating system focused on India's energy supply chain. The current build is optimized for a control-room demo and emphasizes one end-to-end scenario flow:

1. Trigger a scenario shock in the Scenario Simulator.
2. Watch map routes/vessels, risk rankings, metrics, and AI briefing update together.
3. Ask the AI Copilot follow-up questions based on the updated world state.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Implemented modules

- Executive Command Center (top risks, supply/demand, SPR cover, briefing)
- Interactive world energy map (deck.gl + Mapbox-compatible map)
- Geopolitical intelligence feed
- AI risk engine cards (`what happened / why / what's next`)
- Scenario simulator with recomputation of key indicators + route alternatives
- AI copilot drawer with deterministic state-aware reasoning
- Command palette (`Cmd/Ctrl + K`) and copilot shortcut (`Cmd/Ctrl + J`)
- Phase 2 depth layer: digital twin, procurement recommendations, SPR optimizer, multi-agent console

## Data model

All modules read from a single shared mock `world state` object (`/app/world-state.ts`). Scenario actions mutate this shared state, so the UI reacts consistently across panels.

## Deferred production hardening

Intentionally deferred for hackathon-stage speed:

- Real AIS and live news/API integrations
- Real LLM backend calls
- Authentication and multi-user controls
- Internationalization
- Enterprise audit/report exports and downstream integrations
