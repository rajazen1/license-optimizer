"""LicenseOptimizerState — shared TypedDict across all LangGraph nodes."""
from __future__ import annotations
from typing import Any, Optional
from typing_extensions import TypedDict, NotRequired


class LicenseRecord(TypedDict, total=False):
    vendor_name: str
    product_name: str
    product_tier: str
    license_model: str
    seat_count: int
    active_users: NotRequired[int]
    annual_cost: float
    per_unit_cost: NotRequired[float]
    renewal_date: str
    auto_renewal: NotRequired[bool]
    notice_window_days: NotRequired[int]
    department: NotRequired[str]
    confidence: NotRequired[str]


class EcosystemFitResult(TypedDict, total=False):
    tool_name: str
    has_built_in_equivalent: bool
    built_in_tool: str
    built_in_suite: str
    annual_savings_potential: float
    migration_effort: str
    payback_months: int


class WasteFinding(TypedDict, total=False):
    tool_name: str
    waste_type: str
    detail: str
    annual_waste: float
    recommended_action: str
    priority: str


class AlternativeOption(TypedDict, total=False):
    tool_name: str
    current_annual_cost: float
    alternative_name: str
    alternative_type: str
    alternative_annual_cost: float
    migration_cost: float
    year1_tco: float
    one_year_savings: float
    payback_period_months: float
    risk_level: str
    maturity_score: float
    risk_factors: list[dict[str, str]]


class NegotiationBrief(TypedDict, total=False):
    vendor_name: str
    renewal_date: str
    current_annual_cost: float
    recommended_actions: list[str]
    target_savings: float
    best_negotiation_window: str
    competitive_leverage: list[str]
    key_clauses_to_negotiate: list[str]


class LossState(TypedDict, total=False):
    session_id: str
    intake_mode: str
    company_name: NotRequired[str]
    industry: NotRequired[str]
    employee_count: NotRequired[int]
    current_step: str
    step_status: str
    completed_steps: list[str]
    failed_steps: list[str]
    licenses: list[LicenseRecord]
    ecosystem_findings: list[EcosystemFitResult]
    waste_findings: list[WasteFinding]
    alternatives: list[AlternativeOption]
    negotiation_briefs: list[NegotiationBrief]
    total_annual_spend: NotRequired[float]
    total_identified_savings: NotRequired[float]
    total_quick_win_savings: NotRequired[float]
    total_strategic_savings: NotRequired[float]
    messages: list[dict[str, str]]
    agent_notes: list[str]
    error: NotRequired[Optional[str]]
    created_at: NotRequired[str]
    updated_at: NotRequired[str]
    extra: NotRequired[dict[str, Any]]
