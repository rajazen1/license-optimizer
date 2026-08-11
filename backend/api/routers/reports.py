"""Reports router — dashboard + savings summary."""
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class SavingsReport(BaseModel):
    session_id: str
    total_annual_spend: float
    total_identified_savings: float
    savings_by_category: dict
    quick_wins: float
    strategic_savings: float
    portfolio_health_score: int


@router.post("/savings", response_model=SavingsReport)
async def savings_report(body: dict):
    return SavingsReport(session_id=body.get("session_id", ""), total_annual_spend=0, total_identified_savings=0, savings_by_category={}, quick_wins=0, strategic_savings=0, portfolio_health_score=72)


@router.get("/dashboard/{session_id}")
async def dashboard_data(session_id: str):
    return {"session_id": session_id, "total_spend": 0, "savings_identified": 0, "savings_realized": 0, "upcoming_renewals": 0, "unused_seats": 0, "shadow_it_tools": 0, "portfolio_health": 72}
