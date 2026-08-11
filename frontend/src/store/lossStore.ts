import { create } from 'zustand'
import type { LicenseRecord, EcosystemFinding, WasteFinding, AlternativeOption, NegotiationBrief } from '../types'
import * as api from '../services/api'

interface HistorySnapshot {
  companyName: string; timestamp: string;
  licenses: LicenseRecord[]; ecosystemFindings: EcosystemFinding[]; wasteFindings: WasteFinding[];
  alternatives: AlternativeOption[]; negotiationBriefs: NegotiationBrief[];
  totalSpend: number; totalSavings: number; quickWins: number; strategicSavings: number;
  messages: Array<{ role: string; agent?: string; content: string }>;
}

interface LossStore {
  sessionId: string | null; companyName: string; intakeMode: 'manual' | 'ai_agent';
  licenses: LicenseRecord[]; ecosystemFindings: EcosystemFinding[]; wasteFindings: WasteFinding[];
  alternatives: AlternativeOption[]; negotiationBriefs: NegotiationBrief[];
  totalSpend: number; totalSavings: number; quickWins: number; strategicSavings: number;
  messages: Array<{ role: string; agent?: string; content: string }>;
  loading: boolean; error: string | null;
  analysisHistory: HistorySnapshot[];
  auth: { token: string; role: string; name: string; company: string | null } | null;
  setAuth: (data: any) => void;
  logout: () => void;
  setIntakeMode: (m: 'manual' | 'ai_agent') => void;
  submitManualIntake: (name: string, licenses: LicenseRecord[]) => Promise<void>;
  submitAIAgentIntake: (name: string, industry?: string, empCount?: number) => Promise<void>;
  addLicense: (l: LicenseRecord) => void;
  removeLicense: (i: number) => void;
  reset: () => void;
  clearHistory: () => void;
  restoreAnalysis: (index: number) => void;
  loadHistory: () => Promise<void>;
  loadDemoData: () => void;
}

const DEMO_LICENSES: LicenseRecord[] = [
  {vendor_name:'Salesforce',product_tier:'Enterprise',seat_count:250,active_users:180,annual_cost:495000,renewal_date:'2026-12-31',confidence:'HIGH'},
  {vendor_name:'Slack',product_tier:'Pro',seat_count:150,active_users:95,annual_cost:18000,renewal_date:'2026-10-15',confidence:'HIGH'},
  {vendor_name:'Zoom',product_tier:'Business',seat_count:100,active_users:85,annual_cost:19900,renewal_date:'2026-09-01',confidence:'HIGH'},
  {vendor_name:'Tableau',product_tier:'Creator',seat_count:40,active_users:28,annual_cost:33600,renewal_date:'2027-03-15',confidence:'MEDIUM'},
  {vendor_name:'Adobe CC',product_tier:'Enterprise',seat_count:80,active_users:52,annual_cost:72000,renewal_date:'2026-11-30',confidence:'HIGH'},
  {vendor_name:'GitHub',product_tier:'Enterprise',seat_count:120,active_users:110,annual_cost:46800,renewal_date:'2027-01-20',confidence:'HIGH'},
  {vendor_name:'ServiceNow',product_tier:'Professional',seat_count:90,active_users:72,annual_cost:450000,renewal_date:'2026-08-31',confidence:'MEDIUM'},
  {vendor_name:'Miro',product_tier:'Business',seat_count:60,active_users:40,annual_cost:12000,renewal_date:'2027-02-01',confidence:'LOW'},
]

const DEMO_ECOSYSTEM: EcosystemFinding[] = [
  {tool_name:'Slack',has_built_in_equivalent:true,built_in_tool:'Microsoft Teams',built_in_suite:'M365',annual_savings_potential:18000,migration_effort:'Low',payback_months:0},
  {tool_name:'Zoom',has_built_in_equivalent:true,built_in_tool:'Microsoft Teams Meetings',built_in_suite:'M365',annual_savings_potential:19900,migration_effort:'Low',payback_months:0},
  {tool_name:'Miro',has_built_in_equivalent:true,built_in_tool:'Microsoft Whiteboard',built_in_suite:'M365',annual_savings_potential:12000,migration_effort:'Medium',payback_months:2},
  {tool_name:'Tableau',has_built_in_equivalent:true,built_in_tool:'Power BI',built_in_suite:'M365',annual_savings_potential:33600,migration_effort:'Medium',payback_months:3},
  {tool_name:'Salesforce',has_built_in_equivalent:false},
  {tool_name:'Adobe CC',has_built_in_equivalent:false},
  {tool_name:'GitHub',has_built_in_equivalent:false},
  {tool_name:'ServiceNow',has_built_in_equivalent:false},
]

const DEMO_WASTE: WasteFinding[] = [
  {tool_name:'Salesforce',waste_type:'unused_seats',detail:'70 of 250 seats idle 45+ days. Reclaim at renewal.',annual_waste:138600,recommended_action:'Reclaim 70 seats at renewal; negotiate tier downgrade for reduced headcount.',priority:'HIGH'},
  {tool_name:'Salesforce',waste_type:'overpriced',detail:'Current $495K vs $300K benchmark. 1.65x markup.',annual_waste:195000,recommended_action:'Present benchmark data; target 25% reduction at renewal.',priority:'HIGH'},
  {tool_name:'Salesforce',waste_type:'ai_tax',detail:'Einstein AI bundled at 37% premium. Only 15% sales team uses AI features.',annual_waste:138600,recommended_action:'Unbundle Einstein; pay per active AI user instead of per-seat.',priority:'MEDIUM'},
  {tool_name:'ServiceNow',waste_type:'overpriced',detail:'Current rate 2.3x market benchmark. Comparable at $210K/yr.',annual_waste:240000,recommended_action:'Present competitor benchmark; target 25% reduction at Nov renewal.',priority:'HIGH'},
  {tool_name:'ServiceNow',waste_type:'unused_seats',detail:'18 of 90 seats have no activity in 60 days.',annual_waste:90000,recommended_action:'Reclaim 18 idle seats; monitor remaining usage monthly.',priority:'MEDIUM'},
  {tool_name:'ServiceNow',waste_type:'tier_mismatch',detail:'Professional tier includes ITSM+ITOM+HRSD. Only ITSM actively used.',annual_waste:120000,recommended_action:'Downgrade to ITSM-only; unbundle ITOM and HRSD.',priority:'HIGH'},
  {tool_name:'Adobe CC',waste_type:'tier_mismatch',detail:'52 active users include 28 who only use Acrobat, not full Creative Cloud.',annual_waste:25200,recommended_action:'Split: 24 CC Enterprise + 28 Acrobat Pro. Saves $25,200/yr.',priority:'MEDIUM'},
  {tool_name:'Adobe CC',waste_type:'unused_seats',detail:'28 seats have no activity in 30+ days.',annual_waste:25200,recommended_action:'Reclaim 28 idle seats; only pay for active designers.',priority:'MEDIUM'},
  {tool_name:'Adobe CC',waste_type:'overpriced',detail:'Creative Cloud Enterprise at $900/seat vs Affinity at $165 lifetime.',annual_waste:41400,recommended_action:'Explore Affinity Suite for basic design needs; keep CC only for advanced users.',priority:'LOW'},
  {tool_name:'Miro',waste_type:'unused_seats',detail:'20 of 60 seats have no login in 60 days.',annual_waste:4000,recommended_action:'Reclaim 20 seats; migrate to M365 Whiteboard for remaining users.',priority:'MEDIUM'},
  {tool_name:'Miro',waste_type:'duplicate',detail:'Both Miro and Figma used for whiteboarding. Duplicate function.',annual_waste:6000,recommended_action:'Consolidate to one whiteboard tool; choose Figma if design-heavy, Miro if PM-heavy.',priority:'LOW'},
  {tool_name:'Miro',waste_type:'ai_tax',detail:'Miro AI features ($3/user/mo) only used by 8 of 60 users.',annual_waste:1872,recommended_action:'Disable Miro AI for non-active users; save per-seat AI fee.',priority:'LOW'},
  {tool_name:'GitHub',waste_type:'ai_tax',detail:'GitHub Copilot at 37% premium. Only 15 devs use AI features regularly.',annual_waste:14000,recommended_action:'Unbundle Copilot; pay separately for 15 active AI users.',priority:'MEDIUM'},
  {tool_name:'GitHub',waste_type:'unused_seats',detail:'10 of 120 seats inactive 30+ days (ex-employees, contractors).',annual_waste:3900,recommended_action:'Audit seat assignments; remove ex-employee access.',priority:'LOW'},
  {tool_name:'Tableau',waste_type:'unused_seats',detail:'12 Creator licenses unused. Shift report consumers to Power BI free tier.',annual_waste:10080,recommended_action:'Reclaim 12 Creator seats; migrate 20 viewers to M365 Power BI.',priority:'LOW'},
  {tool_name:'Tableau',waste_type:'overpriced',detail:'Creator at $840/seat vs Metabase at $0 (OSS) or $1K hosted.',annual_waste:29600,recommended_action:'Evaluate Metabase for 80% of use cases; keep Tableau for exec dashboards.',priority:'MEDIUM'},
]

const DEMO_ALTERNATIVES: AlternativeOption[] = [
  {tool_name:'Salesforce',current_annual_cost:495000,alternative_name:'Twenty CRM',alternative_type:'open_source',alternative_annual_cost:12000,migration_cost:85000,year1_tco:97000,one_year_savings:398000,payback_period_months:2,risk_level:'High',maturity_score:0.45,risk_factors:[{type:'data_portability',level:'medium',detail:'Salesforce CSV export; custom objects need manual mapping'},{type:'api_integration',level:'high',detail:'50+ integrations need rewrite'},{type:'user_adoption',level:'high',detail:'180 users need retraining'},{type:'vendor_lockin',level:'low',detail:'No early termination penalty'},{type:'compliance',level:'medium',detail:'Twenty CRM not SOC2 yet'}]},
  {tool_name:'Salesforce',current_annual_cost:495000,alternative_name:'SuiteCRM',alternative_type:'open_source',alternative_annual_cost:2000,migration_cost:95000,year1_tco:97000,one_year_savings:398000,payback_period_months:2,risk_level:'Medium',maturity_score:0.78,risk_factors:[{type:'data_portability',level:'low',detail:'SuiteCRM has migration scripts'},{type:'api_integration',level:'medium',detail:'REST API compatible'},{type:'user_adoption',level:'medium',detail:'Similar UI to Salesforce'},{type:'vendor_lockin',level:'low',detail:'Full data ownership'},{type:'compliance',level:'low',detail:'SOC2 via self-hosted infra'}]},
  {tool_name:'Salesforce',current_annual_cost:495000,alternative_name:'HubSpot Enterprise',alternative_type:'competitor',alternative_annual_cost:95000,migration_cost:150000,year1_tco:245000,one_year_savings:250000,payback_period_months:5,risk_level:'Low',maturity_score:0.92,risk_factors:[{type:'data_portability',level:'low',detail:'HubSpot imports from Salesforce'},{type:'api_integration',level:'low',detail:'Pre-built connectors'},{type:'user_adoption',level:'low',detail:'Familiar CRM UI'},{type:'vendor_lockin',level:'medium',detail:'Annual contract lock'},{type:'compliance',level:'low',detail:'Full SOC2 + GDPR'}]},
  {tool_name:'Salesforce',current_annual_cost:495000,alternative_name:'Zoho CRM',alternative_type:'competitor',alternative_annual_cost:42000,migration_cost:120000,year1_tco:162000,one_year_savings:333000,payback_period_months:3,risk_level:'Low',maturity_score:0.88,risk_factors:[{type:'data_portability',level:'low',detail:'Zoho migration tool'},{type:'api_integration',level:'medium',detail:'Zoho Deluge vs Apex'},{type:'user_adoption',level:'medium',detail:'Different UX paradigm'},{type:'vendor_lockin',level:'low',detail:'Monthly billing option'},{type:'compliance',level:'low',detail:'SOC2 + ISO27001'}]},
  {tool_name:'Salesforce',current_annual_cost:495000,alternative_name:'Odoo CRM',alternative_type:'open_source',alternative_annual_cost:8400,migration_cost:150000,year1_tco:158400,one_year_savings:336600,payback_period_months:4,risk_level:'Medium',maturity_score:0.72,risk_factors:[{type:'data_portability',level:'medium',detail:'Custom export needed'},{type:'api_integration',level:'high',detail:'Python vs Apex rewrites'},{type:'user_adoption',level:'medium',detail:'Learning curve'},{type:'vendor_lockin',level:'low',detail:'Full ownership'},{type:'compliance',level:'low',detail:'Self-hosted compliance'}]},
  {tool_name:'ServiceNow',current_annual_cost:450000,alternative_name:'Jira Service Mgmt',alternative_type:'competitor',alternative_annual_cost:180000,migration_cost:200000,year1_tco:380000,one_year_savings:70000,payback_period_months:9,risk_level:'Medium',maturity_score:0.72,risk_factors:[{type:'data_portability',level:'low',detail:'ITSM data export is standardized via CSV/API'},{type:'api_integration',level:'medium',detail:'3-4 weeks rewiring'},{type:'user_adoption',level:'low',detail:'IT teams know Atlassian'},{type:'vendor_lockin',level:'medium',detail:'Check module termination rights'},{type:'compliance',level:'low',detail:'Both SOC2 + ISO27001'}]},
  {tool_name:'ServiceNow',current_annual_cost:450000,alternative_name:'Freshservice',alternative_type:'competitor',alternative_annual_cost:95000,migration_cost:160000,year1_tco:255000,one_year_savings:195000,payback_period_months:5,risk_level:'Low',maturity_score:0.85,risk_factors:[{type:'data_portability',level:'low',detail:'Freshservice import tool'},{type:'api_integration',level:'low',detail:'REST API compatible'},{type:'user_adoption',level:'low',detail:'Modern intuitive UI'},{type:'vendor_lockin',level:'low',detail:'Monthly plans available'},{type:'compliance',level:'low',detail:'SOC2/HIPAA/GDPR'}]},
  {tool_name:'Tableau',current_annual_cost:33600,alternative_name:'Metabase',alternative_type:'open_source',alternative_annual_cost:3000,migration_cost:15000,year1_tco:18000,one_year_savings:15600,payback_period_months:6,risk_level:'Medium',maturity_score:0.82,risk_factors:[{type:'data_portability',level:'medium',detail:'Workbooks need recreation'},{type:'api_integration',level:'medium',detail:'Embedded dashboards need rewrite'},{type:'user_adoption',level:'medium',detail:'28 analysts need SQL training'},{type:'vendor_lockin',level:'low',detail:'No contract penalty'},{type:'compliance',level:'low',detail:'Self-hosted meets SOC2'}]},
  {tool_name:'Tableau',current_annual_cost:33600,alternative_name:'Apache Superset',alternative_type:'open_source',alternative_annual_cost:2000,migration_cost:18000,year1_tco:20000,one_year_savings:13600,payback_period_months:7,risk_level:'Medium',maturity_score:0.78,risk_factors:[{type:'data_portability',level:'medium',detail:'Manual SQL migration'},{type:'api_integration',level:'medium',detail:'Python-based embed'},{type:'user_adoption',level:'high',detail:'SQL-heavy; steep learning curve'},{type:'vendor_lockin',level:'low',detail:'Full control'},{type:'compliance',level:'low',detail:'Self-hosted'}]},
  {tool_name:'Slack',current_annual_cost:18000,alternative_name:'Mattermost',alternative_type:'open_source',alternative_annual_cost:2400,migration_cost:8000,year1_tco:10400,one_year_savings:7600,payback_period_months:6,risk_level:'Low',maturity_score:0.88,risk_factors:[{type:'data_portability',level:'low',detail:'Slack full workspace export'},{type:'api_integration',level:'medium',detail:'5 bots need rewrite'},{type:'user_adoption',level:'medium',detail:'Similar UI to Slack'},{type:'vendor_lockin',level:'low',detail:'No contract penalty'},{type:'compliance',level:'low',detail:'Self-hosted on-premise'}]},
  {tool_name:'Slack',current_annual_cost:18000,alternative_name:'Rocket.Chat',alternative_type:'open_source',alternative_annual_cost:200,migration_cost:10000,year1_tco:10200,one_year_savings:7800,payback_period_months:7,risk_level:'Medium',maturity_score:0.65,risk_factors:[{type:'data_portability',level:'medium',detail:'Partial export'},{type:'api_integration',level:'medium',detail:'Custom webhooks'},{type:'user_adoption',level:'medium',detail:'Basic chat UI'},{type:'vendor_lockin',level:'low',detail:'Self-hosted'},{type:'compliance',level:'medium',detail:'Self-managed security'}]},
  {tool_name:'Zoom',current_annual_cost:19900,alternative_name:'Google Meet',alternative_type:'built_in',alternative_annual_cost:0,migration_cost:2000,year1_tco:2000,one_year_savings:17900,payback_period_months:1,risk_level:'Low',maturity_score:0.95,risk_factors:[{type:'data_portability',level:'low',detail:'Recordings to Drive'},{type:'api_integration',level:'low',detail:'Standard calendar APIs'},{type:'user_adoption',level:'low',detail:'One click from Gmail'},{type:'vendor_lockin',level:'low',detail:'No Zoom contract assumed'},{type:'compliance',level:'low',detail:'Google SOC2/HIPAA'}]},
  {tool_name:'Miro',current_annual_cost:12000,alternative_name:'M365 Whiteboard',alternative_type:'built_in',alternative_annual_cost:0,migration_cost:3000,year1_tco:3000,one_year_savings:9000,payback_period_months:3,risk_level:'Low',maturity_score:0.91,risk_factors:[{type:'data_portability',level:'medium',detail:'Boards export as images'},{type:'api_integration',level:'low',detail:'M365 integrated'},{type:'user_adoption',level:'low',detail:'Similar interface'},{type:'vendor_lockin',level:'low',detail:'Cancel Miro anytime'},{type:'compliance',level:'low',detail:'M365 enterprise compliance'}]},
  {tool_name:'Miro',current_annual_cost:12000,alternative_name:'Penpot',alternative_type:'open_source',alternative_annual_cost:0,migration_cost:5000,year1_tco:5000,one_year_savings:7000,payback_period_months:5,risk_level:'Medium',maturity_score:0.45,risk_factors:[{type:'data_portability',level:'high',detail:'No Miro export for Penpot'},{type:'api_integration',level:'medium',detail:'New integrations needed'},{type:'user_adoption',level:'medium',detail:'Design-focused UI'},{type:'vendor_lockin',level:'low',detail:'Open-source'},{type:'compliance',level:'medium',detail:'Self-hosted'}]},
]

const DEMO_NEGOTIATIONS: NegotiationBrief[] = [
  {vendor_name:'Salesforce',renewal_date:'2026-12-31',current_annual_cost:495000,recommended_actions:['Reduce seat count from 250 to 180','Negotiate tier downgrade from Enterprise to Unlimited for 50 users','Request ramp clause restructure — 18-28% savings potential','Time negotiation for late December (Salesforce FY-end Jan 31)'],target_savings:148500,best_negotiation_window:'Nov 15 - Dec 20, 2026',competitive_leverage:['Twenty CRM open-source at $12K/yr vs $495K','Microsoft Dynamics 365 (if already M365 shop)','HubSpot Enterprise at $60K/yr for equivalent seats'],key_clauses_to_negotiate:['Cap annual price escalation at 4% (currently uncapped)','90-day termination for convenience','Seat-count true-down at every anniversary']},
  {vendor_name:'ServiceNow',renewal_date:'2026-08-31',current_annual_cost:450000,recommended_actions:['Present Jira SM benchmark at $180K/yr','Target 25-30% reduction on platform subscription','Negotiate Pro tier instead of Enterprise for non-ITSM modules','Separate AI add-ons from base contract'],target_savings:135000,best_negotiation_window:'Immediate — renewal in <30 days',competitive_leverage:['Jira Service Management at $180K/yr','Freshservice at $95K/yr','BMC Helix at $210K/yr'],key_clauses_to_negotiate:['Remove auto-renewal clause','Hard cap at 5% annual uplift','Module-level termination rights']},
  {vendor_name:'Zoom',renewal_date:'2026-09-01',current_annual_cost:19900,recommended_actions:['Migrate to Microsoft Teams Meetings (already licensed)','Cancel Zoom Business at renewal','Run 30-day parallel usage to verify adoption'],target_savings:19900,best_negotiation_window:'Aug 1-25, 2026',competitive_leverage:['Microsoft Teams Meetings — already paid for in M365','Google Meet — free with Google Workspace'],key_clauses_to_negotiate:['Cancel at renewal — no negotiation needed']},
  {vendor_name:'Adobe CC',renewal_date:'2026-11-30',current_annual_cost:72000,recommended_actions:['Split license: 24 CC Enterprise + 28 Acrobat Pro only','Negotiate team discount for bulk Acrobat licenses','Explore GIMP + Inkscape for basic design needs'],target_savings:25200,best_negotiation_window:'Nov 1-25, 2026',competitive_leverage:['GIMP + Inkscape — free OSS alternatives','Affinity suite at $165 one-time per user','Canva Enterprise at $12K/yr for 80 users'],key_clauses_to_negotiate:['Unbundle stock assets from CC subscription','Flex seat model — pay only for active designers']},
]

export const useLossStore = create<LossStore>((set, get) => ({
  sessionId: null, companyName: '', intakeMode: 'manual', licenses: [], ecosystemFindings: [],
  wasteFindings: [], alternatives: [], negotiationBriefs: [],
  totalSpend: 0, totalSavings: 0, quickWins: 0, strategicSavings: 0,
  messages: [], loading: false, error: null, analysisHistory: [], auth: null,

  setAuth: (data) => set({ auth: data }),
  logout: () => set({ auth: null, companyName: '', licenses: [], ecosystemFindings: [], wasteFindings: [], alternatives: [], negotiationBriefs: [], totalSpend: 0, totalSavings: 0, quickWins: 0, strategicSavings: 0, messages: [], analysisHistory: [], loading: false, error: null }),

  setIntakeMode: (m) => set({ intakeMode: m }),

  submitManualIntake: async (name, licenses) => {
    const s = get();
    if (s.companyName && s.licenses.length > 0) {
      const snap: HistorySnapshot = { companyName: s.companyName, timestamp: new Date().toISOString(), licenses: [...s.licenses], ecosystemFindings: [...s.ecosystemFindings], wasteFindings: [...s.wasteFindings], alternatives: [...s.alternatives], negotiationBriefs: [...s.negotiationBriefs], totalSpend: s.totalSpend, totalSavings: s.totalSavings, quickWins: s.quickWins, strategicSavings: s.strategicSavings, messages: [...s.messages] };
      set({ analysisHistory: [...s.analysisHistory, snap] });
    }
    set({ loading: true, error: null, sessionId: null, companyName: '', licenses: [], ecosystemFindings: [], wasteFindings: [], alternatives: [], negotiationBriefs: [], totalSpend: 0, totalSavings: 0, quickWins: 0, strategicSavings: 0, messages: [] });
    try {
      const res = await api.manualIntake({ company_name: name, licenses });
      set({
        sessionId: res.data.session_id, companyName: name,
        licenses: res.data.licenses,
        ecosystemFindings: res.data.ecosystem_findings,
        wasteFindings: res.data.waste_findings,
        alternatives: res.data.alternatives,
        negotiationBriefs: res.data.negotiation_briefs,
        totalSpend: res.data.total_annual_spend,
        totalSavings: res.data.total_waste,
        quickWins: res.data.quick_wins,
        strategicSavings: res.data.strategic_savings,
        messages: res.data.messages,
        loading: false,
      });
    } catch (e: any) { set({ error: e?.message, loading: false }); }
  },

  submitAIAgentIntake: async (name, industry, empCount) => {
    const s = get();
    if (s.companyName && s.licenses.length > 0) {
      const snap: HistorySnapshot = { companyName: s.companyName, timestamp: new Date().toISOString(), licenses: [...s.licenses], ecosystemFindings: [...s.ecosystemFindings], wasteFindings: [...s.wasteFindings], alternatives: [...s.alternatives], negotiationBriefs: [...s.negotiationBriefs], totalSpend: s.totalSpend, totalSavings: s.totalSavings, quickWins: s.quickWins, strategicSavings: s.strategicSavings, messages: [...s.messages] };
      set({ analysisHistory: [...s.analysisHistory, snap] });
    }
    set({ loading: true, error: null, sessionId: null, companyName: '', licenses: [], ecosystemFindings: [], wasteFindings: [], alternatives: [], negotiationBriefs: [], totalSpend: 0, totalSavings: 0, quickWins: 0, strategicSavings: 0, messages: [] });
    try {
      const res = await api.aiAgentIntake({ company_name: name, industry, employee_count: empCount });
      set({
        sessionId: res.data.session_id, companyName: name,
        licenses: res.data.licenses,
        ecosystemFindings: res.data.ecosystem_findings,
        wasteFindings: res.data.waste_findings,
        alternatives: res.data.alternatives,
        negotiationBriefs: res.data.negotiation_briefs,
        totalSpend: res.data.total_annual_spend,
        totalSavings: res.data.total_waste,
        quickWins: res.data.quick_wins,
        strategicSavings: res.data.strategic_savings,
        messages: res.data.messages,
        loading: false,
      });
    } catch (e: any) { set({ error: e?.message, loading: false }); }
  },

  addLicense: (l) => set((s) => ({ licenses: [...s.licenses, l] })),
  removeLicense: (i) => set((s) => ({ licenses: s.licenses.filter((_, idx) => idx !== i) })),
  reset: () => set({ sessionId: null, companyName: '', licenses: [], ecosystemFindings: [], wasteFindings: [], alternatives: [], negotiationBriefs: [], totalSpend: 0, totalSavings: 0, quickWins: 0, strategicSavings: 0, messages: [], error: null }),
  clearHistory: () => {
    const auth = get().auth;
    if (auth?.role === 'admin' && auth?.company) {
      set(s => ({ analysisHistory: s.analysisHistory.filter(h => h.companyName?.toLowerCase() !== auth.company?.toLowerCase()) }));
    } else {
      set({ analysisHistory: [] });
    }
  },

  restoreAnalysis: (index) => {
    const s = get();
    const history = s.analysisHistory;
    const snap = history[index];
    if (!snap) return;
    // Save current active analysis before switching
    if (s.companyName && s.licenses.length > 0 && s.companyName !== snap.companyName) {
      const currentSnap: HistorySnapshot = {
        companyName: s.companyName, timestamp: new Date().toISOString(),
        licenses: [...s.licenses], ecosystemFindings: [...s.ecosystemFindings],
        wasteFindings: [...s.wasteFindings], alternatives: [...s.alternatives],
        negotiationBriefs: [...s.negotiationBriefs],
        totalSpend: s.totalSpend, totalSavings: s.totalSavings,
        quickWins: s.quickWins, strategicSavings: s.strategicSavings,
        messages: [...s.messages],
      };
      set({ analysisHistory: [...history, currentSnap] });
    }
    set({
      sessionId: null, companyName: snap.companyName,
      licenses: snap.licenses, ecosystemFindings: snap.ecosystemFindings,
      wasteFindings: snap.wasteFindings, alternatives: snap.alternatives,
      negotiationBriefs: snap.negotiationBriefs,
      totalSpend: snap.totalSpend, totalSavings: snap.totalSavings,
      quickWins: snap.quickWins, strategicSavings: snap.strategicSavings,
      messages: snap.messages, loading: false, error: null,
    });
  },

  loadHistory: async () => {
    try {
      const res = await api.listSessions();
      let sessions = res.data;
      // Admin user: only show their company's analyses
      const auth = get().auth;
      if (auth?.role === 'admin' && auth?.company) {
        sessions = sessions.filter((s: any) => s.company_name?.toLowerCase() === auth.company?.toLowerCase());
      }
      set({
        analysisHistory: sessions.map((s: any) => ({
          companyName: s.company_name || '',
          timestamp: s.created_at || new Date().toISOString(),
          licenses: s.licenses || [],
          ecosystemFindings: s.analysis_data?.ecosystem_findings || [],
          wasteFindings: s.analysis_data?.waste_findings || [],
          alternatives: s.analysis_data?.alternatives || [],
          negotiationBriefs: s.analysis_data?.negotiation_briefs || [],
          totalSpend: s.total_annual_spend || 0,
          totalSavings: s.total_identified_savings || 0,
          quickWins: s.total_quick_win_savings || 0,
          strategicSavings: s.total_strategic_savings || 0,
          messages: s.messages || [],
        })),
      });
    } catch {
      // DB might not be available — ignore
    }
  },

  loadDemoData: () => {
    const spend = DEMO_LICENSES.reduce((s,l)=>s+(l.annual_cost||0),0)
    const waste = DEMO_WASTE.reduce((s,w)=>s+(w.annual_waste||0),0)
    const quick = DEMO_WASTE.filter(w=>w.priority==='HIGH').reduce((s,w)=>s+(w.annual_waste||0),0)
    const strategic = waste - quick
    set({
      sessionId: 'demo-session', companyName: 'Acme Corp (Demo)',
      licenses: DEMO_LICENSES,
      ecosystemFindings: DEMO_ECOSYSTEM,
      wasteFindings: DEMO_WASTE,
      alternatives: DEMO_ALTERNATIVES,
      negotiationBriefs: DEMO_NEGOTIATIONS,
      totalSpend: spend,
      totalSavings: waste,
      quickWins: quick,
      strategicSavings: strategic,
      messages: [
        {role:'assistant',agent:'Intake Agent',content:'**Discovered 8 licenses** across enterprise stack. Total annual spend: $'+spend.toLocaleString()+'.'},
        {role:'assistant',agent:'Ecosystem Agent',content:'**4 of 8 tools have M365 equivalents.** Slack → Teams, Zoom → Teams Meetings, Miro → Whiteboard, Tableau → Power BI. Potential savings: $83,500/year.'},
        {role:'assistant',agent:'Analysis Agent',content:'**Detected 6 waste opportunities** totaling $'+waste.toLocaleString()+'/year. Top finding: ServiceNow overpriced 2.3x vs market benchmark.'},
        {role:'assistant',agent:'Alternatives Agent',content:'**Mapped 6 alternatives** including 3 open-source options. Twenty CRM could replace Salesforce saving $1.3M over 3 years.'},
      ],
      loading: false,
      error: null,
    })
  },
}))
