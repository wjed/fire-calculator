import { useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useApp } from '../../context/AppContext'
import { fmt } from '../../utils/calculations'

const ACCOUNT_COLORS = {
  k401: '#10b981',
  rothIRA: '#3b82f6',
  traditionalIRA: '#8b5cf6',
  taxableBrokerage: '#f59e0b',
  hsa: '#14b8a6',
  homeEquity: '#f97316',
}

const ACCOUNT_LABELS = {
  k401: '401(k)',
  rothIRA: 'Roth IRA',
  traditionalIRA: 'Trad IRA',
  taxableBrokerage: 'Brokerage',
  hsa: 'HSA',
  homeEquity: 'Home Equity',
}

export default function PortfolioChart() {
  const { state, computed } = useApp()
  const { projection } = computed
  const { savings, financial } = state

  const returnRate = state.assumptions?.returnRate ?? 0.07
  const currentAge = state.profile?.currentAge ?? 30

  const chartData = useMemo(() => {
    if (!projection?.length) return []

    const accounts = financial.accounts ?? {}
    const totalInitial = Object.values(accounts).reduce((s, v) => s + (v ?? 0), 0) || 1
    const weights = {
      k401: (accounts.k401 ?? 0) / totalInitial,
      rothIRA: (accounts.rothIRA ?? 0) / totalInitial,
      traditionalIRA: (accounts.traditionalIRA ?? 0) / totalInitial,
      taxableBrokerage: (accounts.taxableBrokerage ?? 0) / totalInitial,
      hsa: (accounts.hsa ?? 0) / totalInitial,
    }

    const savingsRate = savings?.savingsRate ?? 0.15
    const annualSavings401k = Math.min(23500, (state.income?.salary ?? 0) * 0.10)
    const annualSavingsRoth = Math.min(7000, (state.income?.salary ?? 0) * 0.05)
    const annualSavingsBrokerage = Math.max(0, projection[0]?.annualSavings - annualSavings401k - annualSavingsRoth)

    return projection.filter((_, i) => i % 2 === 0).map((p, i) => {
      const y = i * 2
      const grow = (v, extra = 0) => v * Math.pow(1 + returnRate, y) + extra * ((Math.pow(1 + returnRate, y) - 1) / returnRate)

      return {
        age: p.age,
        k401: Math.round(grow(accounts.k401 ?? 0, annualSavings401k)),
        rothIRA: Math.round(grow(accounts.rothIRA ?? 0, annualSavingsRoth)),
        traditionalIRA: Math.round(grow(accounts.traditionalIRA ?? 0)),
        taxableBrokerage: Math.round(grow(accounts.taxableBrokerage ?? 0, annualSavingsBrokerage)),
        hsa: Math.round(grow(accounts.hsa ?? 0, 2000)),
        homeEquity: Math.round(p.homeEquity ?? 0),
      }
    })
  }, [projection, financial, savings, state])

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    const total = payload.reduce((s, p) => s + (p.value ?? 0), 0)
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-xl min-w-[180px]">
        <div className="text-xs font-semibold text-slate-300 mb-2">Age {label} · Total: {fmt.currency(total, true)}</div>
        {payload.reverse().map((p, i) => p.value > 0 && (
          <div key={i} className="flex justify-between gap-4 text-xs mb-1">
            <span style={{ color: p.fill }}>{ACCOUNT_LABELS[p.dataKey] ?? p.dataKey}</span>
            <span className="text-slate-300">{fmt.currency(p.value, true)}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="card space-y-4">
      <div>
        <h2 className="text-base font-semibold text-slate-200">Portfolio Composition Over Time</h2>
        <p className="text-xs text-slate-500 mt-0.5">How your different accounts grow and their tax treatment matters</p>
      </div>

      <div style={{ height: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
            <defs>
              {Object.entries(ACCOUNT_COLORS).map(([k, color]) => (
                <linearGradient key={k} id={`${k}Grad`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.8} />
                  <stop offset="95%" stopColor={color} stopOpacity={0.4} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="age" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(v) => fmt.currency(v, true)} width={55} />
            <Tooltip content={<CustomTooltip />} />
            {Object.entries(ACCOUNT_COLORS).map(([key, color]) => (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                name={ACCOUNT_LABELS[key]}
                stackId="1"
                stroke={color}
                fill={`url(#${key}Grad)`}
                strokeWidth={0.5}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap gap-3">
        {Object.entries(ACCOUNT_LABELS).map(([key, label]) => {
          const balance = financial.accounts?.[key] ?? (key === 'homeEquity' ? financial.homeEquity ?? 0 : 0)
          if (balance === 0 && key !== 'k401') return null
          return (
            <div key={key} className="flex items-center gap-1.5 text-xs">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ background: ACCOUNT_COLORS[key] }} />
              <span className="text-slate-500">{label}</span>
              {balance > 0 && <span className="text-slate-400">{fmt.currency(balance, true)}</span>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
