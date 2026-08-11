import React from 'react'

export function Spinner({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`animate-spin rounded-full border-2 border-[#035149]/20 border-t-[#035149] ${className}`}
      style={{ width: size, height: size }}
    />
  )
}

export function PageLoader({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-96 gap-4">
      <Spinner size={32} />
      <p className="text-sm text-[#6b7280]">{message}</p>
    </div>
  )
}

export function CardSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${count} gap-4`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white border border-[#035149]/10 rounded-2xl shadow-card p-5 animate-pulse">
          <div className="h-3 bg-[#f3f4f6] rounded w-20 mb-3"></div>
          <div className="h-6 bg-[#f3f4f6] rounded w-32 mb-2"></div>
          <div className="h-3 bg-[#f3f4f6] rounded w-24"></div>
        </div>
      ))}
    </div>
  )
}
