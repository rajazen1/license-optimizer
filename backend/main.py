"""FastAPI application — License Cost Optimizer Platform."""
from __future__ import annotations
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.config import get_settings
from core.logger import setup_logging, get_logger
from db.session import init_db

log = get_logger("api.main")
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()
    await init_db()
    log.info("api.startup", env=settings.app_env, version="1.0.0", database=settings.database_url)
    yield
    log.info("api.shutdown")


app = FastAPI(
    title="License Cost Optimizer API",
    description="AI-powered license optimization with dual-mode intake (manual + AI-agent), LangGraph analysis pipeline.",
    version="1.0.0",
    lifespan=lifespan,
)

_cors = ["http://localhost:3000", "http://localhost:3001", "http://localhost:5173"] if settings.app_env == "development" else [o.strip() for o in settings.cors_allowed_origins.split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=_cors, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

from api.routers import health, intake, analysis, alternatives, renewals, reports, sessions, auth

app.include_router(health.router, tags=["Health"])
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(sessions.router, prefix="/api/v1/sessions", tags=["Sessions"])
app.include_router(intake.router, prefix="/api/v1/intake", tags=["Intake"])
app.include_router(analysis.router, prefix="/api/v1/analysis", tags=["Analysis"])
app.include_router(alternatives.router, prefix="/api/v1/alternatives", tags=["Alternatives"])
app.include_router(renewals.router, prefix="/api/v1/renewals", tags=["Renewals"])
app.include_router(reports.router, prefix="/api/v1/reports", tags=["Reports"])
