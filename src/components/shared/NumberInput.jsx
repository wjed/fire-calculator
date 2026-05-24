import { useState, useEffect, useRef } from 'react'
import { HelpCircle, Check } from 'lucide-react'

function parseCurrency(str) {
  if (typeof str === 'number') return str
  return parseFloat(String(str).replace(/[$,\s%]/g, '')) || 0
}

function formatDisplay(value, type) {
  if (value === '' || value === null || value === undefined) return ''
  const num = typeof value === 'number' ? value : parseCurrency(value)
  if (isNaN(num)) return ''
  if (type === 'currency') {
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(num)
  }
  if (type === 'percent') return String((num * 100).toFixed(1))
  return String(num)
}

export default function NumberInput({
  label,
  value,
  onChange,
  type = 'currency',      // 'currency' | 'percent' | 'number' | 'age'
  min,
  max,
  step,
  placeholder,
  idkDefault,             // value to use when user clicks IDK
  idkSource,              // tooltip explaining the default
  isIdk,                  // controlled: is this field currently using IDK value?
  onIdkChange,            // callback when IDK toggled
  suffix,
  prefix,
  className = '',
  hint,
  disabled,
}) {
  const [focused, setFocused] = useState(false)
  const [raw, setRaw] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (!focused) {
      setRaw(formatDisplay(value, type))
    }
  }, [value, focused, type])

  const handleFocus = () => {
    setFocused(true)
    const num = typeof value === 'number' ? value : parseCurrency(value)
    if (type === 'percent') setRaw(String((num * 100).toFixed(2)))
    else setRaw(isNaN(num) ? '' : String(num))
  }

  const handleBlur = () => {
    setFocused(false)
    const num = parseFloat(raw)
    if (!isNaN(num)) {
      const actual = type === 'percent' ? num / 100 : num
      const clamped = min !== undefined && max !== undefined
        ? Math.min(max, Math.max(min, actual))
        : actual
      onChange(clamped)
    }
  }

  const handleChange = (e) => {
    setRaw(e.target.value)
  }

  const handleIdk = () => {
    if (idkDefault !== undefined && onIdkChange) {
      onIdkChange(!isIdk)
      if (!isIdk) onChange(idkDefault)
    }
  }

  const displayValue = focused ? raw : formatDisplay(value, type)
  const showPrefix = type === 'currency' && !focused ? '$' : (prefix ?? (type === 'currency' ? '$' : null))
  const showSuffix = type === 'percent' && !focused ? '%' : suffix

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="label">{label}</label>
          {idkDefault !== undefined && (
            <button
              type="button"
              onClick={handleIdk}
              className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded transition-all ${
                isIdk
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  : 'text-slate-500 hover:text-blue-400 border border-transparent hover:border-blue-500/30'
              }`}
              title={idkSource}
            >
              {isIdk ? <Check size={11} /> : <HelpCircle size={11} />}
              {isIdk ? 'using default' : "I don't know"}
            </button>
          )}
        </div>
      )}
      <div className="relative flex items-center">
        {showPrefix && (
          <span className="absolute left-3 text-slate-500 text-sm select-none">{showPrefix}</span>
        )}
        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          value={displayValue}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          disabled={disabled}
          placeholder={placeholder}
          className={`input-base ${showPrefix ? 'pl-6' : ''} ${showSuffix ? 'pr-8' : ''} ${isIdk ? 'border-blue-500/40 bg-blue-500/5' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        />
        {showSuffix && (
          <span className="absolute right-3 text-slate-500 text-sm select-none">{showSuffix}</span>
        )}
        {isIdk && (
          <span className="absolute right-2 top-0 translate-y-[-50%]">
            <span className="idk-badge">default</span>
          </span>
        )}
      </div>
      {hint && <p className="text-xs text-slate-600">{hint}</p>}
    </div>
  )
}
