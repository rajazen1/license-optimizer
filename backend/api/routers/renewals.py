"""Renewals router — negotiation playbooks."""
from fastapi import APIRouter
from pydantic import BaseModel
from agents.graph import create_session, run_pipeline

router = APIRouter()


class RenewalsRequest(BaseModel):
    session_id: str
    licenses: list[dict]


class RenewalsResponse(BaseModel):
    session_id: str
    negotiation_briefs: list[dict]
    upcoming_renewals: int
    messages: list[dict]


@router.post("/analyze", response_model=RenewalsResponse)
async def analyze_renewals(body: RenewalsRequest):
    _, state = create_session(intake_mode="manual")
    state["session_id"] = body.session_id
    state["licenses"] = body.licenses
    result = await run_pipeline(state)
    briefs = result.get("negotiation_briefs", [])
    return RenewalsResponse(session_id=result["session_id"], negotiation_briefs=briefs, upcoming_renewals=len(briefs), messages=result.get("messages", []))
