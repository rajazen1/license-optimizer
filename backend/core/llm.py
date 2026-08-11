"""Shared LLM factory — supports Azure OpenAI and standard OpenAI."""
from __future__ import annotations
from langchain_openai import AzureChatOpenAI, ChatOpenAI
from langchain_core.language_models.chat_models import BaseChatModel
from core.config import get_settings


def get_llm(max_tokens: int = 1024) -> BaseChatModel:
    settings = get_settings()
    if settings.azure_openai_endpoint and settings.azure_openai_api_key:
        endpoint = settings.azure_openai_endpoint
        if "/openai" in endpoint:
            endpoint = endpoint.split("/openai")[0]
        return AzureChatOpenAI(
            azure_endpoint=endpoint,
            azure_deployment=settings.azure_openai_deployment,
            openai_api_key=settings.azure_openai_api_key,
            openai_api_version=settings.azure_openai_api_version,
            max_tokens=max_tokens,
            temperature=0.3,
        )
    elif settings.openai_api_key:
        return ChatOpenAI(
            model=settings.openai_model,
            openai_api_key=settings.openai_api_key,
            max_tokens=max_tokens,
            temperature=0.3,
        )
    raise RuntimeError("No LLM configured. Set OPENAI_API_KEY or AZURE_OPENAI_API_KEY in .env")
