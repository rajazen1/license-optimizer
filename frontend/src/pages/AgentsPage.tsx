import React from 'react'
import { InfoTooltip } from '../components/ui/InfoTooltip'
import { AppLayout } from '../components/layout'
import { Play, ArrowRight, Zap, Cpu } from 'lucide-react'

const AGENTS = [
  { icon:'📋', name:'Intake Agent', desc:'Dual-mode ingestion — manually paste licenses or let AI auto-discover your full software stack from company name alone.', step:'Step 1' },
  { icon:'🔍', name:'Ecosystem Agent', desc:'Maps every license against M365 and Google Workspace. Identifies built-in equivalents you already pay for.', step:'Step 2' },
  { icon:'⚠️', name:'Analysis Agent', desc:'Detects 5 waste types with dollar impact and priority: unused seats, duplicates, overpriced, tier mismatch, AI tax.', step:'Step 3' },
  { icon:'🔄', name:'Alternatives Agent', desc:'Finds open-source, competitor, and built-in alternatives with TCO comparison, payback period, and 5-factor risk assessment.', step:'Step 4' },
  { icon:'📝', name:'Negotiation Agent', desc:'Generates vendor-specific renewal playbooks with fiscal calendar alignment, competitive leverage, and clause checklists.', step:'Step 5' },
]

export default function AgentsPage() {
  return (
    <AppLayout title="Agents">
      <div className="max-w-4xl space-y-6 animate-fade-in">
        {/* Hero */}
        <div className="relative bg-zen-500 rounded-2xl overflow-hidden shadow-lg p-6 md:p-8">
          <div className="absolute inset-0 opacity-5" style={{backgroundImage:'radial-gradient(circle at 80% 30%, #fff 1px, transparent 1px)', backgroundSize:'20px 20px'}} />
          <div className="relative">
            <div className="flex items-center gap-2 mb-2"><Cpu size={14} className="text-gold-400/80"/><p className="text-[11px] font-bold text-gold-400/80 uppercase tracking-widest">AI Agent Pipeline</p></div>
            <h1 className="text-xl font-bold text-white">5 Specialized Agents. One Pipeline.</h1>
            <p className="text-sm text-white/70 mt-1">Each agent runs sequentially, enriching shared state. Results flow downstream — ecosystem findings inform alternatives, waste data drives negotiations.</p>
          </div>
        </div>

        {/* Pipeline Flow */}
        <div className="card p-6">
          <h2 className="section-title mb-4 flex items-center gap-2"><Play size={16} className="text-zen-600"/> Execution Flow</h2>
          <div className="flex items-center gap-1.5 overflow-x-auto py-3">
            {['INTAKE','ECOSYSTEM','ANALYSIS','ALTERNATIVES','NEGOTIATION','COMPLETE'].map((s,i)=>(
              <React.Fragment key={s}>
                <span className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shadow-sm ${i===0?'bg-zen-500 text-white':i===5?'bg-blue-600 text-white':'bg-gray-100 text-gray-500'}`}>{s}</span>
                {i<5&&<ArrowRight size={14} className="text-gray-300 flex-shrink-0 mx-0.5"/>}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Agent Cards */}
        <div className="space-y-4">
          {AGENTS.map((a,i)=><div key={a.name} className="card p-5 hover:shadow-card-hover transition-all group">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-zen-50 ring-2 ring-zen-100 flex items-center justify-center text-xl shadow-sm flex-shrink-0">{a.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1"><h3 className="text-sm font-bold text-zen-700">{a.name}</h3><span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full font-medium ring-1 ring-gray-200">{a.step}</span></div>
                <p className="text-[13px] text-gray-500 leading-relaxed">{a.desc}</p>
              </div>
            </div>
          </div>)}
        </div>

        {/* Footer note */}
        <div className="bg-zen-50 border border-zen-200 rounded-2xl p-4 flex items-center gap-3">
          <Zap size={18} className="text-zen-600" />
          <p className="text-xs text-zen-700/80">Each agent enriches the shared analysis state. Pipeline produces a complete optimization report across all 5 dimensions.</p>
        </div>
      </div>
    </AppLayout>
  )
}
