"""Negotiation Agent — LLM-powered generation of vendor-specific renewal playbooks."""
from __future__ import annotations
from datetime import datetime, timezone
import json
from langchain_core.messages import HumanMessage, SystemMessage
from agents.state import LossState, NegotiationBrief
from core.logger import get_logger
from core.llm import get_llm

log = get_logger("agents.negotiation")

VENDOR_FY = {"microsoft": "May–June", "oracle": "April–May", "salesforce": "November–January", "sap": "November–December", "servicenow": "November–December", "adobe": "November–December", "workday": "November–January", "atlassian": "May–June", "github": "November–December", "zoom": "November–December", "slack": "November–January", "datadog": "November–December"}
DEFAULT_CLAUSES = ["Cap annual price escalation at 3-5%", "Remove auto-renewal; require 30-day opt-in", "Constrain audit scope and measurement basis", "Add termination for convenience with cure periods", "Benchmarking clause to ensure market-competitive pricing", "Seat-count true-down at every contract anniversary"]
SAVINGS_BY_DAYS = {180: 0.39, 120: 0.28, 90: 0.25, 60: 0.15, 30: 0.14, 15: 0.06, 7: 0.02}

NEGOTIATION_PROMPT = """You are a software license negotiation strategist. Generate vendor-specific renewal playbooks for upcoming contract renewals.

Key data:
- Vendor fiscal year ends: {fy_map}
- Savings potential by lead time: 180 days=39%, 120 days=28%, 90 days=25%, 60 days=15%, 30 days=14%
- Default contract clauses to negotiate: {clauses}

For each license with a renewal_date and annual_cost > $5,000:
1. Calculate days until renewal
2. Determine savings rate based on lead time
3. Generate 3-5 recommended actions (specific, actionable)
4. Determine best_negotiation_window based on vendor FY calendar
5. List 3 competitive leverage points (real alternatives, not bluffs)
6. Include key_clauses_to_negotiate

Return JSON: {{"negotiation_briefs": [{{"vendor_name": "...", "renewal_date": "...", "current_annual_cost": number, "recommended_actions": ["..."], "target_savings": number, "best_negotiation_window": "...", "competitive_leverage": ["..."], "key_clauses_to_negotiate": ["..."]}}], "summary": "..."}}"""


def negotiation_agent_node(state: LossState) -> LossState:
    state["current_step"] = "negotiation"
    state["step_status"] = "in_progress"
    state["updated_at"] = datetime.now(timezone.utc).isoformat()

    licenses = state.get("licenses", [])
    if not licenses:
        state["step_status"] = "completed"
        return state

    now = datetime.now(timezone.utc)
    eligible = [l for l in licenses if l.get("renewal_date") and l.get("annual_cost", 0) >= 5000]

    if not eligible:
        state["step_status"] = "completed"
        return state

    try:
        llm = get_llm(max_tokens=4096)
        license_data = json.dumps([{k: v for k, v in l.items() if k in ("vendor_name", "renewal_date", "annual_cost", "product_tier", "seat_count")} for l in eligible], indent=2, default=str)
        prompt = NEGOTIATION_PROMPT.format(fy_map=json.dumps(VENDOR_FY), clauses=json.dumps(DEFAULT_CLAUSES))
        user_msg = f"Today is {now.strftime('%Y-%m-%d')}. Generate negotiation playbooks for:\n\n{license_data}"
        response = llm.invoke([SystemMessage(content=prompt), HumanMessage(content=user_msg)])

        content = response.content.strip()
        for marker in ["```json", "```"]:
            if marker in content:
                content = content.split(marker)[1].split("```")[0]
        result = json.loads(content)
        briefs = result.get("negotiation_briefs", [])
    except Exception as e:
        log.warning("negotiation.llm_fallback", error=str(e))
        briefs = _deterministic_briefs(eligible, now)

    state["negotiation_briefs"] = briefs
    state.setdefault("messages", []).append({
        "role": "assistant", "agent": "negotiation",
        "content": f"**Negotiation Playbooks:** {len(briefs)} renewal briefs generated. Start prep 6 months before renewal for max savings (up to 39%)."
    })
    state["step_status"] = "completed"
    return state


def _deterministic_briefs(licenses: list, now: datetime) -> list[NegotiationBrief]:
    briefs: list[NegotiationBrief] = []
    for lic in licenses:
        vendor = lic.get("vendor_name", "").lower().strip()
        renewal_str = lic.get("renewal_date", "")
        cost = lic.get("annual_cost", 0)
        try:
            rd = datetime.strptime(renewal_str, "%Y-%m-%d").replace(tzinfo=timezone.utc)
            days = max((rd - now).days, 7)
        except (ValueError, TypeError):
            days = 365

        rate = 0.06
        for d, r in sorted(SAVINGS_BY_DAYS.items(), reverse=True):
            if days >= d: rate = r; break

        leverage = ["Usage data to challenge seat count", "Competitive quote as leverage", "Benchmark pricing data from similar deployments"]
        if vendor in ("microsoft", "slack", "notion", "tableau", "zoom"):
            leverage.insert(0, "M365 built-in equivalent available (zero-cost alternative)")

        briefs.append({
            "vendor_name": vendor, "renewal_date": renewal_str,
            "current_annual_cost": cost,
            "recommended_actions": [f"Audit current usage (seats, features, support tickets)", f"Request 2 competitive quotes before day -90", f"Open renewal conversation at day -{min(days - 30, 180)}", "Present usage data + competitive quote simultaneously"],
            "target_savings": cost * rate,
            "best_negotiation_window": VENDOR_FY.get(vendor, "November–December"),
            "competitive_leverage": leverage,
            "key_clauses_to_negotiate": DEFAULT_CLAUSES,
        })
    return briefs
