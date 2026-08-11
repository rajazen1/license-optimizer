"""Supervisor — routes through the optimization pipeline."""
from __future__ import annotations
from datetime import datetime, timezone
from agents.state import LossState
from core.logger import get_logger

log = get_logger("agents.supervisor")

PIPELINE_ORDER = ["intake", "ecosystem_fit", "usage_analysis", "alternatives", "negotiation", "complete"]
STEP_TO_NODE = {"intake": "intake_agent", "ecosystem_fit": "ecosystem_agent", "usage_analysis": "analysis_agent", "alternatives": "alternatives_agent", "negotiation": "negotiation_agent", "complete": "complete"}


def supervisor_node(state: LossState) -> LossState:
    state["updated_at"] = datetime.now(timezone.utc).isoformat()
    _check_and_advance(state)
    log.info("supervisor.routing", session_id=state.get("session_id"), current_step=state.get("current_step"))
    return state


def _check_and_advance(state: LossState) -> None:
    """If current step is completed, advance to the next pipeline step."""
    if state.get("step_status") == "completed":
        current = state.get("current_step", "intake")
        if current in PIPELINE_ORDER:
            _advance(state, current)


def next_step(state: LossState) -> str:
    current = state.get("current_step", "intake")
    if current == "complete":
        return "complete"
    if current == "error":
        return "error_handler"
    if state.get("error"):
        return "error_handler"
    return STEP_TO_NODE.get(current, "complete")


def _advance(state: LossState, completed: str) -> None:
    state["step_status"] = "completed"
    state.setdefault("completed_steps", []).append(completed)
    try:
        idx = PIPELINE_ORDER.index(completed)
        state["current_step"] = PIPELINE_ORDER[idx + 1]
    except (ValueError, IndexError):
        state["current_step"] = "complete"


def route_to_step(state: LossState, target: str) -> None:
    state["current_step"] = target
    state["step_status"] = "in_progress"
