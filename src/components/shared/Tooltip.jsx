import { useState } from 'react'
import { Info } from 'lucide-react'

export default function Tooltip({ text, children, position = 'top' }) {
  const [show, setShow] = useState(false)

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children ?? <Info size={13} className="text-slate-500 cursor-help" />}
      {show && (
        <span className={`absolute z-50 w-64 bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 shadow-xl pointer-events-none whitespace-normal leading-relaxed
          ${position === 'top' ? 'bottom-full mb-2 left-1/2 -translate-x-1/2' : ''}
          ${position === 'bottom' ? 'top-full mt-2 left-1/2 -translate-x-1/2' : ''}
          ${position === 'left' ? 'right-full mr-2 top-1/2 -translate-y-1/2' : ''}
          ${position === 'right' ? 'left-full ml-2 top-1/2 -translate-y-1/2' : ''}
        `}>
          {text}
        </span>
      )}
    </span>
  )
}

export function InfoTip({ text }) {
  return <Tooltip text={text}><Info size={13} className="text-slate-500 hover:text-slate-400 cursor-help transition-colors" /></Tooltip>
}
