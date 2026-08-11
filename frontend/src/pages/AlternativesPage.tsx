import React, { useState, useMemo } from 'react'
import { AppLayout } from '../components/layout'
import { useLossStore } from '../store/lossStore'
import { ArrowRight, TrendingDown, Shield, CheckSquare, Square, Info } from 'lucide-react'
import { InfoTooltip } from '../components/ui/InfoTooltip'

export default function AlternativesPage() {
  const { alternatives, loadDemoData } = useLossStore()
  const [selectedTool, setSelectedTool] = useState<string>('')
  const [checkedAlts, setCheckedAlts] = useState<Set<number>>(new Set())

  const toolNames = useMemo(() => Array.from(new Set(alternatives.map(a => a.tool_name))), [alternatives])
  const toolAlts = useMemo(() => alternatives.filter(a => a.tool_name === selectedTool), [alternatives, selectedTool])

  if (!alternatives.length) return <AppLayout title="Alternatives"><div className="flex items-center justify-center h-96"><div className="text-center"><p className="text-gray-600 font-semibold mb-2">No alternatives data yet</p><p className="text-sm text-gray-400 mb-4">Run analysis first — or load demo data</p><button onClick={loadDemoData} className="btn-gold btn-sm">Load Demo Data</button></div></div></AppLayout>

  const toggleAlt = (idx: number) => {
    const next = new Set(checkedAlts)
    next.has(idx) ? next.delete(idx) : next.add(idx)
    setCheckedAlts(next)
  }
  const toggleAll = () => {
    if (checkedAlts.size === toolAlts.length) setCheckedAlts(new Set())
    else setCheckedAlts(new Set(toolAlts.map((_, i) => i)))
  }
  const selectedAlternatives = toolAlts.filter((_, i) => checkedAlts.has(i))

  return (
    <AppLayout title="Alternatives">
      <div className="space-y-6 animate-fade-in">
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-center gap-3">
          <TrendingDown size={20} className="text-blue-600" />
          <div><p className="text-sm font-bold text-blue-700">{alternatives.length} alternatives across {toolNames.length} tools</p><p className="text-[11px] text-blue-600/80">Select a tool on the left, check alternatives on the right to compare</p></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT: Tool Selector */}
          <div className="space-y-4">
            <div className="card p-5">
              <h2 className="section-title mb-4">Current Tools <InfoTooltip text="Select a tool from your license inventory to see all available alternatives — open-source, competitor, and built-in options with TCO comparison." /></h2>
              <div className="space-y-1 max-h-[500px] overflow-y-auto">
                {toolNames.map(tool => {
                  const alts = alternatives.filter(a => a.tool_name === tool)
                  const best = alts.reduce((best, a) => (a.one_year_savings || 0) > (best?.one_year_savings || 0) ? a : best, alts[0])
                  return (
                    <button
                      key={tool}
                      onClick={() => { setSelectedTool(tool); setCheckedAlts(new Set()) }}
                      className={`w-full text-left p-3 rounded-xl transition-all ${selectedTool === tool ? 'bg-zen-50 border border-zen-200 shadow-sm' : 'hover:bg-gray-50 border border-transparent'}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm font-bold text-zen-700">{tool}</span>
                          <span className="text-[10px] text-gray-400 ml-2">{alts.length} alternatives</span>
                        </div>
                        {best && (best.one_year_savings || 0) > 0 && (
                          <span className="text-xs font-bold text-blue-600">Best: ${(best.one_year_savings||0).toLocaleString()}</span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Alternatives Table */}
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="section-title">Compare Alternatives <InfoTooltip text="Check the alternatives you want to compare. The dynamic table shows TCO, payback, migration cost, and risk assessment for each selected option." /></h2>
              {toolAlts.length > 0 && (
                <button onClick={toggleAll} className="text-[10px] font-bold text-zen-600 hover:underline">
                  {checkedAlts.size === toolAlts.length ? 'Deselect All' : 'Select All'}
                </button>
              )}
            </div>

            {!selectedTool ? (
              <div className="p-8 text-center text-gray-400 text-sm">Select a tool from the left to see alternatives</div>
            ) : toolAlts.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">No alternatives available for {selectedTool}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="bg-gray-50 text-left">
                      <th className="p-2.5 w-10"><input type="checkbox" checked={checkedAlts.size === toolAlts.length && toolAlts.length > 0} onChange={toggleAll} className="rounded" /></th>
                      <th className="p-2.5 label-xs">Alternative</th>
                      <th className="p-2.5 label-xs">Type</th>
                      <th className="p-2.5 label-xs text-right">Annual</th>
                      <th className="p-2.5 label-xs text-right">Yr1 TCO</th>
                      <th className="p-2.5 label-xs text-right">Savings</th>
                      <th className="p-2.5 label-xs text-right">Payback</th>
                      <th className="p-2.5 label-xs">Risk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {toolAlts.map((a, i) => (
                      <tr key={i} className={`border-t border-gray-100 transition-colors ${checkedAlts.has(i) ? 'bg-zen-50/50' : 'hover:bg-gray-50'}`}>
                        <td className="p-2.5">
                          <input type="checkbox" checked={checkedAlts.has(i)} onChange={() => toggleAlt(i)} className="rounded cursor-pointer" />
                        </td>
                        <td className="p-2.5 font-bold text-zen-700">{a.alternative_name}</td>
                        <td className="p-2.5">
                          <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ring-1 ${a.alternative_type==='open_source'?'bg-purple-50 text-purple-600 ring-purple-200':a.alternative_type==='built_in'?'bg-blue-50 text-blue-600 ring-blue-200':'bg-blue-50 text-blue-600 ring-blue-200'}`}>
                            {a.alternative_type}
                          </span>
                        </td>
                        <td className="p-2.5 text-right font-semibold text-gray-700">${(a.alternative_annual_cost||0).toLocaleString()}</td>
                        <td className="p-2.5 text-right text-gray-600">${(a.year1_tco||0).toLocaleString()}</td>
                        <td className={`p-2.5 text-right font-bold ${(a.one_year_savings||0)>0?'text-blue-600':'text-gray-400'}`}>${(a.one_year_savings||0).toLocaleString()}</td>
                        <td className="p-2.5 text-right text-gray-500">{(a.payback_period_months||0)>0?`${a.payback_period_months}mo`:'N/A'}</td>
                        <td className="p-2.5"><span className={`px-1.5 py-0.5 rounded-full text-[8px] font-bold ring-1 ${a.risk_level==='Low'?'bg-blue-50 text-blue-600 ring-blue-200':a.risk_level==='Medium'?'bg-amber-50 text-amber-600 ring-amber-200':'bg-rose-50 text-rose-600 ring-rose-200'}`}>{a.risk_level}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Risk Assessment for selected alternatives */}
        {selectedAlternatives.length > 0 && (
          <div className="card p-6">
            <h2 className="section-title mb-4">Risk Assessment <InfoTooltip text="For each selected alternative, shows the 5-factor risk breakdown: data portability, API integration, user adoption, vendor lock-in, and compliance." /></h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {selectedAlternatives.map((a, i) => (
                <div key={i} className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-zen-700">{a.tool_name} → {a.alternative_name}</span>
                    <span className="text-[10px] font-bold text-blue-600">Save ${(a.one_year_savings||0).toLocaleString()}</span>
                  </div>
                  {(a.risk_factors || []).map((rf: any, j: number) => (
                    <div key={j} className="flex items-start gap-2 text-[10px] mb-1.5">
                      <span className={`mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${rf.level==='low'?'bg-blue-500':rf.level==='medium'?'bg-amber-500':'bg-rose-500'}`} />
                      <div>
                        <span className="font-semibold text-gray-600 capitalize">{rf.type.replace('_',' ')}</span>
                        <span className={`ml-1 px-1 py-0.5 rounded text-[8px] font-bold ${rf.level==='low'?'bg-blue-50 text-blue-600':rf.level==='medium'?'bg-amber-50 text-amber-600':'bg-rose-50 text-rose-600'}`}>{rf.level}</span>
                        <p className="text-gray-500">{rf.detail}</p>
                      </div>
                    </div>
                  ))}
                  <div className="mt-3 pt-2 border-t border-gray-200">
                    <p className="text-[10px] font-bold text-zen-700 mb-1">Recommendation</p>
                    <p className="text-[10px] text-gray-600 leading-relaxed">
                      {(a.one_year_savings || 0) > 5000 && (a.payback_period_months || 0) <= 12
                        ? `Switch to ${a.alternative_name}. Save $${(a.one_year_savings || 0).toLocaleString()} in Year 1. Migration ($${(a.migration_cost || 0).toLocaleString()}) pays back in ${a.payback_period_months} months.`
                        : (a.one_year_savings || 0) > 0
                        ? `Consider ${a.alternative_name} — positive but slow ROI. Re-evaluate at contract renewal.`
                        : `Keep ${a.tool_name} for now. Migration costs exceed Year-1 savings.`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
