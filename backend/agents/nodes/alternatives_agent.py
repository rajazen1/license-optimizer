"""Alternatives Agent — LLM-powered analysis of OSS, competitor, and built-in alternatives with TCO."""
from __future__ import annotations
from datetime import datetime, timezone
import json
from langchain_core.messages import HumanMessage, SystemMessage
from agents.state import LossState, AlternativeOption
from core.logger import get_logger
from core.llm import get_llm

log = get_logger("agents.alternatives")

OSS_ALTERNATIVES: dict[str, list[tuple[str, float, str]]] = {
    "slack": [("Mattermost", 200, "open_source"), ("Rocket.Chat", 200, "open_source"), ("Zulip", 0, "open_source")],
    "salesforce": [("Twenty CRM", 2000, "open_source"), ("SuiteCRM", 2000, "open_source"), ("HubSpot Enterprise", 95000, "competitor")],
    "jira": [("AlianHub", 0, "open_source"), ("Plane", 500, "open_source"), ("Linear", 8000, "competitor")],
    "notion": [("AppFlowy", 0, "open_source"), ("Outline", 500, "open_source"), ("Confluence", 6000, "competitor")],
    "airtable": [("NocoDB", 500, "open_source"), ("Baserow", 500, "open_source")],
    "datadog": [("SigNoz", 5000, "open_source"), ("Grafana + Prometheus", 5000, "open_source"), ("New Relic", 120000, "competitor")],
    "zapier": [("n8n", 240, "open_source"), ("Activepieces", 240, "open_source"), ("Make", 9600, "competitor")],
    "figma": [("Penpot", 500, "open_source"), ("Sketch", 12000, "competitor")],
    "tableau": [("Metabase", 1000, "open_source"), ("Apache Superset", 2000, "open_source"), ("Looker", 36000, "competitor")],
    "zoom": [("Jitsi Meet", 0, "open_source"), ("Google Meet", 0, "built_in")],
    "mailchimp": [("Listmonk", 120, "open_source"), ("Mautic", 500, "open_source")],
    "calendly": [("Cal.com", 240, "open_source")],
    "1password": [("Vaultwarden", 120, "open_source"), ("Bitwarden Teams", 3600, "competitor")],
    "github": [("GitLab CE", 500, "open_source"), ("Gitea", 200, "open_source"), ("Azure DevOps", 0, "built_in")],
    "sentry": [("GlitchTip", 240, "open_source")],
    "docusign": [("OpenSign", 500, "open_source"), ("M365 eSignature", 0, "built_in")],
    "auth0": [("Authentik", 500, "open_source"), ("Keycloak", 500, "open_source")],
    "firebase": [("Supabase (self-hosted)", 1000, "open_source"), ("Appwrite", 500, "open_source")],
    "servicenow": [("Jira Service Mgmt", 180000, "competitor"), ("Freshservice", 95000, "competitor"), ("BMC Helix", 210000, "competitor")],
    "adobe": [("GIMP + Inkscape", 0, "open_source"), ("Affinity Suite", 3300, "competitor"), ("Canva Enterprise", 12000, "competitor")],
    "miro": [("M365 Whiteboard", 0, "built_in"), ("Penpot", 500, "open_source"), ("Lucidspark", 12000, "competitor")],
}

ALTERNATIVES_PROMPT = """You are a software alternatives and TCO analyst. For each license, find credible alternatives and compute 1-year savings.

Knowledge base: {oss_map}

For each alternative compute:
- migration_cost = 20% of current_annual_cost (one-time)
- year1_tco = alternative_annual_cost + migration_cost
- one_year_savings = current_annual_cost - (alternative_annual_cost + migration_cost)
- payback_period_months = migration_cost / ((current_annual_cost - alternative_annual_cost) / 12), or 0 if savings <= 0

Risk assessment — produce risk_factors array with specific risk types:
- "data_portability" — can you export all data? "low"/"medium"/"high"
- "api_integration" — how many integrations break? "low"/"medium"/"high"
- "user_adoption" — will users resist? "low"/"medium"/"high"
- "vendor_lockin" — contract penalties, exit difficulty? "low"/"medium"/"high"
- "compliance" — SOC2/HIPAA/GDPR maintained? "low"/"medium"/"high"
Each risk_factor: {{"type": "...", "level": "low"/"medium"/"high", "detail": "specific explanation"}}

Return JSON: {{"alternatives": [{{"tool_name":"...","current_annual_cost":0,"alternative_name":"...","alternative_type":"open_source"/"competitor"/"built_in","alternative_annual_cost":0,"migration_cost":0,"year1_tco":0,"one_year_savings":0,"payback_period_months":0,"risk_level":"Low","maturity_score":0,"risk_factors":[{{"type":"...","level":"...","detail":"..."}}]}}], "total_one_year_savings": 0}}"""


def alternatives_agent_node(state: LossState) -> LossState:
    state["current_step"] = "alternatives"
    state["step_status"] = "in_progress"
    state["updated_at"] = datetime.now(timezone.utc).isoformat()

    licenses = state.get("licenses", [])
    if not licenses:
        state["step_status"] = "completed"
        return state

    try:
        llm = get_llm(max_tokens=2048)
        license_summary = "\n".join(f"- {l.get('vendor_name','')}: ${l.get('annual_cost',0):,.0f}/yr" for l in licenses if l.get('annual_cost', 0) >= 1000)
        prompt = ALTERNATIVES_PROMPT.format(oss_map=json.dumps(OSS_ALTERNATIVES))
        response = llm.invoke([SystemMessage(content=prompt), HumanMessage(content=f"Find alternatives:\n\n{license_summary}")])
        content = response.content.strip()
        for marker in ["```json", "```"]:
            if marker in content: content = content.split(marker)[1].split("```")[0]
        result = json.loads(content)
        alternatives = result.get("alternatives", [])
    except Exception as e:
        log.warning("alternatives.llm_fallback", error=str(e))
        alternatives = _deterministic_alternatives(licenses)

    state["alternatives"] = alternatives
    total = sum(a.get("one_year_savings", 0) for a in alternatives)
    oos = sum(1 for a in alternatives if a.get("alternative_type") == "open_source")
    state.setdefault("messages", []).append({
        "role": "assistant", "agent": "alternatives",
        "content": f"**Alternatives:** {len(alternatives)} options ({oos} OSS). Year-1 switch savings: **${total:,.2f}**"
    })
    state["step_status"] = "completed"
    return state


def _deterministic_alternatives(licenses: list) -> list[AlternativeOption]:
    alternatives: list[AlternativeOption] = []
    for lic in licenses:
        vendor = lic.get("vendor_name", "").lower().strip()
        cost = lic.get("annual_cost", 0)
        seats = lic.get("seat_count", 1)
        if cost < 1000: continue
        for alt_name, alt_cost, alt_type in OSS_ALTERNATIVES.get(vendor, []):
            migration = cost * 0.20
            savings = cost - (alt_cost + migration)
            monthly_saving = (cost - alt_cost) / 12 if cost > alt_cost else 0
            payback = round(migration / monthly_saving) if monthly_saving > 0 else 0

            risk = "Low" if alt_type in ("competitor", "built_in") else ("Medium" if alt_cost > 0 else "High")
            maturity = 0.92 if alt_type == "competitor" else 0.85 if alt_type == "built_in" else 0.65

            risk_factors = [
                {"type": "data_portability", "level": "low" if alt_type in ("competitor", "built_in") else "medium", "detail": f"Data export from {vendor} is well-documented and automated" if alt_type != "open_source" else "Manual data export required; may need scripting"},
                {"type": "api_integration", "level": "low" if alt_type == "built_in" else "medium", "detail": f"Minimal integration changes needed" if alt_type == "built_in" else f"API rewrites needed for {seats} seats; estimate 2-4 weeks"},
                {"type": "user_adoption", "level": "low" if alt_type == "built_in" else "medium", "detail": f"Users already familiar with {alt_name} interface" if alt_type == "built_in" else f"Training needed for {seats} users; estimate 2-3 sessions"},
                {"type": "vendor_lockin", "level": "low" if alt_type != "competitor" else "medium", "detail": "No long-term contract penalty" if alt_type != "competitor" else "Check existing contract for early termination clauses"},
                {"type": "compliance", "level": "low", "detail": f"{'Both tools are SOC2 compliant' if alt_type == 'competitor' else 'Standard compliance maintained'}"},
            ]

            alternatives.append({
                "tool_name": vendor, "current_annual_cost": cost,
                "alternative_name": alt_name, "alternative_type": alt_type,
                "alternative_annual_cost": alt_cost, "migration_cost": migration,
                "year1_tco": alt_cost + migration,
                "one_year_savings": savings,
                "payback_period_months": payback,
                "risk_level": risk, "maturity_score": maturity,
                "risk_factors": risk_factors,
            })
    return alternatives
