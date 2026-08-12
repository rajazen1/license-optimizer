import React from 'react'
import { AppLayout } from '../components/layout'
import { useLossStore } from '../store/lossStore'
import { AlertTriangle, Target, BarChart3, TrendingDown } from 'lucide-react'
import { InfoTooltip } from '../components/ui/InfoTooltip'
import { WasteRadarChart } from '../components/ui/WasteRadarChart'

export default function ReportsPage() {
  const { totalSpend, totalSavings, quickWins, strategicSavings, wasteFindings, ecosystemFindings, loadDemoData } = useLossStore()
  const ecoSavings = ecosystemFindings.reduce((s,f)=>s+(f.annual_savings_potential||0),0)
  const hasData = wasteFindings.length > 0 || ecosystemFindings.length > 0
  const ecoReplaceable = ecosystemFindings.filter(f=>f.has_built_in_equivalent)

  // Radar chart data — per-tool waste breakdown
  const wasteRadarData: Record<string, Array<{ name: string; value: number }>> = {}
  const radarToolList = Array.from(new Set(wasteFindings.map(w => w.tool_name || 'Unknown')))
  radarToolList.forEach(tool => {
    const unused = wasteFindings.filter(w => w.tool_name === tool && w.waste_type === 'unused_seats').reduce((s, w) => s + (w.annual_waste || 0), 0)
    const overpriced = wasteFindings.filter(w => w.tool_name === tool && w.waste_type === 'overpriced').reduce((s, w) => s + (w.annual_waste || 0), 0)
    const duplicate = wasteFindings.filter(w => w.tool_name === tool && w.waste_type === 'duplicate').reduce((s, w) => s + (w.annual_waste || 0), 0)
    const tier = wasteFindings.filter(w => w.tool_name === tool && w.waste_type === 'tier_mismatch').reduce((s, w) => s + (w.annual_waste || 0), 0)
    const aitax = wasteFindings.filter(w => w.tool_name === tool && w.waste_type === 'ai_tax').reduce((s, w) => s + (w.annual_waste || 0), 0)
    const entries: Array<{ name: string; value: number }> = []
    if (unused > 0) entries.push({ name: 'Unused Seats', value: unused })
    if (overpriced > 0) entries.push({ name: 'Overpriced', value: overpriced })
    if (duplicate > 0) entries.push({ name: 'Duplicate', value: duplicate })
    if (tier > 0) entries.push({ name: 'Tier Mismatch', value: tier })
    if (aitax > 0) entries.push({ name: 'AI Tax', value: aitax })
    if (entries.length >= 3) wasteRadarData[tool] = entries
  })
  const radarTools = Object.keys(wasteRadarData)

  const wasteByTool = new Map<string, { unused: number; overpriced: number; duplicate: number; tier: number; aitax: number }>()
  wasteFindings.forEach(w => {
    const tool = w.tool_name || 'Unknown'
    const entry = wasteByTool.get(tool) || { unused: 0, overpriced: 0, duplicate: 0, tier: 0, aitax: 0 }
    if (w.waste_type === 'unused_seats') entry.unused += w.annual_waste || 0
    else if (w.waste_type === 'overpriced') entry.overpriced += w.annual_waste || 0
    else if (w.waste_type === 'duplicate') entry.duplicate += w.annual_waste || 0
    else if (w.waste_type === 'tier_mismatch') entry.tier += w.annual_waste || 0
    else if (w.waste_type === 'ai_tax') entry.aitax += w.annual_waste || 0
    wasteByTool.set(tool, entry)
  })
  const wasteTools = Array.from(wasteByTool.entries())
  const maxBarW = Math.max(...wasteTools.map(([,v]) => v.unused+v.overpriced+v.duplicate+v.tier+v.aitax), 1)

  return (
    <AppLayout title="Reports">
      <div className="space-y-6 animate-fade-in">
        {!hasData && (
          <div className="text-center py-16"><BarChart3 size={40} className="text-gray-300 mx-auto mb-4"/><p className="text-gray-600 font-semibold mb-2">No report data yet</p><p className="text-sm text-gray-400 mb-4">Run analysis first — or load demo data</p><button onClick={loadDemoData} className="btn-gold btn-sm">Load Demo Data</button></div>
        )}
        {hasData && (<>
        {/* Hero */}
        <div className="relative bg-zen-500 rounded-2xl overflow-hidden shadow-lg p-6 md:p-8">
          <div className="absolute inset-0 opacity-5" style={{backgroundImage:'radial-gradient(circle at 80% 30%, #fff 1px, transparent 1px)', backgroundSize:'20px 20px'}} />
          <div className="relative">
            <p className="text-[11px] font-bold text-gold-400/90 uppercase tracking-widest mb-1">Executive Summary</p>
            <h1 className="text-xl font-bold text-white">${(totalSavings||0).toLocaleString()} in Savings Identified</h1>
            <p className="text-sm text-white/70 mt-1">${(totalSpend||0).toLocaleString()} annual spend · {wasteFindings.length} waste issues · {ecoReplaceable.length} ecosystem replacements</p>
          </div>
        </div>

        {/* Top Insights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card p-5 border-l-4 border-l-rose-500">
            <p className="text-[10px] font-bold text-rose-600 uppercase tracking-wider mb-1">Urgent</p>
            <p className="text-sm font-bold text-zen-700 mb-1">${(quickWins||0).toLocaleString()} in quick wins</p>
            <p className="text-[11px] text-gray-500">Reclaim unused seats & cancel duplicates. No migration required.</p>
          </div>
          <div className="card p-5 border-l-4 border-l-amber-500">
            <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-1">Strategic</p>
            <p className="text-sm font-bold text-zen-700 mb-1">${(strategicSavings||0).toLocaleString()} at renewal</p>
            <p className="text-[11px] text-gray-500">Renegotiate overpriced contracts & tier adjustments at next renewal.</p>
          </div>
          <div className="card p-5 border-l-4 border-l-blue-500">
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-1">Zero-Cost</p>
            <p className="text-sm font-bold text-zen-700 mb-1">${(ecoSavings||0).toLocaleString()} built-in</p>
            <p className="text-[11px] text-gray-500">Replace with M365/Google tools you already own.</p>
          </div>
        </div>

        {/*
        ========================================================
          COMMENTED: Savings Projection Chart (old spend-down)
        ========================================================
        <div className="card p-6">
          <h2 className="section-title mb-2">Savings Projection <InfoTooltip text="..." /></h2>
          <SavingsChart totalSpend={totalSpend} totalSavings={totalSavings} quickWins={quickWins} strategicSavings={strategicSavings} ecoSavings={ecoSavings} />
        </div>
        */}

        {/* Wastage Burn-Up Chart — exponential waste compounding M12→M1 */}
        <div className="card p-6">
          <h2 className="section-title mb-2">Wastage Burn-Up <InfoTooltip text="Burn-up chart shows cumulative wastage compounding exponentially over time. Waste starts small at M12 (audit begins), then compounds as each inefficiency cascades into more waste — from idle seats to overpriced contracts to hidden AI tax. By M1, all waste is fully exposed." /></h2>
          <p className="text-[10px] text-gray-400 mb-4">Cumulative wastage compounding from M12 (audit start) to M1 (fully exposed)</p>
          <WastageBurnUpChart totalWaste={totalSavings} quickWins={quickWins} strategicSavings={strategicSavings} ecoSavings={ecoSavings} />
          <p className="text-[9px] text-gray-400 mt-1">M12 = Audit begins · M9 = First wave uncovered · M6 = Waste compounds · M3 = Near peak · M1 = Total waste exposed</p>
        </div>

        {/* Waste Radar Chart — 5D pentagon */}
        {radarTools.length > 0 && (
          <div className="card p-6">
            <h2 className="section-title mb-4 flex items-center gap-2">
              <TrendingDown size={16} className="text-zen-500" />
              Waste Breakdown Radar <InfoTooltip text="5-axis pentagon chart showing waste distribution per tool. Each axis = one waste type. Select a tool from the dropdown to see its waste profile." />
            </h2>
            <WasteRadarChart wasteData={wasteRadarData} tools={radarTools} />
          </div>
        )}

        {/* NEW: Waste Breakdown per Tool — grouped bar */}
        <div className="card p-6">
          <h2 className="section-title mb-4 flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-500" />
            Waste Breakdown per Tool <InfoTooltip text="For each tool, shows all 5 waste types stacked as bars. Red=unused seats, Blue=overpriced, Orange=duplicate, Yellow=tier mismatch, Purple=AI tax. See exactly which waste type dominates each tool's spend." />
          </h2>
          <WastePerToolChart wasteTools={wasteTools} maxBarW={maxBarW} />
        </div>

        {/*
        ========================================================
          COMMENTED: Old Waste by Type single-bar chart
        ========================================================
        <div className="card p-6">
          <h2 className="section-title mb-4 flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-500" />
            Waste by Type <InfoTooltip text="..." />
          </h2>
          <div className="space-y-2">
            {wasteFindings.map((w,i)=>(...))}
          </div>
        </div>
        */}

        {/* Ecosystem Savings */}
        <div className="card p-6">
          <h2 className="section-title mb-4 flex items-center gap-2">
            <Target size={16} className="text-blue-500" />
            Ecosystem Savings <InfoTooltip text="Tools that can be replaced with M365/Google Workspace equivalents you already pay for. 100% savings on license cost." />
          </h2>
          {ecoReplaceable.length>0 ? <>
            <div className="space-y-2">
              {ecoReplaceable.map((f,i)=>(
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-zen-700 w-24 truncate flex-shrink-0">{f.tool_name}</span>
                  <span className="text-[10px] text-gray-400 w-10 flex-shrink-0">→</span>
                  <span className="text-xs text-blue-600 flex-1 truncate">{f.built_in_tool}</span>
                  <span className="text-xs font-bold text-blue-600 w-24 text-right flex-shrink-0">${(f.annual_savings_potential||0).toLocaleString()}/yr</span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-gray-200 text-[10px] text-gray-400">
              Total ecosystem savings: <strong className="text-blue-600">${ecoSavings.toLocaleString()}/year</strong> from {ecoReplaceable.length} zero-cost replacements
            </div>
          </> : <p className="text-gray-400 text-sm">No built-in equivalents found.</p>}
        </div>
        </>)}
      </div>
    </AppLayout>
  )
}

/* ===============================================
   WASTAGE BURN-UP CHART — Exponential waste compounding M12 → M1
   =============================================== */
function WastageBurnUpChart({ totalWaste, quickWins, strategicSavings, ecoSavings }: { totalWaste: number; quickWins: number; strategicSavings: number; ecoSavings: number }) {
  const [hoverStep, setHoverStep] = React.useState<number | null>(null)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const width = 600; const height = 200; const pad = { top: 25, right: 20, bottom: 30, left: 60 }
  const chartW = width - pad.left - pad.right
  const chartH = height - pad.top - pad.bottom
  const maxY = totalWaste * 1.15

  const toX = (i: number) => pad.left + (i / 4) * chartW
  const toY = (v: number) => pad.top + chartH - (v / maxY) * chartH

  // Exponential curve: waste = totalWaste * (1 - e^(-k*progress))
  // k=2 gives smooth exponential compounding
  const k = 2
  const expStep = (progress: number) => {
    const val = totalWaste * (Math.exp(k * progress) - 1) / (Math.exp(k) - 1)
    return Math.round(val)
  }

  const steps = [
    { month: 12, label: 'M12', waste: 0, desc: 'Audit begins — licenses mapped, baseline spend established. No waste exposed yet.' },
    { month: 9, label: 'M9', waste: expStep(0.25), desc: 'First wave: idle seats and duplicate tools uncovered. ' + Math.round(expStep(0.25)/1000) + 'K in hidden waste found.' },
    { month: 6, label: 'M6', waste: expStep(0.5), desc: 'Waste compounds: overpriced contracts and tier mismatches cascade. Each finding exposes more waste.' },
    { month: 3, label: 'M3', waste: expStep(0.75), desc: 'Near peak: ecosystem overlaps and AI tax uncovered. Waste compounding accelerates as audit deepens.' },
    { month: 1, label: 'M1', waste: Math.round(totalWaste), desc: 'Total waste fully exposed — ' + Math.round(totalWaste/1000) + 'K/year in recurring waste identified across all tools.' },
  ]

  // Generate smooth exponential curve points for the filled area
  const curvePoints: [number, number][] = []
  for (let i = 0; i <= 40; i++) {
    const progress = i / 40
    curvePoints.push([toX(progress * 4), toY(expStep(progress))])
  }
  const areaPath = curvePoints.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x},${y}`).join(' ')
  const linePath = steps.map((s, i) => {
    const cx = toX(i), cy = toY(s.waste)
    return i === 0 ? `M ${cx},${cy}` : `L ${cx},${cy}`
  }).join(' ')

  return (
    <div className="relative" ref={containerRef}>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map(pct => (
          <g key={pct}>
            <line x1={pad.left} y1={toY(maxY * pct)} x2={pad.left + chartW} y2={toY(maxY * pct)} stroke="#f3f4f6" strokeWidth="1" strokeDasharray="4 2" />
            <text x={pad.left - 8} y={toY(maxY * pct) + 4} textAnchor="end" fill="#9ca3af" fontSize="9">${Math.round(maxY * (1-pct) / 1000)}K</text>
          </g>
        ))}
        {/* X-axis labels */}
        {steps.map((s, i) => (
          <text key={i} x={toX(i)} y={height - 10} textAnchor="middle" fill={i === 4 ? '#e11d48' : '#6b7280'} fontSize="9" fontWeight={i === 0 || i === 4 ? 'bold' : 'normal'}>{s.label}</text>
        ))}

        {/* Filled area under exponential curve */}
        <path d={`${areaPath} L ${toX(4)},${toY(0)} L ${toX(0)},${toY(0)} Z`} fill="url(#wasteBurnGrad)" opacity="0.18" />
        <defs>
          <linearGradient id="wasteBurnGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e11d48" /><stop offset="100%" stopColor="#e11d48" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Exponential curve */}
        <path d={areaPath} fill="none" stroke="#e11d48" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {/* Step markers */}
        {steps.map((s, i) => (
          <g key={i} className="cursor-pointer" onMouseEnter={() => setHoverStep(i)} onMouseLeave={() => setHoverStep(null)}>
            <circle cx={toX(i)} cy={toY(s.waste)} r={i === 4 ? 8 : 6} fill={i === 0 ? '#6b7280' : '#e11d48'} stroke="white" strokeWidth="2" />
            <circle cx={toX(i)} cy={toY(s.waste)} r={14} fill="transparent" />
            {hoverStep === i && (
              <line x1={toX(i)} y1={toY(s.waste)} x2={toX(i)} y2={pad.top} stroke="#e11d48" strokeWidth="1" strokeDasharray="3 2" opacity="0.25" />
            )}
          </g>
        ))}

        {/* Target line */}
        <line x1={toX(0)} y1={toY(totalWaste)} x2={toX(4)} y2={toY(totalWaste)} stroke="#e11d48" strokeWidth="1.5" strokeDasharray="5 3" opacity="0.4" />
        <text x={toX(2)} y={toY(totalWaste) - 6} textAnchor="middle" fill="#e11d48" fontSize="8" fontWeight="bold">Total Waste ${Math.round(totalWaste/1000)}K</text>
      </svg>

      {/* Legend */}
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-4 text-[10px] text-gray-400">
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-rose-600 inline-block rounded" /> Waste Compounding</span>
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 inline-block rounded" style={{borderTop:'1.5px dashed #e11d48'}} /> Total Waste Exposed</span>
        </div>
        <div className="flex gap-4 text-[9px] text-gray-400">
          <span>Audit</span><span>Uncover</span><span>Compound</span>
        </div>
      </div>

      {/* Tooltip */}
      {hoverStep !== null && (
        <div
          className="absolute z-50 w-52 p-2.5 bg-gray-900 text-white rounded-xl shadow-lg animate-slide-up"
          style={{ left: `${Math.max(10, Math.min(90, (hoverStep / 4) * 100))}%`, top: '8%', transform: 'translateX(-50%)' }}
        >
          <p className="text-[11px] font-bold text-rose-400">{steps[hoverStep].label}: ${steps[hoverStep].waste.toLocaleString()} wasted</p>
          <p className="text-[9px] text-gray-300 leading-relaxed mt-0.5">{steps[hoverStep].desc}</p>
        </div>
      )}
    </div>
  )
}

/* ===============================================
   WASTE PER TOOL — grouped bar chart
   =============================================== */
function WastePerToolChart({ wasteTools, maxBarW }: { wasteTools: Array<[string, { unused: number; overpriced: number; duplicate: number; tier: number; aitax: number }]>; maxBarW: number }) {
  const colors = { unused: 'bg-rose-400', overpriced: 'bg-blue-400', duplicate: 'bg-amber-400', tier: 'bg-orange-400', aitax: 'bg-purple-400' }
  const labels = { unused: 'Unused Seats', overpriced: 'Overpriced', duplicate: 'Duplicate', tier: 'Tier Mismatch', aitax: 'AI Tax' }

  return (
    <div>
      <div className="space-y-3">
        {wasteTools.map(([tool, vals]) => (
          <div key={tool}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-zen-700">{tool}</span>
              <span className="text-[10px] text-gray-400">${(vals.unused+vals.overpriced+vals.duplicate+vals.tier+vals.aitax).toLocaleString()}</span>
            </div>
            <div className="flex h-5 bg-gray-100 rounded-full overflow-hidden">
              {vals.unused > 0 && <div className={`${colors.unused}`} style={{width: `${(vals.unused/maxBarW)*100}%`}} title={`Unused: $${vals.unused.toLocaleString()}`} />}
              {vals.overpriced > 0 && <div className={`${colors.overpriced}`} style={{width: `${(vals.overpriced/maxBarW)*100}%`}} title={`Overpriced: $${vals.overpriced.toLocaleString()}`} />}
              {vals.duplicate > 0 && <div className={`${colors.duplicate}`} style={{width: `${(vals.duplicate/maxBarW)*100}%`}} title={`Duplicate: $${vals.duplicate.toLocaleString()}`} />}
              {vals.tier > 0 && <div className={`${colors.tier}`} style={{width: `${(vals.tier/maxBarW)*100}%`}} title={`Tier: $${vals.tier.toLocaleString()}`} />}
              {vals.aitax > 0 && <div className={`${colors.aitax}`} style={{width: `${(vals.aitax/maxBarW)*100}%`}} title={`AI Tax: $${vals.aitax.toLocaleString()}`} />}
            </div>
          </div>
        ))}
      </div>
      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-gray-200">
        {Object.entries(labels).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1 text-[10px] text-gray-500"><div className={`w-2.5 h-2.5 rounded ${colors[key as keyof typeof colors]}`} />{label}</div>
        ))}
      </div>
    </div>
  )
}
