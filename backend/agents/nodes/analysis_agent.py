"""Analysis Agent — LLM-powered waste detection: unused seats, duplicates, overpriced, tier mismatch, AI tax."""
from __future__ import annotations
from datetime import datetime, timezone
import json
from langchain_core.messages import HumanMessage, SystemMessage
from agents.state import LossState, WasteFinding
from core.logger import get_logger
from core.llm import get_llm

log = get_logger("agents.analysis")

CATEGORY_MAP = {
    "communication": ["slack", "teams", "zoom", "webex", "discord"],
    "documentation": ["notion", "confluence", "sharepoint", "quip"],
    "project_management": ["jira", "asana", "trello", "monday.com", "clickup", "linear"],
    "storage": ["dropbox", "box", "onedrive", "google drive"],
    "crm": ["salesforce", "hubspot", "dynamics 365", "pipedrive"],
    "analytics": ["tableau", "power bi", "looker", "metabase", "amplitude"],
    "design": ["figma", "sketch", "adobe", "canva", "miro"],
    "security": ["crowdstrike", "netskope", "mimecast", "snyk", "okta"],
    "devops": ["datadog", "new relic", "sentry", "pagerduty", "github"],
    "ai_tools": ["chatgpt", "claude", "copilot", "einstein", "gemini", "jasper", "midjourney"],
}

BENCHMARKS = {"slack": 72, "salesforce": 1800, "jira": 85, "notion": 120, "datadog": 180000, "zoom": 180, "figma": 540, "airtable": 240, "servicenow": 210000, "tableau": 840, "adobe": 900, "github": 390, "miro": 200}

ANALYSIS_PROMPT = """You are a software license waste detection analyst. Analyze the provided licenses for 5 waste types:

1. **unused_seats**: Seats with <30% utilization (active_users/seat_count). Calculate annual_waste = annual_cost × (1 - utilization) × 0.8.
2. **duplicate**: Multiple tools serving the same function based on category map. Waste = sum of higher-cost duplicates.
3. **overpriced**: Cost > 2× the benchmark per seat. Use benchmarks: {benchmarks}. Waste = cost - (benchmark × seats).
4. **tier_mismatch**: Enterprise tier with <100 seats. Waste = 30% of annual cost.
5. **ai_tax**: AI tools (chatgpt, claude, copilot, einstein, gemini, jasper). Waste = 37% of annual cost.

Category map: {categories}

For each finding provide: tool_name, waste_type, detail (specific explanation), annual_waste (dollar amount), recommended_action, priority (HIGH/MEDIUM/LOW).

Return JSON: {{"findings": [...], "total_waste": number, "quick_wins": number, "strategic_savings": number, "summary": "..."}}"""


def analysis_agent_node(state: LossState) -> LossState:
    state["current_step"] = "usage_analysis"
    state["step_status"] = "in_progress"
    state["updated_at"] = datetime.now(timezone.utc).isoformat()

    licenses = state.get("licenses", [])
    if not licenses:
        state["step_status"] = "completed"
        return state

    try:
        llm = get_llm(max_tokens=4096)
        license_data = json.dumps(licenses, indent=2, default=str)
        prompt = ANALYSIS_PROMPT.format(benchmarks=json.dumps(BENCHMARKS), categories=json.dumps(CATEGORY_MAP))
        response = llm.invoke([SystemMessage(content=prompt), HumanMessage(content=f"Analyze these licenses for waste:\n\n{license_data}")])

        content = response.content.strip()
        for marker in ["```json", "```"]:
            if marker in content:
                content = content.split(marker)[1].split("```")[0]
        result = json.loads(content)
        findings = result.get("findings", [])
        total_waste = result.get("total_waste", sum(f.get("annual_waste", 0) for f in findings))
        quick_wins = result.get("quick_wins", sum(f.get("annual_waste", 0) for f in findings if f.get("priority") == "HIGH"))
        strategic = total_waste - quick_wins
    except Exception as e:
        log.warning("analysis.llm_fallback", error=str(e))
        findings = _deterministic_findings(licenses)
        total_waste = sum(f.get("annual_waste", 0) for f in findings)
        quick_wins = sum(f.get("annual_waste", 0) for f in findings if f.get("priority") == "HIGH")
        strategic = total_waste - quick_wins

    state["waste_findings"] = findings
    state["total_identified_savings"] = total_waste
    state["total_quick_win_savings"] = quick_wins
    state["total_strategic_savings"] = strategic

    state.setdefault("messages", []).append({
        "role": "assistant", "agent": "analysis",
        "content": f"**Waste Analysis:** {len(findings)} issues found. Total waste: **${total_waste:,.2f}/year** (Quick wins: ${quick_wins:,.2f}, Strategic: ${strategic:,.2f})"
    })
    state["step_status"] = "completed"
    return state


def _deterministic_findings(licenses: list) -> list[WasteFinding]:
    findings: list[WasteFinding] = []
    findings.extend(_unused_seats(licenses))
    findings.extend(_duplicates(licenses))
    findings.extend(_overpriced(licenses))
    findings.extend(_tier_mismatch(licenses))
    findings.extend(_ai_tax(licenses))
    return findings


def _unused_seats(licenses: list) -> list[WasteFinding]:
    findings = []
    for lic in licenses:
        active = lic.get("active_users")
        seats = lic.get("seat_count", 0)
        if active is not None and seats > 0:
            util = active / seats
            if util < 0.30:
                waste = lic.get("annual_cost", 0) * (1 - util) * 0.8
                findings.append({"tool_name": lic.get("vendor_name", ""), "waste_type": "unused_seats", "detail": f"{seats - active}/{seats} seats idle ({util:.0%})", "annual_waste": waste, "recommended_action": f"Reclaim {seats - active} idle seats", "priority": "HIGH" if waste > 5000 else "MEDIUM"})
    return findings


def _duplicates(licenses: list) -> list[WasteFinding]:
    findings = []
    groups: dict[str, list] = {}
    for lic in licenses:
        vendor = lic.get("vendor_name", "").lower()
        for cat, vendors in CATEGORY_MAP.items():
            if cat == "ai_tools": continue
            if vendor in vendors:
                groups.setdefault(cat, []).append(lic)
    for cat, lic_list in groups.items():
        if len(lic_list) > 1:
            costs = [l.get("annual_cost", 0) for l in lic_list]
            waste = sum(costs) - min(costs)
            names = [l.get("vendor_name") for l in lic_list]
            findings.append({"tool_name": ", ".join(names), "waste_type": "duplicate", "detail": f"Multiple {cat} tools", "annual_waste": waste, "recommended_action": f"Consolidate to one {cat} tool", "priority": "MEDIUM"})
    return findings


def _overpriced(licenses: list) -> list[WasteFinding]:
    findings = []
    for lic in licenses:
        vendor = lic.get("vendor_name", "").lower()
        bench = BENCHMARKS.get(vendor)
        cost = lic.get("annual_cost", 0)
        seats = lic.get("seat_count", 1)
        if bench and cost > bench * seats * 2:
            findings.append({"tool_name": vendor, "waste_type": "overpriced", "detail": f"${cost:,.0f}/yr vs benchmark ${bench * seats:,.0f}/yr (2x+ markup)", "annual_waste": cost - bench * seats, "recommended_action": "Renegotiate or switch to competitor", "priority": "HIGH"})
    return findings


def _tier_mismatch(licenses: list) -> list[WasteFinding]:
    findings = []
    for lic in licenses:
        tier = lic.get("product_tier", "").lower()
        if "enterprise" in tier and lic.get("seat_count", 0) < 100:
            savings = lic.get("annual_cost", 0) * 0.3
            findings.append({"tool_name": lic.get("vendor_name", ""), "waste_type": "tier_mismatch", "detail": "Enterprise tier for <100 users", "annual_waste": savings, "recommended_action": "Downgrade to Pro/Business tier", "priority": "MEDIUM" if savings < 20000 else "HIGH"})
    return findings


def _ai_tax(licenses: list) -> list[WasteFinding]:
    ai_vendors = {"chatgpt", "claude", "copilot", "einstein", "gemini", "jasper", "midjourney"}
    findings = []
    for lic in licenses:
        if lic.get("vendor_name", "").lower() in ai_vendors:
            savings = lic.get("annual_cost", 0) * 0.37
            findings.append({"tool_name": lic["vendor_name"], "waste_type": "ai_tax", "detail": "AI tool with unverified ROI — typical 37% overpayment on unused features", "annual_waste": savings, "recommended_action": "Audit usage; unbundle if no measurable ROI", "priority": "MEDIUM"})
    return findings
