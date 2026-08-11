"""Analysis router."""
from fastapi import APIRouter, Query
from pydantic import BaseModel
from agents.graph import create_session, run_pipeline

router = APIRouter()


class AnalysisRequest(BaseModel):
    session_id: str
    licenses: list[dict]


class AnalysisResponse(BaseModel):
    session_id: str
    waste_count: int
    total_waste: float
    quick_wins: float
    strategic_savings: float
    ecosystem_findings: list[dict]
    waste_findings: list[dict]
    messages: list[dict]


@router.post("/run", response_model=AnalysisResponse)
async def run_analysis(body: AnalysisRequest):
    _, state = create_session(intake_mode="manual")
    state["session_id"] = body.session_id
    state["licenses"] = body.licenses
    result = await run_pipeline(state)
    return AnalysisResponse(session_id=result["session_id"], waste_count=len(result.get("waste_findings", [])), total_waste=result.get("total_identified_savings", 0), quick_wins=result.get("total_quick_win_savings", 0), strategic_savings=result.get("total_strategic_savings", 0), ecosystem_findings=result.get("ecosystem_findings", []), waste_findings=result.get("waste_findings", []), messages=result.get("messages", []))
