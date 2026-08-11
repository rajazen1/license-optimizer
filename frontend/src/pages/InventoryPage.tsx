import React from 'react'
import { InfoTooltip } from '../components/ui/InfoTooltip'
import { AppLayout } from '../components/layout'
import { useLossStore } from '../store/lossStore'
import { Building2, Users, DollarSign, TrendingUp, Shield } from 'lucide-react'

export default function InventoryPage() {
  const { licenses, totalSpend, loadDemoData } = useLossStore()
  if (!licenses.length) return <AppLayout title="Inventory"><div className="flex items-center justify-center h-96"><div className="text-center"><div className="w-16 h-16 rounded-2xl bg-zen-50 flex items-center justify-center mx-auto mb-4"><Building2 size={28} className="text-zen-500" /></div><p className="text-gray-600 font-semibold">No licenses in inventory</p><p className="text-[11px] text-gray-400 mt-1 mb-4">Go to Intake or load demo data</p><button onClick={loadDemoData} className="btn-gold btn-sm">Load Demo Data</button></div></div></AppLayout>

  return (
    <AppLayout title="Inventory">
      <div className="space-y-6 animate-fade-in">
        {/* Hero Banner */}
        <div className="relative bg-zen-500 rounded-2xl overflow-hidden shadow-lg p-6 md:p-8">
          <div className="absolute inset-0 opacity-5" style={{backgroundImage:'radial-gradient(circle at 80% 50%, #fff 1px, transparent 1px)', backgroundSize:'20px 20px'}} />
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold text-gold-400/80 uppercase tracking-widest mb-1">License Inventory</p>
              <h1 className="text-xl font-bold text-white">{licenses.length} Licenses · ${(totalSpend||0).toLocaleString()} Annual Spend</h1>
              <p className="text-sm text-white/70 mt-1">{licenses.filter(l=>l.confidence==='HIGH').length} high confidence · {licenses.filter(l=>l.auto_renewal).length} auto-renewal</p>
            </div>
            <div className="flex-shrink-0 grid grid-cols-3 gap-3">
              <MiniStat icon={Building2} value={String(licenses.length)} label="Vendors" color="bg-white/15" />
              <MiniStat icon={Users} value={String(licenses.reduce((s,l)=>s+(l.seat_count||0),0))} label="Seats" color="bg-white/15" />
              <MiniStat icon={DollarSign} value={`$${Math.round(totalSpend/1000)}K`} label="Spend/Yr" color="bg-gold-400/30" />
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {icon:Building2,label:'Total Licenses',value:licenses.length,color:'from-zen-600 to-zen-400'},
            {icon:DollarSign,label:'Annual Spend',value:`$${(totalSpend||0).toLocaleString()}`,color:'from-gold-400 to-gold-600'},
            {icon:TrendingUp,label:'Avg per License',value:`$${licenses.length>0?Math.round(totalSpend/licenses.length).toLocaleString():0}`,color:'from-blue-500 to-blue-300'},
          ].map(({icon:Icon,label,value,color},i)=>(
            <div key={i} className="card p-5 relative overflow-hidden">
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${color}`} />
              <div className="flex items-start justify-between"><div className="min-w-0 flex-1"><p className="label-sm mt-1">{label}</p><p className="text-2xl font-bold text-zen-700 mt-1">{value}</p></div><div className="w-9 h-9 rounded-lg bg-zen-50 flex items-center justify-center text-zen-600 ml-3"><Icon size={18}/></div></div>
            </div>
          ))}
        </div>

        {/* License Table */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="section-title">All Licenses</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50/70">{['Vendor','Product','Seats','Active','Cost/Yr','$/Mo/Seat','Renewal','Confidence'].map(h=><th key={h} className="p-3 text-left label-sm">{h}</th>)}</tr></thead>
              <tbody>{licenses.map((l,i)=><tr key={i} className="border-t border-gray-100 hover:bg-zen-50/30 transition-colors">
                <td className="p-3"><div className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-zen-100 flex items-center justify-center text-[11px] font-bold text-zen-600">{l.vendor_name.charAt(0).toUpperCase()}</div><span className="font-bold text-zen-700">{l.vendor_name}</span></div></td>
                <td className="p-3 text-gray-500 text-xs">{l.product_tier||'—'}</td>
                <td className="p-3 font-semibold text-gray-700">{l.seat_count||0}</td>
                <td className="p-3 text-gray-500">{l.active_users||'—'}<span className="text-[10px] text-gray-400 ml-1">{l.seat_count?Math.round((l.active_users||0)/l.seat_count*100):0}%</span></td>
                <td className="p-3 font-bold text-zen-700">${(l.annual_cost||0).toLocaleString()}</td>
                <td className="p-3 text-gray-500 text-xs">${l.seat_count?Math.round(l.annual_cost/(l.seat_count*12)).toLocaleString():'—'}</td>
                <td className="p-3 text-xs text-gray-500">{l.renewal_date||'—'}</td>
                <td className="p-3"><span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${l.confidence==='HIGH'?'bg-blue-50 text-blue-700 ring-1 ring-blue-200':l.confidence==='MEDIUM'?'bg-blue-50 text-blue-700 ring-1 ring-blue-200':l.confidence==='LOW'?'bg-amber-50 text-amber-700 ring-1 ring-amber-200':'bg-gray-100 text-gray-600'}`}>{l.confidence||'MEDIUM'}</span></td>
              </tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}

function MiniStat({ icon: Icon, label, value, color }: any) {
  return <div className={`${color} rounded-xl p-3 text-center min-w-[90px]`}>
    <Icon size={14} className="text-gold-400/70 mx-auto mb-1" />
    <p className="text-lg font-bold text-white">{value}</p>
    <p className="text-[9px] text-white/50 uppercase tracking-wider">{label}</p>
  </div>
}
