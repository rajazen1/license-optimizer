VENDOR_KB = {
    "microsoft": {"products": ["Microsoft 365", "Azure", "Dynamics 365", "Power BI", "Teams", "GitHub Enterprise"], "pricing": {"Microsoft 365 E3": 36, "Microsoft 365 E5": 57, "Power BI Pro": 10, "Azure DevOps": 6}, "contract": "3yr EA, June FYE"},
    "salesforce": {"products": ["Sales Cloud", "Service Cloud", "Marketing Cloud", "Slack", "Tableau", "Mulesoft"], "pricing": {"Sales Cloud Enterprise": 165, "Sales Cloud Unlimited": 330, "Slack Pro": 7.25, "Tableau Creator": 70}, "contract": "Annual, Jan FYE"},
    "google": {"products": ["Google Workspace", "Google Cloud", "Looker", "BigQuery"], "pricing": {"Workspace Business Std": 14.40, "Workspace Enterprise": 27.00, "Looker": 30}, "contract": "Annual, Dec FYE"},
    "adobe": {"products": ["Creative Cloud", "Acrobat Sign", "Experience Cloud", "Marketo"], "pricing": {"CC All Apps": 59.99, "Acrobat Pro": 19.99, "Marketo Engage": 1500}, "contract": "Annual, Dec FYE"},
    "atlassian": {"products": ["Jira", "Confluence", "Bitbucket", "Opsgenie", "Trello"], "pricing": {"Jira Standard": 8.15, "Jira Premium": 16.00, "Confluence Std": 6.05}, "contract": "Monthly/Annual, Jun FYE"},
    "datadog": {"products": ["Infrastructure", "APM", "Log Management", "Synthetics"], "pricing": {"Infra Pro": 15, "APM Pro": 35, "Log Mgmt": 1.70}, "contract": "Annual, consumption"},
    "servicenow": {"products": ["ITSM", "ITOM", "HRSD", "CSM", "SPM"], "pricing": {"ITSM Pro": 100, "ITOM Std": 150, "HRSD Enterprise": 85}, "contract": "Annual, Dec FYE"},
    "hubspot": {"products": ["Marketing Hub", "Sales Hub", "Service Hub", "CMS Hub"], "pricing": {"Marketing Pro": 890, "Sales Pro": 90, "Service Pro": 90}, "contract": "Annual, Dec FYE"},
    "zendesk": {"products": ["Support", "Sales", "Sunshine", "Gather"], "pricing": {"Support Pro": 89, "Suite Growth": 89, "Suite Pro": 115}, "contract": "Annual, Jan FYE"},
    "slack": {"products": ["Slack Pro", "Slack Business+", "Slack Enterprise Grid"], "pricing": {"Slack Pro": 7.25, "Slack Business+": 12.50, "Slack Enterprise Grid": 15.00}, "contract": "Annual"},
    "zoom": {"products": ["Zoom Pro", "Zoom Business", "Zoom Enterprise", "Zoom Phone"], "pricing": {"Zoom Pro": 14.99, "Zoom Business": 19.99, "Zoom Enterprise": 25.00}, "contract": "Annual"},
    "notion": {"products": ["Notion Plus", "Notion Business", "Notion Enterprise"], "pricing": {"Notion Plus": 10, "Notion Business": 15, "Notion Enterprise": 25}, "contract": "Annual"},
    "figma": {"products": ["Figma Pro", "Figma Organization", "Figma Enterprise", "FigJam"], "pricing": {"Figma Pro": 12, "Figma Org": 45, "Figma Enterprise": 75}, "contract": "Annual"},
    "okta": {"products": ["SSO", "MFA", "Lifecycle Mgmt", "Identity Governance"], "pricing": {"SSO": 2, "SSO+MFA": 6, "Identity Governance": 9}, "contract": "Annual, Jan FYE"},
    "workday": {"products": ["HCM", "Financials", "Payroll", "Adaptive Planning"], "pricing": {"HCM Pro": 99, "Financials Pro": 150, "Payroll": 75}, "contract": "Annual, Jan FYE"},
    "github": {"products": ["GitHub Team", "GitHub Enterprise", "GitHub Copilot"], "pricing": {"GitHub Team": 4, "GitHub Enterprise": 21, "Copilot": 19}, "contract": "Annual"},
    "docker": {"products": ["Docker Pro", "Docker Team", "Docker Business"], "pricing": {"Docker Pro": 5, "Docker Team": 7, "Docker Business": 21}, "contract": "Annual"},
    "snyk": {"products": ["Snyk Pro", "Snyk Team", "Snyk Enterprise"], "pricing": {"Snyk Pro": 98, "Snyk Team": 198, "Snyk Enterprise": 300}, "contract": "Annual"},
    "crowdstrike": {"products": ["Falcon Pro", "Falcon Enterprise", "Falcon Complete"], "pricing": {"Falcon Pro": 8, "Falcon Enterprise": 15, "Falcon Complete": 25}, "contract": "Annual, Jan FYE"},
    "oracle": {"products": ["Oracle Cloud", "Oracle Database", "Fusion ERP", "NetSuite", "Java SE"], "pricing": {"Fusion ERP": 200, "NetSuite Mid-Mkt": 999, "Java SE": 25}, "contract": "Multi-year, May FYE"},
    "sap": {"products": ["SAP S/4HANA", "SuccessFactors", "Ariba", "Concur", "Analytics Cloud"], "pricing": {"S/4HANA Cloud": 180, "SuccessFactors": 85, "Concur": 9}, "contract": "Annual, Dec FYE"},
}

INDUSTRY_TOOLS = {
    "technology": ["github", "jira", "slack", "datadog", "figma", "notion", "aws", "google cloud", "docker", "linear", "sentry", "vercel", "okta", "snyk", "launchdarkly", "databricks"],
    "finance": ["salesforce", "microsoft", "oracle", "sap", "workday", "servicenow", "bloomberg", "tableau", "docusign", "crowdstrike", "netskope", "snowflake"],
    "healthcare": ["microsoft", "salesforce", "servicenow", "workday", "tableau", "docusign", "crowdstrike", "okta", "box", "zscaler", "veeva", "coupa"],
    "retail": ["salesforce", "microsoft", "zendesk", "hubspot", "mailchimp", "shopify", "adobe", "oracle", "sap", "workday", "stripe"],
    "manufacturing": ["microsoft", "oracle", "sap", "salesforce", "servicenow", "adobe", "autocad", "solidworks", "matlab", "ansys", "siemens", "ptc"],
    "government": ["microsoft", "servicenow", "oracle", "salesforce", "adobe", "sailpoint", "tenable", "palo alto", "ibm"],
    "education": ["microsoft", "google", "zoom", "canvas", "notion", "adobe", "workday", "slack", "turnitin", "coursera"],
}


def search_vendor(name: str) -> dict | None:
    return VENDOR_KB.get(name.lower())


def estimate_cost(vendor: str, product: str, seats: int = 100) -> float | None:
    info = VENDOR_KB.get(vendor.lower(), {})
    pricing = info.get("pricing", {})
    best_match = None
    for k, rate in pricing.items():
        if product.lower() in k.lower():
            return rate * seats * 12
        if any(w in k.lower() for w in product.lower().split()):
            best_match = rate
    if best_match:
        return best_match * seats * 12
    if pricing:
        avg_rate = sum(pricing.values()) / len(pricing)
        return avg_rate * seats * 12
    return None


def get_industry_tools(industry: str) -> list[str]:
    return INDUSTRY_TOOLS.get(industry.lower(), [])
