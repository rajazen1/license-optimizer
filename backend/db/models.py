"""SQLAlchemy models — sessions, licenses, analysis results."""
from __future__ import annotations
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, JSON, Text
from sqlalchemy.orm import DeclarativeBase, relationship


class Base(DeclarativeBase):
    pass


class SessionModel(Base):
    __tablename__ = "sessions"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_name = Column(String(255), nullable=True)
    intake_mode = Column(String(20), default="manual")
    industry = Column(String(100), nullable=True)
    employee_count = Column(Integer, nullable=True)
    total_annual_spend = Column(Float, default=0.0)
    total_identified_savings = Column(Float, default=0.0)
    total_quick_win_savings = Column(Float, default=0.0)
    total_strategic_savings = Column(Float, default=0.0)
    current_step = Column(String(50), default="intake")
    step_status = Column(String(20), default="pending")
    messages = Column(JSON, default=list)
    analysis_data = Column(JSON, default=dict)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    licenses = relationship("LicenseModel", back_populates="session", cascade="all, delete-orphan")


class LicenseModel(Base):
    __tablename__ = "licenses"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String(36), ForeignKey("sessions.id"), nullable=False)
    vendor_name = Column(String(255), nullable=False)
    product_tier = Column(String(100), nullable=True)
    seat_count = Column(Integer, default=0)
    active_users = Column(Integer, nullable=True)
    annual_cost = Column(Float, default=0.0)
    renewal_date = Column(String(10), nullable=True)
    confidence = Column(String(20), default="HIGH")
    session = relationship("SessionModel", back_populates="licenses")
