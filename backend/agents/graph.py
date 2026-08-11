"""LangGraph sequential pipeline — License Cost Optimizer.

Flow: INTAKE → ECOSYSTEM_FIT → USAGE_ANALYSIS → ALTERNATIVES → NEGOTIATION → COMPLETE
"""
from __future__ import annotations
import uuid
from datetime import datetime, timezone

from langgraph.graph import StateGraph, END

from agents.state import LossState
from agents.nodes.supervisor import supervisor_node, next_step
from agents.nodes.intake_agent import intake_agent_node
from agents.nodes.ecosystem_agent import ecosystem_agent_node
from agents.nodes.analysis_agent import analysis_agent_node
from agents.nodes.alternatives_agent import alternatives_agent_node
from agents.nodes.negotiation_agent import negotiation_agent_node
from core.logger import get_logger

log = get_logger("agents.graph")


def _completion_node(state: LossState) -> LossState:
    state["current_step"] = "complete"
    state["step_status"] = "completed"
    state.setdefault("messages", []).append({
        "role": "assistant", "agent": "orchestrator",
        "content": (
            f"## Analysis Complete\n\n"
            f"**Total Annual Spend:** ${state.get('total_annual_spend', 0):,.2f}\n"
            f"**Total Savings Identified:** ${state.get('total_identified_savings', 0):,.2f}\n"
            f"**Quick Wins:** ${state.get('total_quick_win_savings', 0):,.2f}\n"
            f"**Strategic Savings:** ${state.get('total_strategic_savings', 0):,.2f}\n"
        ),
    })
    return state


def _error_node(state: LossState) -> LossState:
    state["step_status"] = "failed"
    return state


def build_graph() -> StateGraph:
    g = StateGraph(LossState)
    g.add_node("supervisor", supervisor_node)
    g.add_node("intake_agent", intake_agent_node)
    g.add_node("ecosystem_agent", ecosystem_agent_node)
    g.add_node("analysis_agent", analysis_agent_node)
    g.add_node("alternatives_agent", alternatives_agent_node)
    g.add_node("negotiation_agent", negotiation_agent_node)
    g.add_node("complete", _completion_node)
    g.add_node("error_handler", _error_node)

    g.set_entry_point("supervisor")
    g.add_conditional_edges("supervisor", next_step, {
        "intake_agent": "intake_agent", "ecosystem_agent": "ecosystem_agent",
        "analysis_agent": "analysis_agent", "alternatives_agent": "alternatives_agent",
        "negotiation_agent": "negotiation_agent", "complete": "complete",
        "error_handler": "error_handler",
    })

    for node in ["intake_agent", "ecosystem_agent", "analysis_agent", "alternatives_agent", "negotiation_agent"]:
        g.add_edge(node, "supervisor")
    g.add_edge("complete", END)
    g.add_edge("error_handler", END)
    return g


compiled_graph = build_graph().compile()


def create_session(intake_mode: str = "manual", company_name: str = "", **kwargs) -> tuple[str, LossState]:
    session_id = f"lo_{uuid.uuid4().hex[:12]}"
    initial_state: LossState = {
        "session_id": session_id, "intake_mode": intake_mode,
        "company_name": company_name, "current_step": "intake",
        "step_status": "pending", "completed_steps": [], "failed_steps": [],
        "licenses": [], "ecosystem_findings": [], "waste_findings": [],
        "alternatives": [], "negotiation_briefs": [], "messages": [], "agent_notes": [],
        "total_annual_spend": 0.0, "total_identified_savings": 0.0,
        "total_quick_win_savings": 0.0, "total_strategic_savings": 0.0,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    initial_state.update(kwargs)
    return session_id, initial_state


async def run_pipeline(initial_state: LossState) -> LossState:
    result = await compiled_graph.ainvoke(initial_state)
    return result
