"""Ecosystem Agent — LLM-powered analysis of M365/Google built-in equivalents."""
from __future__ import annotations
from datetime import datetime, timezone
import json
from langchain_core.messages import HumanMessage, SystemMessage
from agents.state import LossState, EcosystemFitResult
from core.logger import get_logger
from core.llm import get_llm

log = get_logger("agents.ecosystem")

M365_MAP = {
    "slack": ("Microsoft Teams", "M365"), "zoom": ("Microsoft Teams Meetings", "M365"),
    "notion": ("SharePoint / Loop", "M365"), "confluence": ("SharePoint", "M365"),
    "trello": ("Microsoft Planner", "M365"), "asana": ("Microsoft Planner", "M365"),
    "dropbox": ("OneDrive", "M365"), "box": ("OneDrive", "M365"),
    "miro": ("Microsoft Whiteboard", "M365"), "mural": ("Microsoft Whiteboard", "M365"),
    "surveymonkey": ("Microsoft Forms", "M365"), "typeform": ("Microsoft Forms", "M365"),
    "calendly": ("Microsoft Bookings", "M365"), "grammarly": ("Microsoft Editor", "M365"),
    "1password": ("Microsoft Authenticator", "M365"), "lastpass": ("Microsoft Authenticator", "M365"),
    "docusign": ("Microsoft eSignature", "M365"), "tableau": ("Power BI", "M365"),
    "crowdstrike": ("Microsoft Defender for Endpoint", "M365"),
    "mimecast": ("Microsoft Defender for Office 365", "M365"),
    "netskope": ("Microsoft Defender for Cloud Apps", "M365"),
    "ringcentral": ("Microsoft Teams Phone", "M365"),
}

GOOGLE_MAP = {
    "slack": ("Google Chat", "Google Workspace"), "zoom": ("Google Meet", "Google Workspace"),
    "notion": ("Google Sites / Docs", "Google Workspace"), "trello": ("Google Tasks", "Google Workspace"),
    "dropbox": ("Google Drive", "Google Workspace"), "calendly": ("Google Calendar", "Google Workspace"),
    "surveymonkey": ("Google Forms", "Google Workspace"), "tableau": ("Looker Studio", "Google Workspace"),
}

ECOSYSTEM_PROMPT = """You are a software license ecosystem optimization analyst. Given a list of software licenses, determine which tools have built-in equivalents in Microsoft 365 or Google Workspace that the company may already be paying for.

Check each tool against this knowledge base:
- M365 built-in replacements: {m365_map}
- Google Workspace built-in replacements: {google_map}

For each tool, determine if it has a built-in equivalent and produce findings as JSON.

Return JSON: {{"findings": [{{"tool_name": "...", "has_built_in_equivalent": true/false, "built_in_tool": "...", "built_in_suite": "M365"/"Google Workspace"/"", "annual_savings_potential": number, "migration_effort": "Low"/"Medium"/"High", "payback_months": number}}], "summary": "..."}}"""


def ecosystem_agent_node(state: LossState) -> LossState:
    state["current_step"] = "ecosystem_fit"
    state["step_status"] = "in_progress"
    state["updated_at"] = datetime.now(timezone.utc).isoformat()

    licenses = state.get("licenses", [])
    if not licenses:
        state["step_status"] = "completed"
        return state

    try:
        llm = get_llm(max_tokens=4096)
        license_summary = "\n".join(f"- {l.get('vendor_name','')}: ${l.get('annual_cost',0):,.0f}/yr, {l.get('seat_count',0)} seats" for l in licenses)

        user_msg = f"Analyze these licenses for built-in M365/Google Workspace equivalents:\n\n{license_summary}"
        response = llm.invoke([SystemMessage(content=ECOSYSTEM_PROMPT.format(m365_map=json.dumps(M365_MAP), google_map=json.dumps(GOOGLE_MAP))), HumanMessage(content=user_msg)])

        content = response.content.strip()
        for marker in ["```json", "```"]:
            if marker in content:
                content = content.split(marker)[1].split("```")[0]
        result = json.loads(content)
        findings = result.get("findings", [])
    except Exception as e:
        log.warning("ecosystem.llm_fallback", error=str(e))
        findings = _deterministic_findings(licenses)

    state["ecosystem_findings"] = findings
    built_in = sum(1 for f in findings if f.get("has_built_in_equivalent"))
    savings = sum(f.get("annual_savings_potential", 0) for f in findings)

    state.setdefault("messages", []).append({
        "role": "assistant", "agent": "ecosystem",
        "content": f"**Ecosystem Fit:** {built_in}/{len(licenses)} tools have built-in M365/Google equivalents. Potential savings: **${savings:,.2f}/year**."
    })
    state["step_status"] = "completed"
    return state


def _deterministic_findings(licenses: list) -> list[EcosystemFitResult]:
    findings: list[EcosystemFitResult] = []
    for lic in licenses:
        vendor = lic.get("vendor_name", "").lower().strip()
        cost = lic.get("annual_cost", 0)
        result: EcosystemFitResult = {"tool_name": vendor, "has_built_in_equivalent": False, "built_in_tool": "", "built_in_suite": "", "annual_savings_potential": 0, "migration_effort": "Low", "payback_months": 0}
        if vendor in M365_MAP:
            builtin, suite = M365_MAP[vendor]
            result.update(has_built_in_equivalent=True, built_in_tool=builtin, built_in_suite=suite, annual_savings_potential=cost, payback_months=2)
        elif vendor in GOOGLE_MAP:
            builtin, suite = GOOGLE_MAP[vendor]
            result.update(has_built_in_equivalent=True, built_in_tool=builtin, built_in_suite=suite, annual_savings_potential=cost, payback_months=2)
        findings.append(result)
    return findings
