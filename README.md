# License Cost Optimizer — MVP

AI-powered license cost optimization with dual-mode intake + LangGraph analysis pipeline.

## Quick Start

### Backend
```bash
cd license_optimizer
python -m venv .venv && .venv\Scripts\activate
pip install -r backend/requirements.txt
copy .env.example .env   # add OPENAI_API_KEY
uvicorn backend.main:app --reload --port 8000
```

### Frontend
```bash
cd license_optimizer/frontend
npm install && npm run dev    # http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/v1/intake/manual` | Submit license data (Mode 1) |
| POST | `/api/v1/intake/ai-agent` | AI-agent auto-discovery (Mode 2) |
| POST | `/api/v1/analysis/run` | Full waste + ecosystem analysis |
| POST | `/api/v1/alternatives/find` | OSS/competitor alternatives |
| POST | `/api/v1/renewals/analyze` | Negotiation playbooks |
| GET | `/api/v1/reports/dashboard/{id}` | Session dashboard |

## Structure
```
license_optimizer/
├── backend/
│   ├── main.py              # FastAPI entry point
│   ├── requirements.txt
│   ├── core/                # config, llm, logger
│   ├── api/routers/         # health, intake, analysis, alternatives, renewals, reports
│   ├── agents/
│   │   ├── state.py         # LossState TypedDict
│   │   ├── graph.py         # LangGraph pipeline
│   │   ├── nodes/           # 5 agent nodes
│   │   └── tools/           # vendor_discovery
│   └── db/                  # session, models
├── frontend/
│   ├── package.json
│   ├── src/
│   │   ├── pages/           # 8 pages
│   │   ├── services/api.ts
│   │   ├── store/lossStore.ts
│   │   └── components/layout/
│   └── vite.config.ts
├── .env.example
├── Dockerfile
└── README.md
```

## Dual-Mode Intake

**Mode 1 — Manual:** Paste license JSON → system validates and analyzes.

**Mode 2 — AI Agent:** Company name only → LLM discovers all vendors → estimates costs/seats/dates → builds inventory (LOW confidence) → client verifies.

## Agent Pipeline
```
INTAKE → ECOSYSTEM_FIT → USAGE_ANALYSIS → ALTERNATIVES → NEGOTIATION → COMPLETE
```
5 specialized LangGraph agents run sequentially, each enriching the shared state with findings.
