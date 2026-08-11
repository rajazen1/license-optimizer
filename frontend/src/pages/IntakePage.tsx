import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { AppLayout } from '../components/layout'
import { useLossStore } from '../store/lossStore'
import { Upload, Bot, Search, Loader2, Sparkles, Zap, ChevronDown, ChevronUp, Copy, ArrowRight, CheckCircle2, DollarSign, AlertTriangle, GitCompare, CalendarClock, BarChart3 } from 'lucide-react'

const SAMPLES = [
  { label: 'Enterprise SaaS Stack', company: 'Pinnacle Financial Group', desc: 'Salesforce, Slack, Zoom, Tableau — 8 licenses, $1.2M/yr', data: [{vendor_name:'Salesforce',product_tier:'Enterprise',seat_count:250,active_users:180,annual_cost:495000,renewal_date:'2026-12-31'},{vendor_name:'Slack',product_tier:'Pro',seat_count:150,active_users:95,annual_cost:18000,renewal_date:'2026-10-15'},{vendor_name:'Zoom',product_tier:'Business',seat_count:100,active_users:85,annual_cost:19900,renewal_date:'2026-09-01'},{vendor_name:'Tableau',product_tier:'Creator',seat_count:40,active_users:28,annual_cost:33600,renewal_date:'2027-03-15'},{vendor_name:'Adobe CC',product_tier:'Enterprise',seat_count:80,active_users:52,annual_cost:72000,renewal_date:'2026-11-30'},{vendor_name:'GitHub',product_tier:'Enterprise',seat_count:120,active_users:110,annual_cost:46800,renewal_date:'2027-01-20'},{vendor_name:'ServiceNow',product_tier:'Professional',seat_count:90,active_users:72,annual_cost:450000,renewal_date:'2026-08-31'},{vendor_name:'Miro',product_tier:'Business',seat_count:60,active_users:40,annual_cost:12000,renewal_date:'2027-02-01'}] },
  { label: 'Microsoft-heavy Shop', company: 'NorthStar Manufacturing Corp', desc: 'M365, Azure DevOps, Power BI — 6 licenses, $890K/yr', data: [{vendor_name:'Microsoft 365',product_tier:'E5',seat_count:500,active_users:420,annual_cost:342000,renewal_date:'2026-12-31'},{vendor_name:'Azure DevOps',product_tier:'Basic+Test',seat_count:80,active_users:65,annual_cost:43200,renewal_date:'2026-10-01'},{vendor_name:'Power BI',product_tier:'Premium P1',seat_count:60,active_users:48,annual_cost:59940,renewal_date:'2026-11-15'},{vendor_name:'Docusign',product_tier:'Business Pro',seat_count:35,active_users:20,annual_cost:14000,renewal_date:'2027-01-31'},{vendor_name:'Monday.com',product_tier:'Enterprise',seat_count:55,active_users:42,annual_cost:13200,renewal_date:'2026-06-30'},{vendor_name:'Box',product_tier:'Business Plus',seat_count:120,active_users:75,annual_cost:30000,renewal_date:'2026-09-30'}] },
  { label: 'Dev-heavy Startup', company: 'Quantum Labs Inc.', desc: 'Jira, AWS, Datadog, Notion — 7 licenses, $420K/yr', data: [{vendor_name:'Jira',product_tier:'Premium',seat_count:45,active_users:40,annual_cost:72000,renewal_date:'2026-09-30'},{vendor_name:'AWS',product_tier:'Enterprise Support',seat_count:15,active_users:12,annual_cost:180000,renewal_date:'2027-03-01'},{vendor_name:'Datadog',product_tier:'Pro',seat_count:30,active_users:22,annual_cost:54000,renewal_date:'2026-11-30'},{vendor_name:'Notion',product_tier:'Business',seat_count:50,active_users:45,annual_cost:9000,renewal_date:'2027-01-15'},{vendor_name:'Figma',product_tier:'Enterprise',seat_count:25,active_users:20,annual_cost:18000,renewal_date:'2026-08-31'},{vendor_name:'Sentry',product_tier:'Business',seat_count:20,active_users:18,annual_cost:7200,renewal_date:'2026-10-15'},{vendor_name:'Linear',product_tier:'Business',seat_count:35,active_users:30,annual_cost:5600,renewal_date:'2027-02-28'}] },
  { label: 'Healthcare Compliance', company: 'MedCore Health Systems', desc: 'HIPAA/GDPR stack — 6 licenses, $1.5M/yr', data: [{vendor_name:'Veeva',product_tier:'Enterprise',seat_count:200,active_users:160,annual_cost:600000,renewal_date:'2026-12-31'},{vendor_name:'Okta',product_tier:'SSO+MFA',seat_count:400,active_users:350,annual_cost:72000,renewal_date:'2027-01-15'},{vendor_name:'OneTrust',product_tier:'Enterprise',seat_count:25,active_users:20,annual_cost:50000,renewal_date:'2026-10-31'},{vendor_name:'Slack',product_tier:'Enterprise Grid',seat_count:350,active_users:280,annual_cost:52500,renewal_date:'2026-09-15'},{vendor_name:'Zscaler',product_tier:'Business',seat_count:300,active_users:250,annual_cost:120000,renewal_date:'2026-11-30'},{vendor_name:'Coupa',product_tier:'Enterprise',seat_count:80,active_users:55,annual_cost:240000,renewal_date:'2027-03-01'}] },
  { label: 'Small Business Starter', company: 'BrightPath Digital Agency', desc: 'QuickBooks, HubSpot, Asana — 4 licenses, $45K/yr', data: [{vendor_name:'HubSpot',product_tier:'Professional',seat_count:12,active_users:8,annual_cost:9600,renewal_date:'2026-10-01'},{vendor_name:'Asana',product_tier:'Business',seat_count:15,active_users:12,annual_cost:4500,renewal_date:'2026-12-31'},{vendor_name:'Zoom',product_tier:'Pro',seat_count:10,active_users:9,annual_cost:1599,renewal_date:'2026-11-15'},{vendor_name:'Salesforce',product_tier:'Starter',seat_count:8,active_users:5,annual_cost:24000,renewal_date:'2027-01-31'}] },
]

const AGENT_STEPS = [
  { id: 'intake', icon: Upload, label: 'Intake', desc: 'Validating licenses' },
  { id: 'ecosystem', icon: GitCompare, label: 'Ecosystem Fit', desc: 'Checking M365/Google built-ins' },
  { id: 'analysis', icon: AlertTriangle, label: 'Waste Analysis', desc: 'Detecting 5 waste types' },
  { id: 'alternatives', icon: BarChart3, label: 'Alternatives', desc: 'Finding OSS & competitor options' },
  { id: 'negotiation', icon: CalendarClock, label: 'Negotiation', desc: 'Building renewal playbooks' },
]

export default function IntakePage() {
  const { intakeMode, setIntakeMode, submitManualIntake, submitAIAgentIntake, loading, error, licenses, ecosystemFindings, wasteFindings, alternatives, negotiationBriefs, totalSavings, totalSpend } = useLossStore()
  const [companyName, setCompanyName] = useState('')
  const [industry, setIndustry] = useState('Technology')
  const [employeeCount, setEmployeeCount] = useState(500)
  const [rawJson, setRawJson] = useState('')
  const [showSamples, setShowSamples] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [currentAgent, setCurrentAgent] = useState(-1)

  const selectSample = (s: typeof SAMPLES[number]) => {
    setCompanyName(s.company)
    setRawJson(JSON.stringify(s.data, null, 2))
  }

  const handleManual = async () => {
    try { setSubmitted(false); setCurrentAgent(0); await submitManualIntake(companyName || 'My Company', JSON.parse(rawJson)); setSubmitted(true); setCurrentAgent(5) } catch { }
  }

  const handleAIAgent = async () => {
    try { setSubmitted(false); setCurrentAgent(0); await submitAIAgentIntake(companyName, industry, employeeCount); setSubmitted(true); setCurrentAgent(5) } catch { }
  }

  const hasResults = submitted && !loading && licenses.length > 0
  const completedStep = submitted ? 5 : currentAgent

  return (
    <AppLayout title="Intake">
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        {/* Mode selector */}
        <div className="card p-1">
          <div className="grid grid-cols-2 gap-1 p-1 bg-gray-50 rounded-xl">
            {([{mode:'manual',icon:Upload,title:'Mode 1 — Manual',desc:'Paste your license list'},{mode:'ai_agent',icon:Bot,title:'Mode 2 — AI Agent',desc:'Company name only'} as const]).map(({mode,icon:Icon,title,desc})=>(
              <button key={mode} onClick={()=>setIntakeMode(mode)}
                className={`p-4 rounded-xl text-left transition-all ${intakeMode===mode ? 'bg-white card border-gray-200' : 'hover:bg-white/50'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${intakeMode===mode ? 'bg-zen-500 text-white' : 'bg-white text-zen-600'}`}><Icon size={20} /></div>
                  <div><p className={`text-sm font-bold ${intakeMode===mode?'text-gray-900':'text-gray-500'}`}>{title}</p><p className="text-[11px] text-gray-400 mt-0.5">{desc}</p></div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* MANUAL MODE */}
        {intakeMode==='manual'&&(
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-zen-50 flex items-center justify-center"><Upload size={20} className="text-zen-600" /></div>
              <div><h2 className="section-title">Paste License Data</h2><p className="text-[11px] text-gray-500">JSON array of license objects</p></div>
            </div>
            <div className="mb-4">
              <label className="label-sm block mb-1.5">Company Name</label>
              <input className="input" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Acme Corp" />
            </div>
            <textarea className="w-full h-48 p-4 border border-gray-200 rounded-xl text-[13px] font-mono bg-gray-50 focus:bg-white focus:ring-2 focus:ring-zen-500/15 focus:border-zen-400 outline-none transition-all resize-none" placeholder={`[\n  {"vendor_name":"Salesforce","product_tier":"Enterprise","seat_count":250,"active_users":180,"annual_cost":495000,"renewal_date":"2026-12-31"}\n]`} value={rawJson} onChange={e=>setRawJson(e.target.value)} />
            <div className="flex items-center justify-between mt-4">
              <button onClick={() => setShowSamples(!showSamples)} className="flex items-center gap-1.5 text-[11px] font-semibold text-zen-600 hover:text-zen-700 transition-colors">
                {showSamples ? <ChevronUp size={14} /> : <ChevronDown size={14} />}{showSamples ? 'Hide' : 'See'} sample inputs
              </button>
              <button onClick={handleManual} disabled={loading||!rawJson.trim()} className="btn-primary">{loading?<><Loader2 size={16} className="animate-spin"/>Analyzing...</>:<><Zap size={16}/>Run Analysis</>}</button>
            </div>
            {showSamples && (
              <div className="mt-5 pt-5 border-t border-gray-200">
                <p className="label-xs mb-3">Sample Datasets — click to populate</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {SAMPLES.map((s, i) => (
                    <button key={i} onClick={() => selectSample(s)} className="text-left p-4 rounded-xl border border-gray-200 bg-gray-50 hover:border-zen-300 hover:bg-white hover:shadow-card transition-all group">
                      <div className="flex items-center gap-2 mb-1.5"><Copy size={13} className="text-zen-400 opacity-0 group-hover:opacity-100 transition-opacity" /><p className="text-[12px] font-bold text-gray-800">{s.label}</p><span className="text-[9px] text-zen-600 bg-zen-50 px-1.5 py-0.5 rounded-full font-medium">{s.company}</span></div>
                      <p className="text-[10px] text-gray-500 leading-relaxed">{s.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI AGENT MODE */}
        {intakeMode==='ai_agent'&&(
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-zen-50 flex items-center justify-center"><Bot size={20} className="text-zen-600" /></div>
              <div><h2 className="section-title">AI Agent Auto-Discovery</h2><p className="text-[11px] text-gray-500">Give us your company name — we'll discover everything</p></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
              <div><label className="label-sm block mb-1.5">Company Name *</label><input className="input" value={companyName} onChange={e=>setCompanyName(e.target.value)} placeholder="Acme Corp" /></div>
              <div><label className="label-sm block mb-1.5">Industry</label><select className="input" value={industry} onChange={e=>setIndustry(e.target.value)}>{['Technology','Finance','Healthcare','Retail','Manufacturing'].map(i=><option key={i}>{i}</option>)}</select></div>
              <div><label className="label-sm block mb-1.5">Employees</label><input type="number" className="input" min="1" value={employeeCount || ''} onChange={e=>setEmployeeCount(Math.abs(parseInt(e.target.value) || 0))} /></div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[11px] text-gray-400"><Sparkles size={12} className="text-gold-500" /> LLM will auto-discover vendors, estimate costs</div>
              <button onClick={handleAIAgent} disabled={!companyName.trim()||loading} className="btn-gold">{loading?<><Loader2 size={16} className="animate-spin"/>Discovering...</>:<><Search size={16}/>Discover Licenses</>}</button>
            </div>
          </div>
        )}

        {/* VERTICAL PIPELINE — shows during and after analysis */}
        {(loading || hasResults) && (
          <div className="card overflow-hidden animate-slide-up">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="section-title flex items-center gap-2">
                <Sparkles size={14} className="text-zen-500" />
                Analysis Pipeline {loading ? '— Running...' : '— Complete'}
              </h2>
              <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-zen-500 rounded-full transition-all duration-700" style={{width: `${(completedStep/5)*100}%`}} />
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {AGENT_STEPS.map((step, i) => {
                const done = i < completedStep
                const active = i === completedStep && !submitted
                return (
                  <div key={step.id} className={`p-5 transition-colors ${done ? 'bg-white' : active ? 'bg-zen-50/50' : 'bg-gray-50/30'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        done ? 'bg-blue-100 ring-2 ring-blue-200' : active ? 'bg-zen-100 ring-2 ring-zen-200' : 'bg-gray-100'
                      }`}>
                        {done ? <CheckCircle2 size={18} className="text-blue-600" />
                         : active ? <Loader2 size={18} className="text-zen-600 animate-spin" />
                         : <step.icon size={16} className="text-gray-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold ${done ? 'text-zen-700' : active ? 'text-zen-600' : 'text-gray-400'}`}>
                          {step.label}
                        </p>
                        <p className={`text-[11px] ${done ? 'text-blue-600' : active ? 'text-zen-500' : 'text-gray-400'}`}>
                          {done ? 'Complete' : active ? step.desc + '...' : step.desc}
                        </p>
                      </div>
                      {done && (
                        <div className="flex-shrink-0 text-right">
                          {/* Per-step results summary */}
                          {step.id === 'intake' && <p className="text-xs font-bold text-zen-700">{licenses.length} licenses · ${(totalSpend||0).toLocaleString()}</p>}
                          {step.id === 'ecosystem' && <p className="text-xs font-bold text-blue-600">{ecosystemFindings.filter(f=>f.has_built_in_equivalent).length} replaceable</p>}
                          {step.id === 'analysis' && <p className="text-xs font-bold text-rose-600">{wasteFindings.length} issues — ${(totalSavings||0).toLocaleString()}</p>}
                          {step.id === 'alternatives' && <p className="text-xs font-bold text-blue-600">{alternatives.length} alternatives found</p>}
                          {step.id === 'negotiation' && <p className="text-xs font-bold text-amber-600">{negotiationBriefs.length} playbooks ready</p>}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            {hasResults && (
              <div className="px-6 py-4 bg-zen-500-soft border-t border-zen-100 flex items-center justify-between">
                <div className="text-xs text-zen-700">
                  <CheckCircle2 size={12} className="inline mr-1" />
                  All 5 agents completed. {licenses.length} licenses analyzed.
                </div>
                <Link to="/dashboard" className="btn-primary btn-sm">View Dashboard <ArrowRight size={12} /></Link>
              </div>
            )}
          </div>
        )}

        {error&&<div className="bg-rose-50 border border-rose-200 text-rose-600 p-4 rounded-2xl text-sm font-medium">{error}</div>}
      </div>
    </AppLayout>
  )
}
