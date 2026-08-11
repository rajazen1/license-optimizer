"""Sessions router — list and retrieve persisted analysis sessions."""
from __future__ import annotations
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from db.session import get_db
from db.models import SessionModel, LicenseModel

router = APIRouter()


class LicenseOut(BaseModel):
    vendor_name: str
    product_tier: str | None = None
    seat_count: int = 0
    active_users: int | None = None
    annual_cost: float = 0.0
    renewal_date: str | None = None
    confidence: str = "HIGH"

    class Config:
        from_attributes = True


class SessionOut(BaseModel):
    id: str
    company_name: str | None = None
    intake_mode: str
    industry: str | None = None
    employee_count: int | None = None
    total_annual_spend: float
    total_identified_savings: float
    total_quick_win_savings: float
    total_strategic_savings: float
    current_step: str
    step_status: str
    messages: list[dict] = []
    analysis_data: dict = {}
    licenses: list[LicenseOut] = []
    created_at: str | None = None
    updated_at: str | None = None

    class Config:
        from_attributes = True


@router.get("/", response_model=list[SessionOut])
async def list_sessions(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(SessionModel).options(selectinload(SessionModel.licenses)).order_by(SessionModel.created_at.desc()).limit(20)
    )
    sessions = result.scalars().all()
    out = []
    for s in sessions:
        out.append(SessionOut(
            id=s.id, company_name=s.company_name, intake_mode=s.intake_mode,
            industry=s.industry, employee_count=s.employee_count,
            total_annual_spend=s.total_annual_spend or 0,
            total_identified_savings=s.total_identified_savings or 0,
            total_quick_win_savings=s.total_quick_win_savings or 0,
            total_strategic_savings=s.total_strategic_savings or 0,
            current_step=s.current_step, step_status=s.step_status,
            messages=s.messages or [], analysis_data=s.analysis_data or {},
            licenses=[LicenseOut.model_validate(l) for l in s.licenses],
            created_at=s.created_at.isoformat() if s.created_at else None,
            updated_at=s.updated_at.isoformat() if s.updated_at else None,
        ))
    return out


@router.get("/{session_id}", response_model=SessionOut)
async def get_session(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(SessionModel).options(selectinload(SessionModel.licenses)).where(SessionModel.id == session_id)
    )
    s = result.scalar_one()
    return SessionOut(
        id=s.id, company_name=s.company_name, intake_mode=s.intake_mode,
        industry=s.industry, employee_count=s.employee_count,
        total_annual_spend=s.total_annual_spend or 0,
        total_identified_savings=s.total_identified_savings or 0,
        total_quick_win_savings=s.total_quick_win_savings or 0,
        total_strategic_savings=s.total_strategic_savings or 0,
        current_step=s.current_step, step_status=s.step_status,
        messages=s.messages or [], analysis_data=s.analysis_data or {},
        licenses=[LicenseOut.model_validate(l) for l in s.licenses],
        created_at=s.created_at.isoformat() if s.created_at else None,
        updated_at=s.updated_at.isoformat() if s.updated_at else None,
    )
