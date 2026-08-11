"""Intake router — manual license submission + AI-agent auto-discovery. Persists to DB."""
from __future__ import annotations
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from agents.graph import create_session, run_pipeline
from db.session import get_db
from db.models import SessionModel, LicenseModel
from core.logger import get_logger

log = get_logger("api.intake")
router = APIRouter()


class ManualIntakeRequest(BaseModel):
    company_name: str = ""
    industry: str | None = None
    employee_count: int | None = None
    licenses: list[dict] = Field(default_factory=list)
    messages: list[dict] | None = None


class AIAgentIntakeRequest(BaseModel):
    company_name: str
    industry: str = "Technology"
    employee_count: int = 500


class IntakeResponse(BaseModel):
    session_id: str
    intake_mode: str
    current_step: str
    step_status: str
    license_count: int
    total_annual_spend: float
    total_waste: float
    quick_wins: float
    strategic_savings: float
    licenses: list[dict]
    ecosystem_findings: list[dict]
    waste_findings: list[dict]
    alternatives: list[dict]
    negotiation_briefs: list[dict]
    messages: list[dict]


async def _save_to_db(db: AsyncSession, result: dict) -> None:
    session_model = SessionModel(
        id=result["session_id"],
        company_name=result.get("company_name", ""),
        intake_mode=result.get("intake_mode", "manual"),
        industry=result.get("industry"),
        employee_count=result.get("employee_count"),
        total_annual_spend=result.get("total_annual_spend", 0),
        total_identified_savings=result.get("total_identified_savings", 0),
        total_quick_win_savings=result.get("total_quick_win_savings", 0),
        total_strategic_savings=result.get("total_strategic_savings", 0),
        current_step=result.get("current_step", "complete"),
        step_status=result.get("step_status", "completed"),
        messages=result.get("messages", []),
        analysis_data={
            "ecosystem_findings": result.get("ecosystem_findings", []),
            "waste_findings": result.get("waste_findings", []),
            "alternatives": result.get("alternatives", []),
            "negotiation_briefs": result.get("negotiation_briefs", []),
        },
    )
    db.add(session_model)
    for lic in result.get("licenses", []):
        db.add(LicenseModel(
            session_id=result["session_id"],
            vendor_name=lic.get("vendor_name", ""),
            product_tier=lic.get("product_tier", ""),
            seat_count=lic.get("seat_count", 0),
            active_users=lic.get("active_users"),
            annual_cost=lic.get("annual_cost", 0),
            renewal_date=lic.get("renewal_date"),
            confidence=lic.get("confidence", "HIGH"),
        ))
    await db.commit()


@router.post("/manual", response_model=IntakeResponse)
async def manual_intake(body: ManualIntakeRequest, db: AsyncSession = Depends(get_db)):
    session_id, state = create_session(intake_mode="manual", company_name=body.company_name, industry=body.industry, employee_count=body.employee_count)
    state["licenses"] = body.licenses
    if body.messages:
        state["messages"] = body.messages
    result = await run_pipeline(state)
    await _save_to_db(db, result)
    return IntakeResponse(
        session_id=result["session_id"], intake_mode="manual",
        current_step=result.get("current_step", "complete"),
        step_status=result.get("step_status", "completed"),
        license_count=len(result.get("licenses", [])),
        total_annual_spend=result.get("total_annual_spend", 0),
        total_waste=result.get("total_identified_savings", 0),
        quick_wins=result.get("total_quick_win_savings", 0),
        strategic_savings=result.get("total_strategic_savings", 0),
        licenses=result.get("licenses", []),
        ecosystem_findings=result.get("ecosystem_findings", []),
        waste_findings=result.get("waste_findings", []),
        alternatives=result.get("alternatives", []),
        negotiation_briefs=result.get("negotiation_briefs", []),
        messages=result.get("messages", []),
    )


@router.post("/ai-agent", response_model=IntakeResponse)
async def ai_agent_intake(body: AIAgentIntakeRequest, db: AsyncSession = Depends(get_db)):
    session_id, state = create_session(intake_mode="ai_agent", company_name=body.company_name, industry=body.industry, employee_count=body.employee_count)
    result = await run_pipeline(state)
    await _save_to_db(db, result)
    return IntakeResponse(
        session_id=result["session_id"], intake_mode="ai_agent",
        current_step=result.get("current_step", "complete"),
        step_status=result.get("step_status", "completed"),
        license_count=len(result.get("licenses", [])),
        total_annual_spend=result.get("total_annual_spend", 0),
        total_waste=result.get("total_identified_savings", 0),
        quick_wins=result.get("total_quick_win_savings", 0),
        strategic_savings=result.get("total_strategic_savings", 0),
        licenses=result.get("licenses", []),
        ecosystem_findings=result.get("ecosystem_findings", []),
        waste_findings=result.get("waste_findings", []),
        alternatives=result.get("alternatives", []),
        negotiation_briefs=result.get("negotiation_briefs", []),
        messages=result.get("messages", []),
    )
