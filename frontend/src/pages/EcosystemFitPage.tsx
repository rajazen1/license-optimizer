import React from 'react'
import { InfoTooltip } from '../components/ui/InfoTooltip'
import { AppLayout } from '../components/layout'
import { useLossStore } from '../store/lossStore'
import { CheckCircle, XCircle, DollarSign, Clock, Sparkles, ArrowRight } from 'lucide-react'

export default function EcosystemFitPage() {
  const { ecosystemFindings, alternatives, loadDemoData } = useLossStore()
  if (!ecosystemFindings.length) return <AppLayout title="Ecosystem Fit"><div className="flex items-center justify-center h-96"><div className="text-center"><p className="text-gray-600 font-semibold mb-2">No ecosystem data yet</p><p className="text-sm text-gray-400 mb-4">Run analysis first — or load demo data</p><button onClick={loadDemoData} className="btn-gold btn-sm">Load Demo Data</button></div></div></AppLayout>

  const builtIn = ecosystemFindings.filter(f=>f.has_built_in_equivalent)
  const totalSavings = builtIn.reduce((s,f)=>s+(f.annual_savings_potential||0),0)
  const notBuiltIn = ecosystemFindings.length - builtIn.length

  return (
    <AppLayout title="Ecosystem Fit">
      <div className="space-y-6 animate-fade-in">
        {/* Hero Banner */}
        <div className="relative bg-zen-500 rounded-2xl overflow-hidden shadow-lg p-6 md:p-8">
          <div className="absolute inset-0 opacity-10" style={{backgroundImage:'radial-gradient(circle at 80% 50%, #fff 1px, transparent 1px)', backgroundSize:'20px 20px'}} />
          <div className="relative">
            <div className="flex items-center gap-2 mb-2"><Sparkles size={14} className="text-gold-400"/><p className="text-[11px] font-bold text-gold-400/90 uppercase tracking-widest">Ecosystem Fit Analysis</p></div>
            <h1 className="text-xl font-bold text-white mb-1">{builtIn.length} of {ecosystemFindings.length} tools have built-in equivalents</h1>
            <p className="text-sm text-gold-400/80">${totalSavings.toLocaleString()}/year in M365 & Google Workspace savings · {notBuiltIn} tools need external alternatives</p>
            <div className="flex gap-3 mt-4">
              <div className="bg-white/15 rounded-xl p-3 min-w-[100px] text-center"><p className="text-2xl font-bold text-gold-400">{builtIn.length}</p><p className="text-[10px] text-gold-400/70 uppercase">Replaceable</p></div>
              <div className="bg-white/15 rounded-xl p-3 min-w-[100px] text-center"><p className="text-2xl font-bold text-gold-400">${Math.round(totalSavings/1000)}K</p><p className="text-[10px] text-gold-400/70 uppercase">Annual Savings</p></div>
              <div className="bg-white/15 rounded-xl p-3 min-w-[100px] text-center"><p className="text-2xl font-bold text-gold-400">{notBuiltIn}</p><p className="text-[10px] text-gold-400/70 uppercase">External Needed</p></div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle size={20} className="text-blue-600" />
          <div><p className="text-sm font-bold text-blue-700">Zero-cost replacements available</p><p className="text-[11px] text-blue-600/80">These M365/Google tools are already in your subscription — switch at no additional license cost</p></div>
        </div>

        {/* Tool List */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="section-title">Tool-by-Tool Analysis</h2>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1 text-blue-600"><CheckCircle size={12}/> {builtIn.length} replaceable</span>
              <span className="flex items-center gap-1 text-gray-400"><XCircle size={12}/> {notBuiltIn} keep</span>
            </div>
          </div>
          <div>
            {ecosystemFindings.map((f,i)=><div key={i} className={`p-5 ${i<ecosystemFindings.length-1?'border-b border-gray-100':''} hover:bg-gray-50/30 transition-colors`}>
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Left: Check + Tool Name */}
                <div className="flex items-center gap-4 min-w-0 flex-shrink-0 lg:w-[320px]">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${f.has_built_in_equivalent?'bg-blue-100 ring-2 ring-blue-200':'bg-gray-100'}`}>
                    {f.has_built_in_equivalent?<CheckCircle size={20} className="text-blue-600"/>:<XCircle size={20} className="text-gray-400"/>}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-zen-700">{f.tool_name}</p>
                    {f.has_built_in_equivalent
                      ? <p className="text-[12px] text-gray-500 mt-0.5 truncate">Replace with <span className="font-semibold text-blue-600">{f.built_in_tool}</span><span className="ml-2 text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-full ring-1 ring-blue-200">{f.built_in_suite}</span></p>
                      : <p className="text-[12px] text-gray-400 mt-0.5">No built-in equivalent</p>}
                  </div>
                </div>

                {/* Middle: Savings if applicable */}
                <div className="flex-shrink-0 lg:w-[140px] text-center lg:text-left">
                  {f.has_built_in_equivalent ? (
                    <div>
                      <div className="flex items-center gap-1 lg:justify-start justify-center"><DollarSign size={14} className="text-blue-600"/><span className="text-lg font-bold text-blue-600">${(f.annual_savings_potential||0).toLocaleString()}</span></div>
                      <div className="flex items-center gap-3 text-[10px] text-gray-400 mt-1 lg:justify-start justify-center">
                        <span className="flex items-center gap-1"><Clock size={10}/>{f.payback_months}mo payback</span>
                        <span className="bg-gray-100 px-1.5 py-0.5 rounded-full">{f.migration_effort}</span>
                      </div>
                    </div>
                  ) : <span className="text-gray-300">—</span>}
                </div>

                {/* Right: Top 3 Alternatives */}
                <div className="flex-1 min-w-0">
                  {(() => {
                    const toolAlts = alternatives.filter(a => a.tool_name?.toLowerCase() === f.tool_name?.toLowerCase()).slice(0, 3)
                    if (toolAlts.length === 0) return <span className="text-[10px] text-gray-300">No alternatives yet</span>
                    return (
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Top Alternatives</p>
                        <div className="flex flex-wrap gap-2">
                          {toolAlts.map((a, j) => (
                            <span key={j} className={`inline-flex items-center gap-1.5 text-[10px] px-2 py-1 rounded-full font-medium ring-1 ${a.alternative_type==='open_source'?'bg-purple-50 text-purple-600 ring-purple-200':a.alternative_type==='built_in'?'bg-blue-50 text-blue-600 ring-blue-200':'bg-blue-50 text-blue-600 ring-blue-200'}`}>
                              {a.alternative_name}
                              <span className={`font-bold ${(a.one_year_savings||0) > 0 ? 'text-blue-600' : 'text-gray-400'}`}>${(a.one_year_savings||0).toLocaleString()}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )
                  })()}
                </div>
              </div>
            </div>)}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
