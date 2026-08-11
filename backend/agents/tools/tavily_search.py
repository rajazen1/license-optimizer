"""Tavily Search Tool — web search for discovering a company's software stack."""
from __future__ import annotations
import httpx
from core.config import get_settings
from core.logger import get_logger

log = get_logger("tools.tavily")

TAVILY_BASE_URL = "https://api.tavily.com/search"


def _get_api_key() -> str | None:
    settings = get_settings()
    key = (settings.tavily_api_key or "").strip()
    return key if key else None


async def search_company_stack(company_name: str) -> list[str]:
    api_key = _get_api_key()
    if not api_key:
        log.warning("tavily.no_api_key", hint="Set TAVILY_API_KEY in .env or environment")
        return []

    try:
        async with httpx.AsyncClient(timeout=15, verify=False) as client:
            resp = await client.post(
                TAVILY_BASE_URL,
                json={
                    "api_key": api_key,
                    "query": f'"{company_name}" software stack SaaS tools technology vendors',
                    "search_depth": "basic",
                    "include_answer": True,
                    "max_results": 10,
                },
            )
            resp.raise_for_status()
            data = resp.json()

            tool_names: list[str] = []
            raw_text = data.get("answer", "") + " " + " ".join(r.get("content", "") for r in data.get("results", []))

            known_vendors = [
                "salesforce", "hubspot", "slack", "microsoft", "google", "zoom", "notion", "jira",
                "confluence", "trello", "asana", "figma", "adobe", "tableau", "power bi",
                "datadog", "new relic", "sentry", "pagerduty", "okta", "auth0", "crowdstrike",
                "servicenow", "workday", "oracle", "sap", "github", "gitlab", "docker",
                "kubernetes", "aws", "azure", "gcp", "digitalocean", "twilio", "stripe",
                "intercom", "zendesk", "freshdesk", "docusign", "box", "dropbox", "mailchimp",
                "sendgrid", "snowflake", "dbt", "fivetran", "looker", "metabase", "amplitude",
                "mixpanel", "fullstory", "launchdarkly", "split.io", "posthog",
                "linear", "snyk", "sonarqube", "vercel", "netlify", "miro",
                "notion", "airtable", "zapier", "calendly", "1password", "bitwarden",
            ]
            for vendor in known_vendors:
                if vendor.lower() in raw_text.lower():
                    tool_names.append(vendor)

            log.info("tavily.search_success", company=company_name, tools_found=len(tool_names))
            return list(set(tool_names))[:15]

    except Exception as e:
        log.error("tavily.search_failed", error=str(e))
        return []
