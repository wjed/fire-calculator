import { useMemo, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { useApp } from '../../context/AppContext'
import { calcSavingsRateImpact, fmt } from '../../utils/calculations'

export default function SavingsRateChart() {
  const { state, computed } = useApp()
  const { savings } = state
  const currentRate = savings.savingsRate ?? 0.15

  const data = useMemo(() => calcSavingsRateImpact(computed.fullProfile, [0.05, 0.70]), [computed.fullProfile])

  const currentPoint = data.find(d => Math.abs(d.rate - currentRate) < 0.02) ?? data[Math.round(data.length * 0.3)]

  return (
    <div className="card space-y-4">
      <div>
        <h2 className="text-base font-semibold text-slate-200">Savings Rate Impact</h2>
        <p className="text-xs text-slate-500 mt-0.5">How your savings rate moves your FIRE date  -  the most powerful lever you have</p>
      </div>

      <div style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="rateLabel"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748b', fontSize: 10 }}
              interval={4}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickFormatter={(v) => `${v}`}
              label={{ value: 'FIRE Age', angle: -90, position: 'insideLeft', fill: '#475569', fontSize: 10, offset: 10 }}
              domain={['auto', 'auto']}
              width={50}
            />
            <Tooltip
              formatter={(v) => [`Age ${Math.round(v)}`, 'FIRE Age']}
              labelFormatter={(l) => `Savings Rate: ${l}`}
              contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', fontSize: '12px' }}
            />
            <Line
              type="monotone"
              dataKey="fireAge"
              stroke="#10b981"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4, fill: '#10b981' }}
            />
            {currentPoint && (
              <ReferenceLine
                x={currentPoint.rateLabel}
                stroke="#f59e0b"
                strokeDasharray="4 2"
                label={{ value: 'You', fill: '#f59e0b', fontSize: 10, position: 'top' }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { rate: 0.10, label: '10%' },
          { rate: 0.20, label: '20%' },
          { rate: 0.30, label: '30%' },
          { rate: 0.40, label: '40%' },
          { rate: 0.50, label: '50%' },
          { rate: 0.60, label: '60%' },
        ].map(s => {
          const point = data.find(d => Math.abs(d.rate - s.rate) < 0.02)
          const isCurrentBracket = Math.abs(currentRate - s.rate) < 0.06
          return (
            <div key={s.rate} className={`rounded-lg p-2 border ${isCurrentBracket ? 'border-amber-500/40 bg-amber-500/10' : 'border-slate-700 bg-slate-800/30'}`}>
              <div className={`text-xs font-medium ${isCurrentBracket ? 'text-amber-400' : 'text-slate-400'}`}>{s.label} savings</div>
              <div className="text-sm font-bold text-slate-300 mt-0.5">
                {point && isFinite(point.fireAge) ? `Age ${Math.round(point.fireAge)}` : ' - '}
              </div>
            </div>
          )
        })}
      </div>

      <div className="text-xs text-slate-600 bg-slate-800/30 rounded-lg px-3 py-2">
        {(() => {
          const diff = (data[2]?.fireAge ?? 0) - (data[4]?.fireAge ?? 0)
          return isFinite(diff) && diff > 0
            ? `Every 5% increase in savings rate moves your FIRE date up by roughly ${Math.round(diff)} years. The curve is steeper at low rates  -  small increases early matter most.`
            : 'Drag the slider above to see how your savings rate moves your FIRE date.'
        })()}
      </div>
    </div>
  )
}
