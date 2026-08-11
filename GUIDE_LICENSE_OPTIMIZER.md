# License Cost Optimizer — Guide & Workflow

## Overview

The License Cost Optimizer helps organizations identify **30% average software waste** by analyzing every license across 5 dimensions: ecosystem fit, usage analysis, alternatives, TCO comparison, and negotiation strategy. Organizations typically save **20-35% on total software spend** within a 12-month engagement.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        LICENSE COST OPTIMIZER                             │
│                                                                          │
│  ┌──────────────────┐    ┌──────────────────────────────────────────┐   │
│  │   FRONTEND       │    │               BACKEND                    │   │
│  │   React + Vite   │    │           FastAPI + LangGraph            │   │
│  │   localhost:5173  │    │           localhost:8000                │   │
│  └────────┬─────────┘    └──────────────┬───────────────────────────┘   │
│           │                              │                               │
│           │   REST API + JSON            │   Agent Pipeline             │
│           │◄────────────────────────────►│   (5 specialized agents)     │
│           │                              │                               │
│           │                              └──────────┬───────────────────┘  │
│           │                                         │                   │
│           │                                         ▼                   │
│           │                              ┌──────────────────┐           │
│           │                              │    SQLite DB     │           │
│           │                              │  (persistence)   │           │
│           │                              └──────────────────┘           │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## Workflow Diagram

```
    CLIENT
      │
      │  "I want to optimize my software spend"
      │
      ▼
┌──────────────────────────────────────────────────────────┐
│  1.  INTAKE (Dual Mode)                                  │
│  ┌─────────────────────┐  ┌─────────────────────────┐   │
│  │ MODE 1 — Manual     │  │ MODE 2 — AI Agent       │   │
│  │ Paste license list  │  │ Enter company name only │   │
│  │ (JSON format)       │  │ + industry + headcount  │   │
│  │ → 5 sample datasets │  │ → LLM auto-discovers    │   │
│  └────────┬────────────┘  └───────────┬─────────────┘   │
│           │                            │                 │
│           └──────────┬─────────────────┘                 │
│                      ▼                                   │
│              Licenses stored in database                 │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│  2.  ECOSYSTEM FIT                                       │
│                                                          │
│  Check every license against:                            │
│  ┌─────────────────┐    ┌─────────────────────┐         │
│  │ M365 (23 tools) │    │ Google Workspace    │         │
│  │ Teams, Planner,  │    │ (8 tools) Meet,     │         │
│  │ Whiteboard, etc. │    │ Chat, Drive, etc.   │         │
│  └─────────────────┘    └─────────────────────┘         │
│                                                          │
│  Output: "Slack → Teams ($0)" — 100% savings             │
│          "Miro → Whiteboard ($0)" — already owned        │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│  3.  USAGE ANALYSIS (5 Waste Types)                      │
│                                                          │
│  ┌────────────────┐  ┌─────────────┐  ┌──────────────┐ │
│  │ UNUSED SEATS    │  │ DUPLICATE   │  │ OVERPRICED   │ │
│  │ Seats idle      │  │ Multiple    │  │ Cost >2×     │ │
│  │ >30 days        │  │ tools same  │  │ benchmark    │ │
│  │ → RECLAIM       │  │ function    │  │ → RENEGOTIATE│ │
│  └────────────────┘  │ → CONSOLIDATE│  └──────────────┘ │
│                       └─────────────┘                    │
│  ┌────────────────┐  ┌─────────────────────────────────┐ │
│  │ TIER MISMATCH  │  │ AI TAX                          │ │
│  │ Enterprise tier │  │ Unused AI features              │ │
│  │ for <100 users │  │ (Copilot, Einstein, etc.)        │ │
│  │ → DOWNGRADE    │  │ → UNBUNDLE                       │ │
│  └────────────────┘  └─────────────────────────────────┘ │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│  4.  ALTERNATIVES (TCO Comparison)                       │
│                                                          │
│  For each license, find:                                 │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐    │
│  │ Open Source   │ │ Competitor   │ │ Built-in     │    │
│  │ Mattermost    │ │ Jira SM      │ │ M365 Teams   │    │
│  │ Twenty CRM    │ │ Freshservice │ │ Google Meet  │    │
│  │ Metabase      │ │ HubSpot      │ │ Power BI     │    │
│  └──────────────┘ └──────────────┘ └──────────────┘    │
│                                                          │
│  TCO Calculation:                                        │
│    Year-1 Savings = Current - (Alternative + Migration)  │
│    Payback = Migration ÷ Monthly Savings                 │
│    Risk Factors: 5-point assessment per alternative       │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│  5.  NEGOTIATION (Renewal Playbooks)                     │
│                                                          │
│  Per vendor:                                             │
│  ┌─────────────────────────────────────────────────┐    │
│  │ Actions to take  (3-5 specific steps)            │    │
│  │ Competitive leverage  (real alternatives)        │    │
│  │ Target savings  (based on days-until-renewal)    │    │
│  │ Best window  (vendor FY-end quarter)             │    │
│  │ Contract clauses  (price caps, true-ups, etc.)   │    │
│  └─────────────────────────────────────────────────┘    │
│                                                          │
│  Savings Rate by Lead Time:                              │
│    180 days → 39%   120 days → 28%   90 days → 25%     │
│    60 days  → 15%    30 days → 14%   7 days  → 2%      │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│  6.  DASHBOARD + REPORTS                                 │
│                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌────────────────┐  │
│  │ Dashboard   │  │ Inventory   │  │ Reports        │  │
│  │ Savings     │  │ All licenses│  │ Charts +       │  │
│  │ Charts      │  │ Confidence  │  │ Insights       │  │
│  │ Quick Wins  │  │ Per-seat $  │  │ Projections    │  │
│  └─────────────┘  └─────────────┘  └────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

---

## Sync Status: Research Docs vs Implementation

| Research Doc Section | MVP Status | Notes |
|---|---|---|
| **1. INTAKE — Dual Mode** | ✅ Complete | Manual paste + AI Agent auto-discovery |
| **2. ECOSYSTEM FIT** | ✅ Complete | M365 (23 tools) + Google (8 tools) mapping |
| **3. USAGE ANALYSIS** | ✅ Complete | 5 waste types: unused seats, duplicate, overpriced, tier mismatch, AI tax |
| **4. ALTERNATIVES** | ✅ Complete | OSS + competitor + built-in with 1yr TCO, payback, 5 risk factors |
| **5. NEGOTIATION** | ✅ Complete | Vendor playbooks with actions, leverage, target $, window, clauses |
| **6. PITCH (CFO deck)** | ⚪ Not built | Future: auto-generate 8-slide board-ready presentation |
| **7. DELIVER** | ⚪ Not built | Future: implementation tracking, phase-based migration plan |
| **8. MONITOR** | ⚪ Not built | Future: renewal alerts, QBR cadence, continuous optimization cycle |

---

## How to Explain Each Step

### Step 1 — Intake: "We need to see what you have"

The client provides their software list in one of two ways:
- **Manual:** Copy-paste a JSON list of vendors, seat counts, costs, and renewal dates
- **AI Agent:** Just enter the company name and industry — the LLM auto-discovers the likely software stack

**What we explain to the client:** "Give us your list or even just your company name. We'll build a complete inventory of your software licenses — what you have, how many seats, what you pay, and when they renew."

### Step 2 — Ecosystem Fit: "You might already own the replacement"

Every license is checked against M365 and Google Workspace — suites most enterprises already pay for. If Slack is $18K/year but Microsoft Teams is already included in the M365 subscription, that's **100% savings with zero migration cost**.

**What we explain to the client:** "Before we look at buying anything new, we check what you already own. Your M365 subscription includes tools you're paying externals for — Teams instead of Slack, Planner instead of Asana, Whiteboard instead of Miro."

### Step 3 — Usage Analysis: "Find the waste before it finds you"

Five waste detectors scan every license:
1. **Unused seats** — John has a Salesforce license but hasn't logged in for 45 days. Reclaim it. Save 80% of that seat cost.
2. **Duplicate tools** — Marketing uses Asana, Engineering uses Jira, Product uses Linear. Three project tools. Consolidate.
3. **Overpriced** — Your ServiceNow deployment costs 2.3× the market benchmark. Renegotiate or switch.
4. **Tier mismatch** — 80 users on Enterprise tier? You only need 24 Enterprise + 56 Professional.
5. **AI tax** — Copilot, Einstein, and other AI add-ons with no measurable ROI are flagged.

**What we explain to the client:** "We scan every license for 5 types of waste. Each finding comes with a dollar amount, priority level, and a specific action to take."

### Step 4 — Alternatives: "There's always a cheaper option"

For each tool, we map 3 types of alternatives:
- **Open-source:** Self-hosted, zero license cost (Mattermost for Slack, Twenty CRM for Salesforce)
- **Competitor:** Commercial but cheaper (Jira Service Mgmt for ServiceNow)
- **Built-in:** Already paid for in your suite (Teams for Zoom, Power BI for Tableau)

**TCO is not just price.** We calculate: **Year-1 savings = current cost - (alternative cost + migration cost)**. Plus payback period, risk assessment, and maturity score.

**What we explain to the client:** "We don't just find cheaper tools — we calculate whether switching actually saves money after migration costs. Some alternatives pay back in 2 months; others take 18 months. We tell you which is worth it."

### Step 5 — Negotiation: "Time your attack"

For every upcoming renewal, we generate a playbook with:
- **Specific actions** — "Request 2 competitive quotes before day -90"
- **Competitive leverage** — "Jira SM benchmarks at $180K vs your $450K ServiceNow"
- **Target savings** — Based on how many days until renewal (up to 39% with 6+ months)
- **Best window** — Aligned to the vendor's fiscal year-end (sales reps need to close deals)
- **Contract clauses** — Price caps, audit constraints, termination rights

**What we explain to the client:** "Negotiation timing is everything. Starting 6 months before renewal gives you 39% leverage. Waiting until the last week gives you almost none. We tell you exactly when, how, and for how much."

### Step 6 — Dashboard & Reports: "See everything at a glance"

All findings surface on an interactive dashboard:
- **Savings summary** with quick wins (immediate) vs strategic (at renewal)
- **License portfolio** with per-seat/month cost breakdown
- **Waste opportunities** ranked by dollar impact
- **Savings projection chart** showing how spend drops as recommendations are implemented
- **Reports page** with bar charts, ecosystem savings breakdown, and executive summary

---

## Quick Start

```
# Start backend
cd license_optimizer
python -m uvicorn backend.main:app --reload --port 8000

# Start frontend
cd license_optimizer/frontend
npx vite --port 5173 --host
```

```
Frontend: http://localhost:5173
Backend:  http://localhost:8000
API Docs:  http://localhost:8000/docs
```

**Demo flow:** Open Intake → click "See sample inputs" → select any dataset → click "Run Analysis" → view pipeline progress → click "View Dashboard"
