import React from 'react'
import { DollarSign, FileText, Building2, GitCompare, CalendarClock, BarChart3, Bot, ChevronLeft, ChevronRight, Sparkles, Clock, Trash2 } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useLossStore } from '../../store/lossStore'

const NAV_ITEMS = [
  { to: '/dashboard', icon: BarChart3, label: 'Dashboard' },
  { to: '/intake', icon: FileText, label: 'Intake' },
  { to: '/inventory', icon: Building2, label: 'Inventory' },
  { to: '/ecosystem-fit', icon: DollarSign, label: 'Ecosystem Fit' },
  { to: '/alternatives', icon: GitCompare, label: 'Alternatives' },
  { to: '/renewals', icon: CalendarClock, label: 'Renewals' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  { to: '/agents', icon: Bot, label: 'Agents' },
]

export default function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const navigate = useNavigate()
  const analysisHistory = useLossStore(s => s.analysisHistory)
  const auth = useLossStore(s => s.auth)
  const clearHistory = useLossStore(s => s.clearHistory)
  const restoreAnalysis = useLossStore(s => s.restoreAnalysis)

  const filteredHistory = auth?.role === 'demo' ? [] : analysisHistory

  const handleRestore = (companyName: string, timestamp: string) => {
    const idx = analysisHistory.findIndex(h => h.companyName === companyName && h.timestamp === timestamp)
    if (idx !== -1) restoreAnalysis(idx)
    navigate('/dashboard')
  }

  return (
    <aside className={`${collapsed ? 'w-16' : 'w-60'} bg-white border-r border-gray-200 flex flex-col h-screen fixed left-0 top-0 z-30 transition-all duration-300`}>
      {/* Logo */}
      <div className="h-[60px] flex items-center px-5 border-b border-gray-200 flex-shrink-0">
        <div className="w-8 h-8 rounded-xl bg-gradient-zen flex items-center justify-center shadow-glow-zen flex-shrink-0">
          <Sparkles size={15} className="text-white" />
        </div>
        {!collapsed && (
          <div className="ml-3 overflow-hidden">
            <span className="text-sm font-extrabold text-gray-900 tracking-tight">License</span>
            <span className="text-sm font-extrabold text-zen-600">Optimizer</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={17} strokeWidth={1.8} />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}

        {/* Analysis History */}
        {!collapsed && filteredHistory.length > 0 && (
          <div className="mt-4 pt-3 border-t border-gray-200">
            <div className="flex items-center justify-between px-3 mb-2">
              <span className="label-xs">Analysis</span>
              <button onClick={clearHistory} className="text-gray-300 hover:text-gray-500 transition-colors">
                <Trash2 size={11} />
              </button>
            </div>
            <div className="space-y-0.5 max-h-40 overflow-y-auto">
              {filteredHistory.slice(-8).reverse().map((h) => (
                <button
                  key={`${h.companyName}-${h.timestamp}`}
                  onClick={() => handleRestore(h.companyName, h.timestamp)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-zen-50 transition-colors group"
                >
                  <div className="flex items-center gap-1.5">
                    <Clock size={10} className="text-gray-300 group-hover:text-zen-400 flex-shrink-0 transition-colors" />
                    <span className="text-[11px] font-medium text-gray-500 group-hover:text-zen-700 truncate">{h.companyName}</span>
                  </div>
                  <p className="text-[9px] text-gray-400 group-hover:text-gray-600 mt-0.5 pl-4">
                    {h.licenses.length} licenses · ${(h.totalSavings||0).toLocaleString()} saved
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Collapse */}
      <div className="p-3 border-t border-gray-200">
        <button onClick={onToggle} className="w-full flex items-center justify-center gap-2 p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors">
          {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} />{!collapsed && <span className="text-[11px]">Collapse</span>}</>}
        </button>
      </div>
    </aside>
  )
}
