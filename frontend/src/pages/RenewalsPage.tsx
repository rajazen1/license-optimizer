import React from 'react'
import { AppLayout } from '../components/layout'
import { useLossStore } from '../store/lossStore'
import { CalendarClock, Target, Clock, AlertTriangle, FileText, Zap, Circle } from 'lucide-react'
import { InfoTooltip } from '../components/ui/InfoTooltip'

function daysUntil(dateStr: string): number {
  try { return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000) } catch { return 999 }
}

function urgencyColor(days: number): string {
  if (days <= 30) return 'bg-rose-100 text-rose-700 ring-rose-200'
  if (days <= 60) return 'bg-amber-100 text-amber-700 ring-amber-200'
  if (days <= 120) return 'bg-blue-100 text-blue-700 ring-blue-200'
  return 'bg-gray-100 text-gray-600 ring-gray-200'
}

function urgencyLabel(days: number): string {
  if (days <= 0) return 'Overdue'
  if (days <= 30) return `⚠ ${days} days — act now`
  if (days <= 60) return `${days} days — prepare`
  if (days <= 120) return `${days} days — plan`
  return `${days} days`
}

export default function RenewalsPage() {
  const { negotiationBriefs, loadDemoData } = useLossStore()
  if (!negotiationBriefs.length) return <AppLayout title="Renewals"><div className="flex items-center justify-center h-96"><div className="text-center"><p className="text-gray-600 font-semibold mb-2">No renewal data yet</p><p className="text-sm text-gray-400 mb-4">Run analysis first — or load demo data</p><button onClick={loadDemoData} className="btn-gold btn-sm">Load Demo Data</button></div></div></AppLayout>

  const totalTarget = negotiationBriefs.reduce((s,b)=>s+(b.target_savings||0),0)
  const urgent = negotiationBriefs.filter(b=>daysUntil(b.renewal_date) <= 60).length

  return (
    <AppLayout title="Renewals">
      <div className="space-y-6 animate-fade-in">
        {/* Hero */}
        <div className="relative bg-zen-500 rounded-2xl overflow-hidden shadow-lg p-6 md:p-8">
          <div className="absolute inset-0 opacity-10" style={{backgroundImage:'radial-gradient(circle at 20% 50%, #fff 1px, transparent 1px)', backgroundSize:'20px 20px'}} />
          <div className="relative">
            <div className="flex items-center gap-2 mb-2"><AlertTriangle size={14} className="text-gold-400"/><p className="text-[11px] font-bold text-gold-400/90 uppercase tracking-widest">Negotiation Playbooks</p></div>
            <h1 className="text-xl font-bold text-white">{negotiationBriefs.length} renewals · ${totalTarget.toLocaleString()} target savings</h1>
            <p className="text-sm text-white/70 mt-1">{urgent} urgent (≤60 days) — act now for up to 39% in savings</p>
          </div>
        </div>

        {/* Renewal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {negotiationBriefs.map((b,i)=>{
            const days = daysUntil(b.renewal_date)
            return (
            <div key={i} className="card p-5 hover:shadow-card-hover transition-all">
              {/* Header — Vendor + Date + Urgency */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ring-2 ${urgencyColor(days)}`}>
                    <CalendarClock size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-zen-700 capitalize">{b.vendor_name}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ring-1 ${urgencyColor(days)}`}>
                        <Circle size={5} className="animate-pulse-dot fill-current" />
                        {urgencyLabel(days)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-zen-700">${(b.current_annual_cost||0).toLocaleString()}</span>
                  <p className="text-[9px] text-gray-400">renews {b.renewal_date}</p>
                </div>
              </div>

              {/* Actions + Leverage */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                  <p className="text-[10px] font-bold text-zen-600 uppercase tracking-wider mb-2 flex items-center gap-1"><FileText size={11}/> Actions <InfoTooltip text="Recommended actions to take before the renewal date to maximize negotiation leverage." /></p>
                  {b.recommended_actions?.slice(0,3).map((a,j)=><p key={j} className="text-[11px] text-gray-600 mb-1 leading-relaxed">• {a}</p>)}
                </div>
                <div className="bg-blue-50 rounded-xl p-3 border border-blue-200">
                  <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-2 flex items-center gap-1"><Zap size={11}/> Leverage <InfoTooltip text="Specific competitive advantages you can use in negotiation. Real alternatives, not bluffs." /></p>
                  {b.competitive_leverage?.slice(0,3).map((l,j)=><p key={j} className="text-[11px] text-gray-600 mb-1 leading-relaxed">• {l}</p>)}
                </div>
              </div>

              {/* Target + Window */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <div className="flex items-center gap-2"><Target size={14} className="text-blue-600" /><span className="text-xs font-bold text-blue-600">Target: ${(b.target_savings||0).toLocaleString()} <InfoTooltip text="Target savings = the dollar amount you can realistically negotiate off this contract. Based on days-until-renewal savings rate (up to 39% with 6+ months lead time)." /></span></div>
                <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-1 rounded-full">{b.best_negotiation_window}</span>
              </div>
            </div>
          )})}
        </div>
      </div>
    </AppLayout>
  )
}
