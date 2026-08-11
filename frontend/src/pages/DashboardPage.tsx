import React from 'react'
import { Link } from 'react-router-dom'
import { AppLayout } from '../components/layout'
import { useLossStore } from '../store/lossStore'
import { DollarSign, TrendingDown, Zap, Calendar, AlertTriangle, Building2, ArrowRight, Sparkles, ShieldCheck, GitCompare, Search, BarChart3, BrainCircuit, Workflow } from 'lucide-react'
import { InfoTooltip } from '../components/ui/InfoTooltip'

export default function DashboardPage() {
  const { totalSpend, totalSavings, quickWins, strategicSavings, licenses, wasteFindings, messages, loadDemoData } = useLossStore()
  const savingsPct = totalSpend > 0 ? Math.round((totalSavings / totalSpend) * 100) : 0
  const hasData = licenses.length > 0

  return (
    <AppLayout title="Dashboard">
      <div className="space-y-6 animate-fade-in">
        {/* Hero Banner — always visible */}
        <div className="relative bg-zen-500 rounded-2xl overflow-hidden shadow-lg">
          <div className="absolute inset-0 opacity-5" style={{backgroundImage:'radial-gradient(circle at 20% 50%, #fff 1px, transparent 1px)', backgroundSize:'24px 24px'}} />
          <div className="relative p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={14} className="text-gold-400" />
                <p className="text-[11px] font-bold text-gold-400/90 uppercase tracking-widest">
                  {hasData ? 'Analysis Complete' : 'AI-Powered License Optimization'}
                </p>
              </div>
              {hasData ? (
                <>
                  <h1 className="text-xl md:text-2xl font-bold text-white mb-2 leading-tight">
                    <span className="text-gold-400">${(totalSavings||0).toLocaleString()}</span> in savings identified
                  </h1>
                  <p className="text-sm text-white/70 max-w-2xl">
                    {licenses.length} licenses · {wasteFindings.length} waste issues · {savingsPct}% of ${(totalSpend||0).toLocaleString()} spend
                  </p>
                  <div className="flex flex-wrap gap-3 mt-4">
                    <Link to="/intake" className="px-4 py-2 bg-gold-400 text-gray-900 rounded-xl font-bold text-sm shadow-md hover:bg-gold-300 hover:-translate-y-px transition-all flex items-center gap-2">
                      <Search size={14} /> Run New Analysis
                    </Link>
                    <Link to="/alternatives" className="px-4 py-2 bg-white/10 text-white rounded-xl font-medium text-sm hover:bg-white/15 transition-all flex items-center gap-2 border border-white/10">
                      <GitCompare size={14} /> View Alternatives
                    </Link>
                    <Link to="/renewals" className="px-4 py-2 bg-white/10 text-white rounded-xl font-medium text-sm hover:bg-white/15 transition-all flex items-center gap-2 border border-white/10">
                      <Calendar size={14} /> View Renewals
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <h1 className="text-xl md:text-2xl font-bold text-white mb-2 leading-tight">
                    Your License Budget Has <span className="text-gold-400">30% Waste</span>. We Find It.
                  </h1>
                  <p className="text-sm text-white/70 max-w-2xl">
                    Average enterprise wastes <strong className="text-white">$19.8M/year</strong> on unused licenses.
                    65% of SaaS seats are underutilized. Identify the waste, negotiate savings, and prevent it from returning.
                  </p>
                  <div className="flex flex-wrap gap-3 mt-4">
                    <Link to="/intake" className="px-4 py-2 bg-gold-400 text-gray-900 rounded-xl font-bold text-sm shadow-md hover:bg-gold-300 hover:-translate-y-px transition-all flex items-center gap-2">
                      <Search size={14} /> Start Analysis
                    </Link>
                    <button onClick={loadDemoData} className="px-4 py-2 bg-white/10 text-white rounded-xl font-medium text-sm hover:bg-white/15 transition-all flex items-center gap-2 border border-white/10">
                      <Zap size={14} /> Load Demo Data
                    </button>
                    <Link to="/agents" className="px-4 py-2 bg-white/10 text-white rounded-xl font-medium text-sm hover:bg-white/15 transition-all flex items-center gap-2 border border-white/10">
                      <Workflow size={14} /> How It Works
                    </Link>
                  </div>
                </>
              )}
            </div>
            <div className="flex-shrink-0 grid grid-cols-2 gap-3 w-full md:w-auto">
              {hasData ? (
                <>
                  <MiniHeroStat value={`${savingsPct}%`} label="Savings Rate" />
                  <MiniHeroStat value={`$${(totalSavings||0).toLocaleString()}`} label="Total Savings" />
                  <MiniHeroStat value={String(licenses.length)} label="Licenses" />
                  <MiniHeroStat value={String(wasteFindings.length)} label="Waste Issues" />
                </>
              ) : (
                <>
                  <MiniHeroStat value="36%" label="Unused Licenses" />
                  <MiniHeroStat value="$19.8M" label="Avg Enterprise Waste" />
                  <MiniHeroStat value="65%" label="Underutilized" />
                  <MiniHeroStat value="20–35%" label="Avg Savings" />
                </>
              )}
            </div>
          </div>
        </div>

        {hasData && (<>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={Building2} label="Annual Spend" value={`$${(totalSpend||0).toLocaleString()}`} sub={`${licenses.length} licenses`} tone="default" />
              <StatCard icon={TrendingDown} label="Savings Found" value={`$${(totalSavings||0).toLocaleString()}`} sub={`${savingsPct}% of spend`} tone="gold" />
              <StatCard icon={Zap} label="Quick Wins" value={`$${(quickWins||0).toLocaleString()}`} sub="<30 days" tone="healthy" />
              <StatCard icon={Calendar} label="Strategic" value={`$${(strategicSavings||0).toLocaleString()}`} sub="at renewal" tone="info" />
            </div>

            {/* Top 2 Pitch Recommendations */}
            {wasteFindings.length > 0 && (
              <div className="bg-zen-500 rounded-2xl p-5 text-white">
                <h2 className="text-sm font-bold text-gold-400 mb-3 flex items-center gap-2">
                  <Zap size={14} /> Top Recommendations
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {wasteFindings.slice(0,2).map((w, i) => (
                    <div key={i} className="bg-white/10 rounded-xl p-3">
                      <p className="text-[11px] font-bold text-gold-300 mb-1">#{i+1} {w.tool_name} — {w.waste_type.replace('_',' ')}</p>
                      <p className="text-xs text-gold-400/80 leading-relaxed">{w.recommended_action}</p>
                      <p className="text-xs font-bold text-white mt-2">Save ${(w.annual_waste||0).toLocaleString()}/year</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* License Portfolio + Savings */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="section-title">License Portfolio <InfoTooltip text="All discovered licenses with per-seat/month cost breakdown. Click any vendor name to see full analysis." /></h2>
                  <Link to="/inventory" className="text-xs text-zen-600 font-semibold hover:underline flex items-center gap-1">View All <ArrowRight size={12} /></Link>
                </div>
                <div className="space-y-1">
                  {licenses.slice(0,8).map((l,i)=><div key={i} className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-zen-50 transition-colors">
                    <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-zen-100 flex items-center justify-center text-xs font-bold text-zen-600">{l.vendor_name.charAt(0).toUpperCase()}</div><div><p className="text-sm font-semibold text-zen-700">{l.vendor_name}</p><p className="text-[10px] text-gray-400">{l.seat_count||0} seats · ${l.seat_count ? Math.round(l.annual_cost/(l.seat_count*12)).toLocaleString() : '—'}/mo/seat</p></div></div>
                    <span className="text-sm font-bold text-gray-700">${(l.annual_cost||0).toLocaleString()}</span></div>)}
                  {licenses.length>8&&<p className="text-center text-[11px] text-gray-400 pt-2">+{licenses.length-8} more</p>}
                </div>
              </div>
              <div className="card p-6">
                <h2 className="section-title mb-5">Savings Summary</h2>
                <div className="space-y-4">
                  <ProgressBar label="Savings Rate" value={Math.min(savingsPct,100)} color="bg-zen-600" />
                  <ProgressBar label="Quick Wins" value={totalSpend>0?Math.min(Math.round((quickWins/(totalSpend||1))*100),100):0} color="bg-blue-500" />
                  <div className="pt-3 border-t border-gray-200 space-y-3">
                    <InsightRow label="Total Identified" value={`$${(totalSavings||0).toLocaleString()}`} insight={`${savingsPct}% of total ${totalSpend>0?'$'+Math.round(totalSpend/1000)+'K':''} spend`} color="text-zen-700" />
                    <InsightRow label="Quick Wins (<30d)" value={`$${(quickWins||0).toLocaleString()}`} insight="Reclaim unused seats now. No contract or migration needed." color="text-blue-600" />
                    <InsightRow label="Strategic (at renewal)" value={`$${(strategicSavings||0).toLocaleString()}`} insight="Renegotiate contracts. Best window: vendor FY-end quarter." color="text-amber-600" />
                  </div>
                </div>
                </div>
            </div>

            {/* Waste Opportunities */}
            {wasteFindings.length>0&&<div className="card p-6">
              <h2 className="section-title mb-4 flex items-center gap-2"><AlertTriangle size={18} className="text-status-warning"/> Top Waste Opportunities</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {wasteFindings.slice(0,6).map((w,i)=><div key={i} className="p-4 rounded-xl bg-zen-50">
                  <div className="flex items-center justify-between mb-2"><span className="text-sm font-bold text-zen-700">{w.tool_name}</span><span className={BadgeColor(w.waste_type)}>{w.waste_type.replace('_',' ')}</span></div>
                  <p className="text-[11px] text-gray-500 mb-2">{w.detail}</p>
                  <div className="flex items-center justify-between mb-2"><span className="text-lg font-bold text-rose-600">${(w.annual_waste||0).toLocaleString()}</span><span className="text-[10px] text-gray-400 uppercase font-semibold">{w.priority}</span></div>
                  {w.recommended_action && (
                    <div className="p-2.5 rounded-lg bg-white/60 border border-gray-200">
                      <p className="text-[10px] font-bold text-zen-700 mb-0.5">Action:</p>
                      <p className="text-[10px] text-gray-600 leading-relaxed">{w.recommended_action}</p>
                    </div>
                  )}
                </div>)}
              </div>
            </div>}

            {/* Agent Output */}
            {messages.length>0&&<div className="card p-6">
              <h2 className="section-title mb-4">Agent Output</h2>
              <div className="space-y-3 max-h-64 overflow-y-auto">{messages.slice(-4).map((m,i)=><div key={i} className={`p-4 rounded-xl ${m.role==='assistant'?'bg-zen-50 border border-zen-100':'bg-gray-50'}`}>{m.agent&&<span className="text-[10px] font-bold uppercase tracking-wider text-zen-600 mb-1.5 block">{m.agent}</span>}<div className="text-sm text-gray-600 leading-relaxed" dangerouslySetInnerHTML={{__html:m.content.replace(/\*\*(.*?)\*\*/g,'<strong class="text-gray-900">$1</strong>').replace(/\n/g,'<br/>')}}/></div>)}</div>
            </div>}
          </>
        )}

        {/* How It Works (always visible) */}
        <div className="card p-6">
          <h2 className="section-title mb-5 flex items-center gap-2"><Workflow size={18} className="text-zen-600" /> How License Optimizer Works</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { icon: Search, label: 'Intake', desc: 'Paste list or company name' },
              { icon: GitCompare, label: 'Ecosystem', desc: 'Find built-in equivalents' },
              { icon: AlertTriangle, label: 'Analysis', desc: 'Detect 5 waste types' },
              { icon: BarChart3, label: 'Alternatives', desc: 'OSS + competitor TCO' },
              { icon: ShieldCheck, label: 'Negotiation', desc: 'Playbooks + timing' },
              { icon: BrainCircuit, label: 'Monitor', desc: 'Ongoing alerts & QBR' },
            ].map(({ icon: Icon, label, desc }, i) => (
              <div key={label} className="text-center p-3 rounded-xl bg-zen-50 hover:bg-zen-100 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-zen-100 flex items-center justify-center mx-auto mb-2">
                  <Icon size={18} className="text-zen-600" />
                </div>
                <p className="text-[11px] font-bold text-zen-700">{i+1}. {label}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Why License Optimizer */}
        <div className="card p-6">
          <h2 className="section-title mb-2">Why License Optimizer?</h2>
          <p className="text-xs text-gray-500 mb-5">5 things existing tools don't do — that we do by default.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: Search, title:'OSS Recommendation Engine', desc:'Other tools identify waste but never suggest specific open-source replacements with TCO comparison.' },
              { icon: GitCompare, title:'Built-in Suite Mapping', desc:'No tool systematically maps "you already pay for this in M365." We check every license against features you already own.' },
              { icon: BrainCircuit, title:'Full SAM + Replacement Intelligence', desc:'We combine discovery, usage analysis, AND alternative recommendations in one pipeline.' },
              { icon: ShieldCheck, title:'Negotiation Playbook Automation', desc:'We generate vendor-specific playbooks with calendar alignment, clause checklists, and target savings.' },
              { icon: BarChart3, title:'AI-Bundling Audit', desc:'We audit AI feature usage, flag unbundling opportunities, and track shadow AI spend.' },
            ].map(({icon:Icon, title, desc})=>(
              <div key={title} className="p-5 rounded-xl bg-gray-50/60 border border-gray-200 hover:border-zen-200 hover:shadow-card transition-all">
                <div className="w-9 h-9 rounded-lg bg-zen-100 flex items-center justify-center mb-3"><Icon size={18} className="text-zen-600"/></div>
                <h3 className="text-sm font-bold text-zen-700 mb-1.5">{title}</h3>
                <p className="text-[11px] text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}

function MiniHeroStat({ value, label }: { value: string; label: string }) {
  return <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10 min-w-[110px]">
    <p className="text-lg font-bold text-white">{value}</p>
    <p className="text-[9px] text-gold-400/70 uppercase tracking-wider">{label}</p>
  </div>
}

function StatCard({ icon: Icon, label, value, sub, tone = 'default' }: any) {
  const tones: any = { default:'from-zen-600 to-zen-400', gold:'from-gold-400 to-gold-600', healthy:'from-status-healthy to-emerald-400', info:'from-status-info to-blue-400', warning:'from-status-warning to-amber-400', critical:'from-rose-600 to-rose-400' }
  return <div className="card p-5 relative overflow-hidden">
    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${tones[tone]||tones.default}`} />
    <div className="flex items-start justify-between"><div className="min-w-0 flex-1"><div className="label-sm mt-1">{label}</div><div className="text-2xl font-bold text-zen-700 mt-1">{value}</div>{sub&&<div className="text-xs text-gray-500 mt-1">{sub}</div>}</div><div className="w-9 h-9 rounded-lg bg-zen-50 flex items-center justify-center text-zen-600 ml-3 flex-shrink-0"><Icon size={18}/></div></div>
  </div>
}

function ProgressBar({ label, value, color }: { label: string; value: number; color: string }) {
  return <div><div className="flex justify-between items-center mb-1.5"><span className="label-sm">{label}</span><span className="text-xs font-bold text-zen-700">{value}%</span></div><div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className={`h-full ${color} rounded-full transition-all duration-1000`} style={{width:`${value}%`}}/></div></div>
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between"><span className="text-gray-500">{label}</span><span className="font-bold text-zen-700">{value}</span></div>
}

function InsightRow({ label, value, insight, color }: { label: string; value: string; insight: string; color: string }) {
  return <div><div className="flex justify-between items-baseline"><span className="text-xs text-gray-500">{label}</span><span className={`text-sm font-bold ${color}`}>{value}</span></div><p className="text-[10px] text-gray-400 mt-0.5">{insight}</p></div>
}

function BadgeColor(type: string) {
  const map: any = { unused_seats:'bg-rose-100 text-rose-600 border border-rose-200', duplicate:'bg-amber-100 text-amber-600 border border-amber-200', overpriced:'bg-blue-100 text-blue-600 border border-blue-200', tier_mismatch:'bg-amber-100 text-amber-700 border border-amber-200', ai_tax:'bg-purple-50 text-purple-600 border border-purple-200' }
  return `inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${map[type]||'bg-gray-100 text-gray-600 border border-gray-200'}`
}
