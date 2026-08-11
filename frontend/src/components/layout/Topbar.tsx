import React from 'react'
import { Bell, Settings, Building2 } from 'lucide-react'

export default function Topbar({ title, companyName }: { title: string; companyName?: string }) {
  return (
    <header className="h-[60px] bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <h1 className="text-sm font-semibold text-gray-900">{title}</h1>
        {companyName && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zen-50 border border-zen-100">
            <Building2 size={12} className="text-zen-500" />
            <span className="text-[11px] font-semibold text-zen-600">{companyName}</span>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button className="w-9 h-9 rounded-lg hover:bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors relative">
          <Bell size={17} />
        </button>
        <button className="w-9 h-9 rounded-lg hover:bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors">
          <Settings size={17} />
        </button>
        <div className="w-8 h-8 rounded-xl bg-gradient-zen text-white flex items-center justify-center text-xs font-bold ml-1 shadow-sm">
          {companyName ? companyName.charAt(0).toUpperCase() : 'U'}
        </div>
      </div>
    </header>
  )
}
