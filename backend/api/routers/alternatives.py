"""Alternatives router."""
from fastapi import APIRouter
from pydantic import BaseModel
from agents.graph import create_session, run_pipeline

router = APIRouter()


class AlternativesRequest(BaseModel):
    session_id: str
    licenses: list[dict]


class AlternativesResponse(BaseModel):
    session_id: str
    alternatives: list[dict]
    total_one_year_savings: float
    messages: list[dict]


@router.post("/find", response_model=AlternativesResponse)
async def find_alternatives(body: AlternativesRequest):
    _, state = create_session(intake_mode="manual")
    state["session_id"] = body.session_id
    state["licenses"] = body.licenses
    result = await run_pipeline(state)
    alts = result.get("alternatives", [])
    return AlternativesResponse(session_id=result["session_id"], alternatives=alts, total_one_year_savings=sum(a.get("one_year_savings", 0) for a in alts), messages=result.get("messages", []))
