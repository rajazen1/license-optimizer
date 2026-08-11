"""Central configuration — reads from .env via pydantic-settings."""
from __future__ import annotations
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    app_secret_key: str = "change-me-in-production"
    log_level: str = "INFO"
    cors_allowed_origins: str = ""

    database_url: str = "sqlite+aiosqlite:///./license_optimizer.db"
    redis_url: str = ""

    azure_openai_endpoint: str = ""
    azure_openai_api_key: str = ""
    azure_openai_deployment: str = "gpt-4.1-mini"
    azure_openai_embedding_deployment: str = "text-embedding-3-small"
    azure_openai_api_version: str = "2025-01-01-preview"

    openai_api_key: str = ""
    openai_model: str = "gpt-4.1-mini"

    tavily_api_key: str = ""

    phoenix_collector_endpoint: str = ""
    phoenix_project_name: str = "license-optimizer"
    langsmith_api_key: str = ""
    langsmith_project: str = "license-optimizer"
    otel_exporter_otlp_endpoint: str = "http://localhost:4317"


@lru_cache
def get_settings() -> Settings:
    return Settings()
