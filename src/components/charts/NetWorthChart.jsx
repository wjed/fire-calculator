import { useState, useMemo } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend
} from 'recharts'
import { useApp } from '../../context/AppContext'
import { fmt, runMonteCarlo } from '../../utils/calculations'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const data = payload[0]?.payload
  if (!data) return null

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 shadow-2xl min-w-[220px]">
      <div className="text-sm font-semibold text-slate-200 mb-3">
        Age {data.age} · {data.year}
      </div>
      {payload.map((p, i) => p.value > 0 && (
        <div key={i} className="flex justify-between gap-6 text-xs mb-1.5">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="font-semibold text-slate-200">{fmt.currency(p.value, true)}</span>
        </div>
      ))}
      {data.events?.length > 0 && (
        <div className="mt-3 pt-2 border-t border-slate-700">
          {data.events.map((e, i) => (
            <div key={i} className="text-xs text-amber-400">⬦ {e}</div>
          ))}
        </div>
      )}
      {data.isRetired && (
        <div className="mt-2 text-xs text-emerald-400 font-medium">✓ Retired</div>
      )}
    </div>
  )
}

export default function NetWorthChart() {
  const { state, computed } = useApp()
  const { projection, fullProfile } = computed
  const [showMonteCarlo, setShowMonteCarlo] = useState(false)
  const [showInflationAdj, setShowInflationAdj] = useState(false)
  const [mcData, setMcData] = useState(null)
  const [mcLoading, setMcLoading] = useState(false)

  const retirementAge = state.profile.retirementAge ?? 65

  const chartData = useMemo(() => {
    if (!projection?.length) return []
    return projection.map(p => ({
      ...p,
      netWorthDisplay: showInflationAdj
        ? p.netWorth / Math.pow(1.03, p.age - state.profile.currentAge)
        : p.netWorth,
      portfolioDisplay: showInflationAdj
        ? p.portfolio / Math.pow(1.03, p.age - state.profile.currentAge)
        : p.portfolio,
    }))
  }, [projection, showInflationAdj, state.profile.currentAge])

  const runMC = () => {
    setMcLoading(true)
    setTimeout(() => {
      const result = runMonteCarlo(fullProfile, 500)
      setMcData(result)
      setShowMonteCarlo(true)
      setMcLoading(false)
    }, 50)
  }

  const formatXAxis = (age) => `${age}`
  const formatYAxis = (v) => fmt.currency(v, true)

  const firePoint = projection?.find(p => p.age >= retirementAge)

  return (
    <div className="card space-y-4">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-200">Net Worth Projection</h2>
          <p className="text-xs text-slate-500 mt-0.5">From today to age {state.assumptions?.lifeExpectancy ?? 85}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowInflationAdj(!showInflationAdj)}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${showInflationAdj ? 'bg-blue-500/20 border-blue-500/40 text-blue-400' : 'border-slate-700 text-slate-500 hover:border-slate-600'}`}
          >
            {showInflationAdj ? 'Today\'s $' : 'Nominal $'}
          </button>
          <button
            onClick={showMonteCarlo ? () => setShowMonteCarlo(false) : runMC}
            disabled={mcLoading}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${showMonteCarlo ? 'bg-violet-500/20 border-violet-500/40 text-violet-400' : 'border-slate-700 text-slate-500 hover:border-slate-600'}`}
          >
            {mcLoading ? 'Running...' : showMonteCarlo ? 'Hide Monte Carlo' : 'Monte Carlo'}
          </button>
        </div>
      </div>

      {mcData && showMonteCarlo && (
        <div className="bg-violet-900/20 border border-violet-700/30 rounded-lg px-4 py-2.5 flex items-center justify-between">
          <div className="text-sm">
            <span className="text-violet-300 font-semibold">
              {(mcData.successRate * 100).toFixed(0)}% success rate
            </span>
            <span className="text-slate-500 ml-2 text-xs">
               -  portfolio survives to age {state.profile.lifeExpectancy ?? 85} across 500 market scenarios
            </span>
          </div>
          <div className={`text-xs font-medium px-2 py-1 rounded ${mcData.successRate >= 0.9 ? 'text-emerald-400 bg-emerald-500/10' : mcData.successRate >= 0.75 ? 'text-amber-400 bg-amber-500/10' : 'text-rose-400 bg-rose-500/10'}`}>
            {mcData.successRate >= 0.9 ? 'Excellent' : mcData.successRate >= 0.75 ? 'Good' : 'At Risk'}
          </div>
        </div>
      )}

      <div style={{ height: 340 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={showMonteCarlo && mcData ? mcData.chartData : chartData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
            <defs>
              <linearGradient id="netWorthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="portfolioGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="p90Grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.08} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="age"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
              tickFormatter={formatXAxis}
              label={{ value: 'Age', position: 'insideBottomRight', offset: -5, fill: '#475569', fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
              tickFormatter={formatYAxis}
              width={60}
            />
            <Tooltip content={showMonteCarlo ? undefined : <CustomTooltip />} />

            {showMonteCarlo && mcData ? (
              <>
                <Area type="monotone" dataKey="p90" name="90th %ile" fill="url(#p90Grad)" stroke="#8b5cf6" strokeWidth={1} strokeDasharray="4 2" dot={false} fillOpacity={1} />
                <Area type="monotone" dataKey="p75" name="75th %ile" fill="url(#portfolioGrad)" stroke="#3b82f6" strokeWidth={1} dot={false} fillOpacity={1} />
                <Area type="monotone" dataKey="p50" name="Median" fill="url(#netWorthGrad)" stroke="#10b981" strokeWidth={2} dot={false} fillOpacity={1} />
                <Area type="monotone" dataKey="p25" name="25th %ile" fill="transparent" stroke="#64748b" strokeWidth={1} strokeDasharray="4 2" dot={false} />
                <Area type="monotone" dataKey="p10" name="10th %ile" fill="transparent" stroke="#ef4444" strokeWidth={1} strokeDasharray="4 2" dot={false} />
              </>
            ) : (
              <>
                <Area type="monotone" dataKey="netWorthDisplay" name="Net Worth" stroke="#10b981" strokeWidth={2.5} fill="url(#netWorthGrad)" dot={false} />
                <Area type="monotone" dataKey="portfolioDisplay" name="Portfolio" stroke="#3b82f6" strokeWidth={1.5} fill="url(#portfolioGrad)" dot={false} strokeDasharray="5 3" />
              </>
            )}

            {firePoint && (
              <ReferenceLine
                x={retirementAge}
                stroke="#10b981"
                strokeDasharray="6 3"
                strokeWidth={1.5}
                label={{ value: `FIRE Age ${retirementAge}`, fill: '#10b981', fontSize: 10, position: 'top' }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {!showMonteCarlo && (
        <div className="grid grid-cols-3 gap-3 pt-1">
          {[
            { label: 'Net worth today', value: projection?.[0]?.netWorth },
            { label: `At retirement (${retirementAge})`, value: projection?.find(p => p.age === retirementAge)?.netWorth },
            { label: 'At age 80', value: projection?.find(p => p.age === 80)?.netWorth },
          ].map(m => (
            <div key={m.label} className="bg-slate-800/40 rounded-lg p-3">
              <div className="text-xs text-slate-500">{m.label}</div>
              <div className={`text-base font-bold mt-1 ${m.value >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {m.value !== undefined ? fmt.currency(m.value, true) : ' - '}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
