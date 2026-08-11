import React, { useState } from 'react'
import { Info } from 'lucide-react'

export function InfoTooltip({ text }: { text: string }) {
  const [show, setShow] = useState(false)

  return (
    <span
      className="relative inline-flex items-center ml-1"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      <Info size={13} className="text-gray-400 hover:text-zen-500 transition-colors cursor-help" />
      {show && (
        <span className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-gray-900 text-white text-[11px] leading-relaxed rounded-xl shadow-lg pointer-events-none animate-slide-up whitespace-normal break-words block">
          {text}
          <span className="absolute top-full left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-gray-900 rotate-45 -mt-1" />
        </span>
      )}
    </span>
  )
}
