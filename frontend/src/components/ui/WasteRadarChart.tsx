import React, { useState } from 'react'

interface WasteEntry { name: string; value: number; color: string }
interface Props { wasteData: Record<string, WasteEntry[]>; tools: string[] }

const COLORS = ['#e11d48', '#2563eb', '#d97706', '#ea580c', '#7c3aed']

export function WasteRadarChart({ wasteData, tools }: Props) {
  const [selected, setSelected] = useState<string>(tools[0] || '')
  const [hoverVertex, setHoverVertex] = useState<number | null>(null)
  const entries = wasteData[selected] || []
  const n = entries.length
  const SIZE = 400; const CENTER = SIZE / 2; const RADIUS = 140

  if (n < 3) return <p className="text-gray-400 text-sm text-center py-8">Select a tool with 3+ waste types to see the radar chart.</p>

  const angle = (i: number) => (i * 2 * Math.PI) / n - Math.PI / 2
  const point = (i: number, r: number) =>
    `${CENTER + r * Math.cos(angle(i))},${CENTER + r * Math.sin(angle(i))}`

  const rings = [0.25, 0.5, 0.75, 1]
  const maxValue = Math.max(...entries.map(e => e.value), 1)

  return (
    <div className="relative">
      <div className="mb-4">
        <select className="input max-w-xs" value={selected} onChange={e => setSelected(e.target.value)}>
          {tools.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <p className="text-[9px] text-gray-400 mt-1">
          Total waste: <span className="font-bold text-rose-600">${entries.reduce((s, e) => s + e.value, 0).toLocaleString()}</span> across {n} types
        </p>
      </div>

      {/* SVG Pentagon */}
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[340px] h-auto mx-auto">
        <defs>
          <radialGradient id="wasteGrad" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.05" />
          </radialGradient>
        </defs>
        {rings.map(f => (
          <polygon key={f} points={Array.from({length:n},(_,i)=>point(i,RADIUS*f)).join(' ')} fill="none" stroke={f===1?'#e5e7eb':'#f3f4f6'} strokeWidth={f===1?1.5:1} />
        ))}
        {Array.from({length:n}, (_, i) => {
          const [x, y] = point(i, RADIUS).split(',').map(Number)
          return <line key={i} x1={CENTER} y1={CENTER} x2={x} y2={y} stroke="#f1f5f9" strokeWidth="1" />
        })}
        <polygon points={entries.map((e,i)=>point(i,RADIUS*Math.max(0.03,e.value/maxValue))).join(' ')} fill="url(#wasteGrad)" stroke="#6366f1" strokeWidth="2" opacity="0.9" />
        {entries.map((e, i) => {
          const [cx, cy] = point(i, RADIUS * Math.max(0.03, e.value / maxValue)).split(',').map(Number)
          return (
            <g key={i} style={{cursor:'pointer'}} onMouseEnter={() => setHoverVertex(i)} onMouseLeave={() => setHoverVertex(null)}>
              <circle cx={cx} cy={cy} r={hoverVertex===i?8:5} fill={COLORS[i]||'#6366f1'} stroke="white" strokeWidth="2" />
            </g>
          )
        })}
        {entries.map((e, i) => {
          const [lx, ly] = point(i, RADIUS + 36).split(',').map(Number)
          return <text key={i} x={lx} y={ly} textAnchor={Math.abs(lx-CENTER)<4?'middle':lx>CENTER?'start':'end'} dominantBaseline={Math.abs(ly-CENTER)<4?'middle':ly>CENTER?'hanging':'auto'} fontSize="11" fontWeight="700" fill={COLORS[i]||'#6366f1'}>{e.name.length>16?e.name.slice(0,15)+'…':e.name}</text>
        })}
      </svg>

      {/* Tooltip — positioned near top-right of chart */}
      {hoverVertex !== null && entries[hoverVertex] && (
        <div className="absolute z-50 top-2 right-0 w-48 p-2.5 bg-gray-900 text-white text-[10px] rounded-xl shadow-lg animate-slide-up">
          <p className="font-bold mb-1" style={{color: COLORS[hoverVertex]}}>{entries[hoverVertex].name}</p>
          <p className="text-gray-300 leading-relaxed">
            ${entries[hoverVertex].value.toLocaleString()} —{' '}
            {entries[hoverVertex].name === 'Unused Seats' && 'seats assigned but never used. Reclaim at renewal.'}
            {entries[hoverVertex].name === 'Overpriced' && 'paying above market benchmark. Renegotiate at renewal.'}
            {entries[hoverVertex].name === 'Duplicate' && 'multiple tools doing same function. Consolidate.'}
            {entries[hoverVertex].name === 'Tier Mismatch' && 'Enterprise pricing for small team. Downgrade tier.'}
            {entries[hoverVertex].name === 'AI Tax' && 'AI add-ons with low usage. Unbundle, pay per active user.'}
          </p>
        </div>
      )}

      {/* Compact legend below */}
      <div className="flex flex-wrap justify-center gap-3 mt-3">
        {entries.map((e, i) => (
          <div key={i} className="flex items-center gap-1 text-[10px] text-gray-500">
            <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[i]}} />
            <span>${Math.round(e.value/1000)}K</span>
          </div>
        ))}
      </div>
    </div>
  )
}
