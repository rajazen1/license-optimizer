"""Intake Agent — Mode 1 (Manual) validates submitted data; Mode 2 (AI-Agent) discovers from company name."""
from __future__ import annotations
from datetime import datetime, timezone
import json
import random
import asyncio
from langchain_core.messages import HumanMessage, SystemMessage
from agents.state import LossState
from agents.tools.vendor_discovery import get_industry_tools, search_vendor, estimate_cost
from agents.tools.tavily_search import search_company_stack
from core.logger import get_logger
from core.llm import get_llm

log = get_logger("agents.intake")

INTAKE_FALLBACK_PROMPT = """You are a license cost optimization intake agent.
The deterministic tool returned no matches for the given company/industry.
Use your knowledge to estimate a reasonable software stack for this company.
Return JSON: { "licenses": [{vendor_name, product_tier, seat_count, active_users, annual_cost, renewal_date}], "total_annual_spend": float }
Mark ALL entries confidence: "LOW"."""


def intake_agent_node(state: LossState) -> LossState:
    state["current_step"] = "intake"
    state["step_status"] = "in_progress"
    state["updated_at"] = datetime.now(timezone.utc).isoformat()

    intake_mode = state.get("intake_mode", "manual")

    if intake_mode == "manual" and state.get("licenses"):
        total = sum(lic.get("annual_cost", 0) for lic in state["licenses"])
        state["total_annual_spend"] = total
        state["step_status"] = "completed"
        state.setdefault("messages", []).append({
            "role": "assistant", "agent": "intake",
            "content": f"Received {len(state['licenses'])} licenses. Total annual spend: ${total:,.2f}."
        })
        return state

    if intake_mode == "ai_agent":
        company = state.get("company_name", "")
        industry = state.get("industry", "Technology")
        employee_count = state.get("employee_count", 500)

        if not company:
            state["error"] = "Company name required for AI-Agent mode"
            return state

        # Step 1: Try Tavily web search for real tools
        tavily_tools = []
        try:
            tavily_tools = asyncio.run(search_company_stack(company))
            log.info("intake.tavily_results", company=company, count=len(tavily_tools))
        except Exception as e:
            log.warning("intake.tavily_failed", error=str(e))

        # Step 2: Merge with industry template
        industry_tools = get_industry_tools(industry)
        combined = list(set(tavily_tools + industry_tools))

        # Step 3: Discover licenses from combined tool list
        discovered = _build_licenses_from_tools(combined, employee_count, company)

        if not discovered:
            log.warning("intake.fallback_llm", company=company, industry=industry)
            discovered = _llm_fallback(company, industry, employee_count)

        state["licenses"] = discovered
        state["total_annual_spend"] = sum(lic.get("annual_cost", 0) for lic in discovered)
        state.setdefault("messages", []).append({
            "role": "assistant", "agent": "intake",
            "content": f"Discovered {len(discovered)} licenses for {company} ({industry}, {employee_count} employees). Estimated spend: ${state['total_annual_spend']:,.2f}\n\n**All entries are estimates — verify before acting.**"
        })
        state["step_status"] = "completed"
        return state

    state["error"] = "Provide licenses (manual) or company_name (ai_agent)"
    return state


def _build_licenses_from_tools(tool_names: list[str], employee_count: int, company_name: str) -> list[dict]:
    if not tool_names:
        return []

    scale = employee_count / 500
    licenses = []
    now = datetime.now(timezone.utc)
    rng = random.Random(company_name)

    for tool in tool_names:
        info = search_vendor(tool)
        if not info:
            continue

        products = info.get("products", [tool])
        product = rng.choice(products)
        seats = max(int(rng.uniform(employee_count * 0.08, employee_count * 0.35)), 2)
        active = int(seats * rng.uniform(0.55, 0.92))
        cost = estimate_cost(tool, product, max(seats, 1)) or (rng.randint(30, 150) * seats * 12)

        # Use vendor name from VENDOR_KB key, product name as product_tier
        vendor_display = info.get("vendor_display", tool.title()) if "vendor_display" in info else tool.title()
        # Pick a realistic tier name based on the product
        tier = product

        future_months = rng.randint(2, 18)
        renewal = datetime(now.year + (future_months // 12), ((future_months % 12) or 12), rng.randint(1, 28))

        licenses.append({
            "vendor_name": vendor_display,
            "product_tier": tier,
            "seat_count": seats,
            "active_users": active,
            "annual_cost": int(cost),
            "renewal_date": renewal.strftime("%Y-%m-%d"),
            "confidence": "MEDIUM",
        })

    return licenses


def _llm_fallback(company: str, industry: str, employee_count: int) -> list[dict]:
    try:
        llm = get_llm(max_tokens=2048)
        user_msg = f"Company: {company}\nIndustry: {industry}\nEmployees: {employee_count}\n\nDiscover all software licenses. Mark ALL as LOW confidence."
        response = llm.invoke([SystemMessage(content=INTAKE_FALLBACK_PROMPT), HumanMessage(content=user_msg)])
        content = response.content.strip()
        for marker in ["```json", "```"]:
            if marker in content:
                content = content.split(marker)[1].split("```")[0]
        result = json.loads(content)
        for lic in result.get("licenses", []):
            lic["confidence"] = "LOW"
        return result.get("licenses", [])
    except Exception as e:
        log.error("intake.llm_fallback_failed", error=str(e))
        return []
