# Energy Axis

Energy Axis is a Next.js control-room product prototype for India's energy supply chain. The demo emphasizes one synchronized story: trigger a scenario and watch map state, risks, simulator outputs, and AI copilot responses update together.

## Implemented scope

- Executive Command Center with active risk ranking, supply/demand snapshot, SPR cover, and AI daily briefing
- Interactive energy map panel with chokepoints, infrastructure points, and animated vessel positions (mock AIS style)
- Geopolitical Intelligence Feed with route/commodity/severity tagging
- AI Risk Engine cards with what happened / why / what's next framing
- Scenario Simulator for six shocks with synchronized world-state mutation
- AI Copilot drawer with deterministic reasoning on visible state
- Command palette (`Cmd/Ctrl+K`) and keyboard shortcuts (`1-6`, `Shift+C`)

## Run locally

```bash
npm install
npm run dev
```

## Production-hardening next steps (explicitly deferred for demo)

- Real AIS and shipping telemetry integration
- Live geopolitical/news API pipelines
- LLM-backed copilot with grounding and guardrails
- Authentication, role-based access, and audit logging
- Multi-user collaboration and localization
