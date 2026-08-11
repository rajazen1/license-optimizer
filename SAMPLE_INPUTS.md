# License Cost Optimizer — Sample Test Inputs

Paste any of these JSON arrays into the **Intake → Mode 1 (Manual)** textarea, then click **Analyze**.

---

## Sample 1 — Small Startup (50 employees, $125K/yr)

**Tests:** unused seats, M365 built-in equivalents (Slack, Zoom, Notion), AI tax (ChatGPT)

```json
[
  {"vendor_name":"Slack","product_tier":"Pro","seat_count":50,"active_users":28,"annual_cost":4350,"renewal_date":"2026-09-15","license_model":"per_user"},
  {"vendor_name":"Zoom","product_tier":"Business","seat_count":50,"active_users":50,"annual_cost":9000,"renewal_date":"2026-10-01","license_model":"per_user"},
  {"vendor_name":"Notion","product_tier":"Plus","seat_count":50,"active_users":22,"annual_cost":6000,"renewal_date":"2026-11-01","license_model":"per_user"},
  {"vendor_name":"Figma","product_tier":"Professional","seat_count":12,"active_users":12,"annual_cost":5400,"renewal_date":"2026-12-15","license_model":"per_user"},
  {"vendor_name":"GitHub","product_tier":"Team","seat_count":15,"active_users":15,"annual_cost":660,"renewal_date":"2027-01-01","license_model":"per_user"},
  {"vendor_name":"Calendly","product_tier":"Teams","seat_count":10,"active_users":10,"annual_cost":1920,"renewal_date":"2026-08-30","license_model":"per_user"},
  {"vendor_name":"ChatGPT","product_tier":"Team","seat_count":25,"active_users":12,"annual_cost":7500,"renewal_date":"2027-02-01","license_model":"per_user"},
  {"vendor_name":"1Password","product_tier":"Business","seat_count":50,"active_users":50,"annual_cost":4800,"renewal_date":"2026-10-15","license_model":"per_user"},
  {"vendor_name":"Mailchimp","product_tier":"Premium","seat_count":2,"active_users":2,"annual_cost":4200,"renewal_date":"2027-01-15","license_model":"per_user"},
  {"vendor_name":"Jira","product_tier":"Standard","seat_count":15,"active_users":15,"annual_cost":1222,"renewal_date":"2026-12-31","license_model":"per_user"}
]
```

**Expected findings:**
- Slack: 22 unused seats → reclaim ~$1,500
- Notion: 28 unused seats → reclaim ~$2,000
- ChatGPT: AI tax alert, 13 unused seats
- Slack/Zoom/Notion/Calendly/1Password: M365 built-in equivalents exist
- Figma → Penpot (OSS), Slack → Mattermost (OSS)

---

## Sample 2 — Mid-Market Tech (250 employees, $900K+/yr)

**Tests:** duplicates (Notion+Confluence), tier mismatch (Salesforce Enterprise for <100 seats), overpriced detection, Datadog alternative, negotiation playbooks

```json
[
  {"vendor_name":"Salesforce","product_tier":"Enterprise","seat_count":250,"active_users":178,"annual_cost":495000,"renewal_date":"2026-12-31","license_model":"per_user"},
  {"vendor_name":"Slack","product_tier":"Pro","seat_count":250,"active_users":210,"annual_cost":21750,"renewal_date":"2026-10-15","license_model":"per_user"},
  {"vendor_name":"Notion","product_tier":"Plus","seat_count":120,"active_users":120,"annual_cost":14400,"renewal_date":"2026-09-01","license_model":"per_user"},
  {"vendor_name":"Confluence","product_tier":"Standard","seat_count":80,"active_users":80,"annual_cost":5800,"renewal_date":"2026-09-01","license_model":"per_user"},
  {"vendor_name":"Datadog","product_tier":"Enterprise","seat_count":250,"active_users":180,"annual_cost":186000,"renewal_date":"2027-03-15","license_model":"per_user"},
  {"vendor_name":"Zoom","product_tier":"Business","seat_count":250,"active_users":250,"annual_cost":45000,"renewal_date":"2026-08-30","license_model":"per_user"},
  {"vendor_name":"Tableau","product_tier":"Creator","seat_count":25,"active_users":8,"annual_cost":90000,"renewal_date":"2026-11-01","license_model":"per_user"},
  {"vendor_name":"Figma","product_tier":"Enterprise","seat_count":40,"active_users":38,"annual_cost":27000,"renewal_date":"2027-01-15","license_model":"per_user"},
  {"vendor_name":"GitHub","product_tier":"Enterprise","seat_count":60,"active_users":60,"annual_cost":13800,"renewal_date":"2027-04-01","license_model":"per_user"},
  {"vendor_name":"Airtable","product_tier":"Business","seat_count":30,"active_users":18,"annual_cost":10800,"renewal_date":"2026-11-15","license_model":"per_user"},
  {"vendor_name":"Sentry","product_tier":"Business","seat_count":20,"active_users":20,"annual_cost":6240,"renewal_date":"2027-02-15","license_model":"per_user"},
  {"vendor_name":"Docusign","product_tier":"Business Pro","seat_count":15,"active_users":10,"annual_cost":4800,"renewal_date":"2026-12-15","license_model":"per_user"},
  {"vendor_name":"ChatGPT","product_tier":"Enterprise","seat_count":100,"active_users":45,"annual_cost":60000,"renewal_date":"2027-02-01","license_model":"per_user"}
]
```

**Expected findings:**
- Salesforce: 72 unused seats ($142K waste), tier mismatch (Enterprise at <100 seats)
- Notion + Confluence: Duplicate documentation tools ($14,400 + $5,800→ consolidate)
- Datadog: SigNoz OSS alternative ($186K→$5K, 97% savings)
- Tableau: 17 unused seats ($61K), M365 Power BI built-in
- ChatGPT: AI tax + 55 unused seats ($33K)
- Zoom: M365 Teams built-in ($45K savings)
- Slack: M365 Teams built-in ($21,750 savings)
- Figma→Penpot, Airtable→NocoDB, Docusign→M365 eSignature

---

## Sample 3 — Enterprise (1000+ employees, $3.2M+/yr)

**Tests:** Microsoft EA renewal, Salesforce unused seats, multi-category overlap, major negotiation playbooks, all waste categories

```json
[
  {"vendor_name":"Salesforce","product_tier":"Enterprise","seat_count":850,"active_users":620,"annual_cost":1683000,"renewal_date":"2026-12-31","license_model":"per_user"},
  {"vendor_name":"Slack","product_tier":"Business+","seat_count":1000,"active_users":890,"annual_cost":150000,"renewal_date":"2026-11-15","license_model":"per_user"},
  {"vendor_name":"Zoom","product_tier":"Business","seat_count":1000,"active_users":1000,"annual_cost":180000,"renewal_date":"2026-10-30","license_model":"per_user"},
  {"vendor_name":"Notion","product_tier":"Enterprise","seat_count":400,"active_users":380,"annual_cost":72000,"renewal_date":"2027-01-01","license_model":"per_user"},
  {"vendor_name":"Confluence","product_tier":"Premium","seat_count":350,"active_users":340,"annual_cost":27000,"renewal_date":"2027-01-01","license_model":"per_user"},
  {"vendor_name":"Jira","product_tier":"Premium","seat_count":500,"active_users":480,"annual_cost":96000,"renewal_date":"2027-02-15","license_model":"per_user"},
  {"vendor_name":"Trello","product_tier":"Business","seat_count":120,"active_users":40,"annual_cost":15000,"renewal_date":"2026-09-30","license_model":"per_user"},
  {"vendor_name":"Datadog","product_tier":"Enterprise","seat_count":1000,"active_users":700,"annual_cost":480000,"renewal_date":"2027-03-31","license_model":"per_user"},
  {"vendor_name":"Tableau","product_tier":"Creator","seat_count":60,"active_users":18,"annual_cost":210000,"renewal_date":"2027-02-01","license_model":"per_user"},
  {"vendor_name":"Figma","product_tier":"Enterprise","seat_count":150,"active_users":140,"annual_cost":108000,"renewal_date":"2027-04-01","license_model":"per_user"},
  {"vendor_name":"Dropbox","product_tier":"Business","seat_count":800,"active_users":650,"annual_cost":115200,"renewal_date":"2026-12-15","license_model":"per_user"},
  {"vendor_name":"Miro","product_tier":"Business","seat_count":200,"active_users":95,"annual_cost":48000,"renewal_date":"2027-01-15","license_model":"per_user"},
  {"vendor_name":"SurveyMonkey","product_tier":"Enterprise","seat_count":50,"active_users":25,"annual_cost":15000,"renewal_date":"2026-08-30","license_model":"per_user"},
  {"vendor_name":"Calendly","product_tier":"Enterprise","seat_count":200,"active_users":80,"annual_cost":36000,"renewal_date":"2026-10-15","license_model":"per_user"},
  {"vendor_name":"Docusign","product_tier":"Business Pro","seat_count":150,"active_users":90,"annual_cost":36000,"renewal_date":"2027-01-31","license_model":"per_user"},
  {"vendor_name":"ChatGPT","product_tier":"Enterprise","seat_count":500,"active_users":180,"annual_cost":300000,"renewal_date":"2027-03-01","license_model":"per_user"},
  {"vendor_name":"Grammarly","product_tier":"Business","seat_count":200,"active_users":70,"annual_cost":36000,"renewal_date":"2026-11-30","license_model":"per_user"},
  {"vendor_name":"1Password","product_tier":"Business","seat_count":1000,"active_users":950,"annual_cost":96000,"renewal_date":"2027-02-28","license_model":"per_user"}
]
```

**Expected findings:**
- Salesforce: 230 unused seats → **$455K waste**
- Trello + Jira: Duplicate PM tools → consolidate
- Notion + Confluence: Duplicate docs → consolidate
- Datadog: 300 unused seats → **$144K waste** + OSS alternative
- Tableau: 42 unused seats → **$147K waste** + M365 Power BI
- Dropbox: M365 OneDrive built-in → **$115K savings**
- Miro: M365 Whiteboard built-in → $48K
- SurveyMonkey: M365 Forms → $15K
- Calendly: M365 Bookings → $36K
- Docusign: M365 eSignature → $36K
- ChatGPT: 320 unused AI seats → **$192K AI tax waste**
- Grammarly: M365 Editor → $36K
- 1Password: M365 Authenticator → $96K
- Zoom: M365 Teams → $180K

**Total built-in M365 savings potential across all 3 samples.** 

---

## How to Use

1. Open `http://localhost:5173/intake`
2. Make sure **Mode 1 — Manual** is selected (left card)
3. Copy one of the JSON blocks above
4. Paste into the textarea
5. Click **Analyze**
6. Browse results:
   - **Dashboard** → see savings cards and waste radar
   - **Inventory** → license table with confidence badges
   - **Ecosystem Fit** → built-in M365/Google equivalents
   - **Alternatives** → OSS/competitor TCO comparison
   - **Renewals** → negotiation playbooks per vendor
   - **Reports** → waste breakdown by category
   - **Agents** → pipeline visualization
