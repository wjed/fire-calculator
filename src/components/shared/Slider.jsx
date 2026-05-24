export default function Slider({ label, value, onChange, min = 0, max = 100, step = 1, format, suffix = '', className = '' }) {
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="label">{label}</label>
          <span className="text-sm font-semibold text-emerald-400">
            {format ? format(value) : `${value}${suffix}`}
          </span>
        </div>
      )}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          style={{
            background: `linear-gradient(to right, #10b981 0%, #10b981 ${pct}%, #1e293b ${pct}%, #1e293b 100%)`
          }}
        />
        <div className="flex justify-between text-xs text-slate-600 mt-1">
          <span>{format ? format(min) : `${min}${suffix}`}</span>
          <span>{format ? format(max) : `${max}${suffix}`}</span>
        </div>
      </div>
    </div>
  )
}
