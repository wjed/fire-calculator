import { useApp } from '../../context/AppContext'
import { fmt, classifyFIRE, calcCoastFIRE } from '../../utils/calculations'

export default function FIREGauge() {
  const { state, computed } = useApp()
  const { fireNumber, fireAge, fireProgress, totalPortfolio, annualExpenses, coastFIRENumber } = computed
  const { profile, assumptions } = state

  const pct = Math.min(100, Math.round(fireProgress * 100))
  const yearsLeft = Math.max(0, fireAge - profile.currentAge)
  const monthsLeft = Math.round(yearsLeft * 12)

  const classify = classifyFIRE(annualExpenses, totalPortfolio)
  const isCoast = totalPortfolio >= coastFIRENumber

  const circumference = 2 * Math.PI * 58
  const strokeDashoffset = circumference * (1 - Math.min(1, fireProgress))

  const fireTypes = [
    { label: 'Lean FIRE', number: classify.leanFIRENumber, desc: '<$40k/yr', color: '#3b82f6' },
    { label: 'Regular FIRE', number: classify.regularFIRENumber, desc: 'Your target', color: '#10b981' },
    { label: 'Fat FIRE', number: classify.fatFIRENumber, desc: '>$100k/yr', color: '#8b5cf6' },
  ]

  return (
    <div className="card space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-200">FIRE Progress</h2>
          <p className="text-xs text-slate-500 mt-0.5">How close you are to financial independence</p>
        </div>
        {isCoast && (
          <span className="tag-green text-xs">CoastFIRE ✓</span>
        )}
      </div>

      <div className="flex items-center gap-8">
        {/* Circular gauge */}
        <div className="flex-shrink-0 relative">
          <svg width={140} height={140} viewBox="0 0 140 140">
            {/* Background track */}
            <circle
              cx={70} cy={70} r={58}
              fill="none"
              stroke="#1e293b"
              strokeWidth={10}
            />
            {/* Progress arc */}
            <circle
              cx={70} cy={70} r={58}
              fill="none"
              stroke={pct >= 100 ? '#10b981' : pct >= 75 ? '#34d399' : pct >= 50 ? '#fbbf24' : '#3b82f6'}
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 70 70)"
              style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
            />
            {/* Center text */}
            <text x={70} y={62} textAnchor="middle" fill="#f1f5f9" fontSize={26} fontWeight={700} fontFamily="Inter">
              {pct}%
            </text>
            <text x={70} y={80} textAnchor="middle" fill="#64748b" fontSize={10} fontFamily="Inter">
              of FIRE number
            </text>
            {pct >= 100 && (
              <text x={70} y={95} textAnchor="middle" fill="#10b981" fontSize={10} fontFamily="Inter" fontWeight={600}>
                FI ACHIEVED
              </text>
            )}
          </svg>
        </div>

        {/* Stats */}
        <div className="flex-1 space-y-3">
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider">Your FIRE Number</div>
            <div className="text-xl font-bold text-slate-100">{fmt.currency(fireNumber, true)}</div>
            <div className="text-xs text-slate-600 mt-0.5">{fmt.percent(assumptions.swr ?? 0.04)} SWR × {fmt.currency(annualExpenses, true)}/yr</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider">Current portfolio</div>
            <div className="text-lg font-bold text-emerald-400">{fmt.currency(totalPortfolio, true)}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider">Gap remaining</div>
            <div className="text-lg font-bold text-slate-300">{fmt.currency(Math.max(0, fireNumber - totalPortfolio), true)}</div>
          </div>
          {pct < 100 && (
            <div className="pt-1">
              <div className="text-xs text-slate-500 uppercase tracking-wider">Target FIRE date</div>
              <div className="text-base font-bold text-amber-400">
                {fireAge <= 100 ? `Age ${fireAge}` : 'Not on track'}
              </div>
              <div className="text-xs text-slate-600">
                {fireAge <= 100
                  ? `${yearsLeft} year${yearsLeft !== 1 ? 's' : ''} (${monthsLeft} months) away`
                  : 'Increase savings rate to reach FIRE'}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{
            width: `${pct}%`,
            background: pct >= 100 ? '#10b981' : `linear-gradient(to right, #3b82f6, #10b981)`
          }}
        />
      </div>

      {/* FIRE type breakdown */}
      <div className="grid grid-cols-3 gap-2">
        {fireTypes.map(t => {
          const progress = Math.min(1, totalPortfolio / t.number)
          const achieved = progress >= 1
          return (
            <div key={t.label} className={`rounded-lg p-2.5 border ${achieved ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-slate-700 bg-slate-800/30'}`}>
              <div className="text-xs font-medium" style={{ color: t.color }}>{t.label}</div>
              <div className="text-xs text-slate-500 mt-0.5">{t.desc}</div>
              <div className="text-sm font-semibold text-slate-300 mt-1">{fmt.currency(t.number, true)}</div>
              <div className="progress-bar mt-2">
                <div className="progress-fill" style={{ width: `${Math.round(progress * 100)}%`, background: t.color }} />
              </div>
              <div className="text-xs text-slate-600 mt-1">{Math.round(progress * 100)}%</div>
              {achieved && <div className="text-xs text-emerald-400 font-medium mt-1">✓ Achieved</div>}
            </div>
          )
        })}
      </div>

      {/* CoastFIRE */}
      <div className={`rounded-lg p-3 border ${isCoast ? 'border-teal-500/30 bg-teal-500/10' : 'border-slate-700 bg-slate-800/30'}`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-teal-400">CoastFIRE Number</div>
            <div className="text-sm font-semibold text-slate-300 mt-0.5">{fmt.currency(coastFIRENumber, true)}</div>
            <div className="text-xs text-slate-600 mt-0.5">
              What you need today to never contribute again and still retire at {profile.retirementAge ?? 65}
            </div>
          </div>
          {isCoast && (
            <div className="text-2xl">🏄</div>
          )}
        </div>
        {!isCoast && (
          <div className="mt-2">
            <div className="progress-bar">
              <div className="progress-fill bg-teal-500" style={{ width: `${Math.min(100, Math.round(totalPortfolio / coastFIRENumber * 100))}%` }} />
            </div>
            <div className="text-xs text-slate-600 mt-1">{Math.min(100, Math.round(totalPortfolio / coastFIRENumber * 100))}% of CoastFIRE</div>
          </div>
        )}
      </div>
    </div>
  )
}
