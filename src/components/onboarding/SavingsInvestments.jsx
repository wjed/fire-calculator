import { useApp } from '../../context/AppContext'
import NumberInput from '../shared/NumberInput'
import Slider from '../shared/Slider'
import { DEFAULTS, fmt, estimateTaxRate, ACCOUNT_LIMITS_2026 } from '../../utils/calculations'
import { InfoTip } from '../shared/Tooltip'

export default function SavingsInvestments() {
  const { state, dispatch } = useApp()
  const { savings, income, profile, financial, assumptions } = state

  const setSavings = (k, v) => dispatch({ type: 'SET_SAVINGS', payload: { [k]: v } })
  const setAssumptions = (k, v) => dispatch({ type: 'SET_ASSUMPTIONS', payload: { [k]: v } })

  const salary = income.salary ?? 0
  const afterTax = salary * (1 - estimateTaxRate(salary))
  const defaultSavingsRate = DEFAULTS.savingsRateByIncome(salary)
  const monthlySavings = afterTax * (savings.savingsRate ?? 0.15) / 12
  const annualSavings = afterTax * (savings.savingsRate ?? 0.15)

  const limit401k = ACCOUNT_LIMITS_2026.k401.employee + (profile.currentAge >= 50 ? ACCOUNT_LIMITS_2026.k401.catchup : 0)
  const limitRoth = ACCOUNT_LIMITS_2026.rothIRA.limit + (profile.currentAge >= 50 ? ACCOUNT_LIMITS_2026.rothIRA.catchup : 0)

  const allocation = savings.assetAllocation ?? { stocks: 80, bonds: 15, cash: 5 }
  const totalAlloc = allocation.stocks + allocation.bonds + allocation.cash

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="section-header">Savings & Investing</h2>
        <p className="section-sub">How much you save is the single biggest lever in your financial life.</p>
      </div>

      {/* Savings rate */}
      <div className="card space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-300">How much are you saving?</h3>
          <InfoTip text="Your savings rate is the percentage of after-tax income you invest. The single most impactful number in FIRE planning  -  more than investment returns." />
        </div>

        <Slider
          label="Savings Rate"
          value={Math.round((savings.savingsRate ?? 0.15) * 100)}
          onChange={v => {
            setSavings('savingsRate', v / 100)
            setSavings('monthlySavings', afterTax * (v / 100) / 12)
          }}
          min={1}
          max={80}
          suffix="%"
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-800/40 rounded-lg p-3">
            <div className="text-xs text-slate-500">Monthly savings</div>
            <div className="text-xl font-bold text-emerald-400 mt-1">{fmt.currency(monthlySavings)}</div>
          </div>
          <div className="bg-slate-800/40 rounded-lg p-3">
            <div className="text-xs text-slate-500">Annual savings</div>
            <div className="text-xl font-bold text-emerald-400 mt-1">{fmt.currency(annualSavings)}</div>
          </div>
        </div>

        {savings.savingsRate < 0.10 && (
          <div className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
            At under 10%, you're saving less than average. Even small increases compound dramatically over time.
          </div>
        )}
        {savings.savingsRate >= 0.50 && (
          <div className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
            Aggressive! Saving 50%+ puts you in the top tier of FIRE community savers. At this rate, every year worked is roughly one year toward retirement.
          </div>
        )}
      </div>

      {/* 401k match */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-300">Employer 401(k) Match</h3>
          <InfoTip text="Free money from your employer. Always contribute at least enough to get the full match  -  it's an immediate 50-100% return on your money." />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <NumberInput
            label="Employer matches up to (% of salary)"
            value={savings.employer401kMatch}
            onChange={v => setSavings('employer401kMatch', v)}
            type="percent"
            min={0} max={0.10}
            idkDefault={DEFAULTS.employer401kMatch}
            idkSource="Typical employer match is 3-6% of salary"
            isIdk={savings.idk?.employer401kMatch}
            onIdkChange={on => {
              setSavings('idk', { ...savings.idk, employer401kMatch: on })
              if (on) setSavings('employer401kMatch', DEFAULTS.employer401kMatch)
            }}
          />
          <NumberInput
            label="Match percentage"
            value={savings.employerMatchPct}
            onChange={v => setSavings('employerMatchPct', v)}
            type="percent"
            min={0} max={1}
            idkDefault={DEFAULTS.employerMatchPct}
            idkSource="Common match is 50-100% of contributions up to the limit"
          />
        </div>
        {savings.employer401kMatch > 0 && (
          <div className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
            Free employer match: <strong>{fmt.currency(salary * savings.employer401kMatch * savings.employerMatchPct)}/year</strong>  -  this is already included in your FIRE projections.
          </div>
        )}
      </div>

      {/* Investment return assumption */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-300">Investment Return Assumption</h3>
          <InfoTip text="7% is the long-run real (inflation-adjusted) return of US equities. Nominal (before inflation) has historically been ~10%. We use real returns so your spending projections stay in today's dollars." />
        </div>
        <Slider
          label="Expected annual return (real, inflation-adjusted)"
          value={Math.round((assumptions.returnRate ?? 0.07) * 100 * 10) / 10}
          onChange={v => {
            setAssumptions('returnRate', v / 100)
            dispatch({ type: 'SET_SAVINGS', payload: { expectedReturn: v / 100 } })
          }}
          min={3}
          max={12}
          step={0.5}
          suffix="%"
        />
        <div className="grid grid-cols-3 gap-2 text-xs">
          {[
            { label: 'Conservative', rate: '5%', desc: 'Bond-heavy / cautious' },
            { label: 'Historical avg', rate: '7%', desc: 'S&P 500 real return' },
            { label: 'Optimistic', rate: '9%', desc: 'Pre-inflation nominal avg' },
          ].map(s => (
            <button
              key={s.rate}
              onClick={() => {
                const r = parseFloat(s.rate) / 100
                setAssumptions('returnRate', r)
                dispatch({ type: 'SET_SAVINGS', payload: { expectedReturn: r } })
              }}
              className="bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 rounded-lg p-2 text-left transition-all"
            >
              <div className="font-semibold text-slate-300">{s.rate}</div>
              <div className="text-slate-500">{s.label}</div>
              <div className="text-slate-600">{s.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Asset allocation */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-300">Asset Allocation</h3>
          <InfoTip text="Your mix of stocks vs bonds. More stocks = higher expected return but more volatility. A classic rule of thumb: 110 minus your age in stocks. For FIRE, most practitioners use 80-90% stocks during accumulation." />
        </div>

        <div className="space-y-3">
          {[
            { key: 'stocks', label: 'Stocks', color: 'emerald' },
            { key: 'bonds', label: 'Bonds', color: 'blue' },
            { key: 'cash', label: 'Cash / Other', color: 'slate' },
          ].map(a => (
            <div key={a.key} className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full bg-${a.color}-500 flex-shrink-0`} />
              <div className="flex-1">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">{a.label}</span>
                  <span className="text-slate-300 font-medium">{allocation[a.key]}%</span>
                </div>
                <input
                  type="range"
                  min={0} max={100}
                  value={allocation[a.key]}
                  onChange={e => {
                    const newVal = +e.target.value
                    const others = Object.keys(allocation).filter(k => k !== a.key)
                    const othersTotal = others.reduce((s, k) => s + allocation[k], 0)
                    const remaining = 100 - newVal
                    const newAlloc = { ...allocation, [a.key]: newVal }
                    if (othersTotal > 0) {
                      others.forEach(k => {
                        newAlloc[k] = Math.round(allocation[k] * remaining / othersTotal)
                      })
                    }
                    setSavings('assetAllocation', newAlloc)
                  }}
                  style={{
                    background: `linear-gradient(to right, ${a.color === 'emerald' ? '#10b981' : a.color === 'blue' ? '#3b82f6' : '#64748b'} 0%, ${a.color === 'emerald' ? '#10b981' : a.color === 'blue' ? '#3b82f6' : '#64748b'} ${allocation[a.key]}%, #1e293b ${allocation[a.key]}%, #1e293b 100%)`
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="text-xs text-slate-600">
          Age-based suggestion: {Math.max(20, 110 - profile.currentAge)}% stocks / {Math.min(80, profile.currentAge - 10)}% bonds / 5% cash
          <button
            onClick={() => setSavings('assetAllocation', {
              stocks: Math.max(20, 110 - profile.currentAge),
              bonds: Math.min(75, profile.currentAge - 15),
              cash: 5,
            })}
            className="ml-2 text-emerald-500 hover:text-emerald-400 underline"
          >
            Use this
          </button>
        </div>
      </div>

      {/* Safe withdrawal rate */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-300">Safe Withdrawal Rate (SWR)</h3>
          <InfoTip text="The percentage of your portfolio you withdraw annually in retirement. The Trinity Study found 4% has historically survived 30-year retirements. For longer retirements (40+ years), 3-3.5% is more conservative." />
        </div>
        <Slider
          label="Safe withdrawal rate"
          value={Math.round((assumptions.swr ?? 0.04) * 100 * 10) / 10}
          onChange={v => setAssumptions('swr', v / 100)}
          min={2}
          max={6}
          step={0.25}
          suffix="%"
        />
        <div className="text-xs text-slate-500 bg-slate-800/40 rounded-lg px-3 py-2">
          At {fmt.percent(assumptions.swr ?? 0.04)}, your FIRE number is <strong className="text-slate-300">25×</strong> {assumptions.swr === 0.04 ? '' : `(${(1/((assumptions.swr ?? 0.04))).toFixed(1)}×) `}your annual expenses.
          {(assumptions.swr ?? 0.04) > 0.045 && ' Higher withdrawal rates carry more sequence-of-returns risk.'}
          {(assumptions.swr ?? 0.04) < 0.035 && ' Very conservative  -  excellent for early retirees with 40+ year horizons.'}
        </div>
      </div>
    </div>
  )
}
