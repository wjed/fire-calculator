import { useApp } from '../../context/AppContext'
import NumberInput from '../shared/NumberInput'
import Slider from '../shared/Slider'
import { DEFAULTS, fmt, estimateTaxRate, ACCOUNT_LIMITS_2026 } from '../../utils/calculations'
import { InfoTip } from '../shared/Tooltip'

const MEGA_BACKDOOR_MAX = 43500  // 2026: $66,000 total - $23,500 employee = $42,500 (approx)
const ROTH_INCOME_LIMIT_SINGLE  = 161000
const ROTH_INCOME_LIMIT_MARRIED = 240000

export default function SavingsInvestments() {
  const { state, dispatch, computed } = useApp()
  const { savings, income, profile, financial, assumptions } = state

  const setSavings    = (k, v) => dispatch({ type: 'SET_SAVINGS',     payload: { [k]: v } })
  const setAssumptions= (k, v) => dispatch({ type: 'SET_ASSUMPTIONS', payload: { [k]: v } })

  const salary      = income.salary ?? 0
  const afterTax    = computed.afterTax
  const defaultRate = DEFAULTS.savingsRateByIncome(salary)
  const monthlySavings = afterTax * (savings.savingsRate ?? 0.15) / 12
  const annualSavings  = afterTax * (savings.savingsRate ?? 0.15)

  const limit401k = ACCOUNT_LIMITS_2026.k401.employee + (profile.currentAge >= 50 ? ACCOUNT_LIMITS_2026.k401.catchup : 0)
  const limitRoth = ACCOUNT_LIMITS_2026.rothIRA.limit  + (profile.currentAge >= 50 ? ACCOUNT_LIMITS_2026.rothIRA.catchup : 0)
  const limitHSA  = ACCOUNT_LIMITS_2026.hsa ?? 4300

  const allocation = savings.assetAllocation ?? { stocks: 80, bonds: 10, international: 10, cash: 5 }
  const totalAlloc = Object.values(allocation).reduce((s, v) => s + (v ?? 0), 0)

  // Backdoor Roth eligibility check
  const grossIncome = salary + (income.bonusEnabled ? salary * (income.bonusPct ?? 0) : 0)
  const marriedStatus = profile.relationshipStatus === 'married'
  const rothLimit   = marriedStatus ? ROTH_INCOME_LIMIT_MARRIED : ROTH_INCOME_LIMIT_SINGLE
  const needsBackdoor = grossIncome > rothLimit

  // Contribution % of salary for 401k
  const k401ContribAmt = (savings.k401ContribPct ?? 0.06) * salary

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="section-header">Savings & Investing</h2>
        <p className="section-sub">How much you save is the single biggest lever in your FIRE timeline.</p>
      </div>

      {/* ── Overall Savings Rate ── */}
      <div className="card space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Overall Savings Rate</h3>
          <InfoTip text="Your savings rate as a % of after-tax income. The single most impactful number in FIRE planning - more than investment returns." />
        </div>

        <Slider
          label="Savings Rate"
          value={Math.round((savings.savingsRate ?? 0.15) * 100)}
          onChange={v => { setSavings('savingsRate', v / 100); setSavings('monthlySavings', afterTax * (v / 100) / 12) }}
          min={1} max={80} suffix="%"
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/30 rounded-xl p-3">
            <div className="text-xs text-slate-500">Monthly savings</div>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{fmt.currency(monthlySavings)}</div>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/30 rounded-xl p-3">
            <div className="text-xs text-slate-500">Annual savings</div>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{fmt.currency(annualSavings)}</div>
          </div>
        </div>

        {savings.savingsRate < 0.10 && (
          <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
            Under 10% - less than average. Even small increases compound dramatically. Going from 10% to 15% cuts your FIRE timeline by ~7 years.
          </p>
        )}
        {savings.savingsRate >= 0.50 && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
            50%+ puts you in the top tier of FIRE savers. At this rate every year worked is roughly one year toward retirement.
          </p>
        )}
      </div>

      {/* ── 401(k) Details ── */}
      <div className="card space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">401(k) / 403(b) Strategy</h3>
          <InfoTip text="Your 401k decisions affect both your tax bracket today and in retirement. Traditional = tax break now. Roth = tax-free in retirement." />
        </div>

        {/* Employer match */}
        <div className="space-y-3">
          <div className="label">Employer Match</div>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Employer matches up to (% of salary)"
              value={savings.employer401kMatch}
              onChange={v => setSavings('employer401kMatch', v)}
              type="percent" min={0} max={0.10}
              idkDefault={DEFAULTS.employer401kMatch}
              idkSource="Typical employer match is 3-6% of salary"
              isIdk={savings.idk?.employer401kMatch}
              onIdkChange={on => { setSavings('idk', { ...savings.idk, employer401kMatch: on }); if (on) setSavings('employer401kMatch', DEFAULTS.employer401kMatch) }}
            />
            <NumberInput
              label="Match percentage (e.g. 50% = $0.50 per $1)"
              value={savings.employerMatchPct}
              onChange={v => setSavings('employerMatchPct', v)}
              type="percent" min={0} max={1}
              idkDefault={DEFAULTS.employerMatchPct}
              idkSource="Common match is 50-100% of contributions up to the limit"
            />
          </div>
          {savings.employer401kMatch > 0 && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
              Free employer match: <strong>{fmt.currency(salary * savings.employer401kMatch * savings.employerMatchPct)}/yr</strong> - already included in FIRE projections.
            </p>
          )}
        </div>

        {/* 401k contribution type */}
        <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="label">Contribution Type</div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'traditional', label: 'Traditional', sub: 'Pre-tax. Tax deduction now, pay tax on withdrawal' },
              { id: 'roth',        label: 'Roth 401k',   sub: 'Post-tax. No deduction now, tax-free in retirement' },
              { id: 'split',       label: 'Split',        sub: 'Mix of both - optimize for current vs future bracket' },
            ].map(t => (
              <button key={t.id} onClick={() => setSavings('k401Type', t.id)}
                className={`text-left rounded-xl py-2.5 px-3 text-xs border transition-all ${
                  (savings.k401Type ?? 'traditional') === t.id
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'border-slate-300 dark:border-slate-700 text-slate-500 hover:border-slate-400 dark:hover:border-slate-600'
                }`}>
                <div className="font-semibold">{t.label}</div>
                <div className="opacity-60 mt-0.5 leading-relaxed">{t.sub}</div>
              </button>
            ))}
          </div>

          {savings.k401Type === 'split' && (
            <div className="space-y-2">
              <Slider
                label="Roth 401k portion"
                value={savings.k401RothPct ?? 50}
                onChange={v => setSavings('k401RothPct', v)}
                min={10} max={90} step={5} suffix="%"
              />
              <div className="text-xs text-slate-500">
                Traditional: {fmt.currency(k401ContribAmt * (1 - (savings.k401RothPct ?? 50) / 100))} &middot;
                Roth: {fmt.currency(k401ContribAmt * ((savings.k401RothPct ?? 50) / 100))}
              </div>
            </div>
          )}

          {savings.k401Type === 'traditional' && grossIncome > 100000 && (
            <p className="text-xs text-blue-600 dark:text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2">
              At your income level, consider at least partial Roth 401k contributions - you may be in a higher bracket now than in retirement, but Roth provides tax diversification.
            </p>
          )}
        </div>

        {/* Contribution amount */}
        <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="label">Employee Contribution</div>
            <span className="text-xs text-slate-400">2026 limit: {fmt.currency(limit401k)}</span>
          </div>
          <NumberInput
            label="Annual 401k employee contribution"
            value={savings.k401ContribPct ? savings.k401ContribPct * salary : (savings.employer401kMatch ?? 0.03) * salary}
            onChange={v => setSavings('k401ContribPct', salary > 0 ? v / salary : 0)}
            type="currency"
            idkDefault={Math.min(limit401k, salary * 0.06)}
            idkSource="Contribute at least enough to capture the full employer match"
          />
          {((savings.k401ContribPct ?? 0.06) * salary) < salary * (savings.employer401kMatch ?? 0.03) && (
            <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
              You're contributing less than the employer match threshold - you're leaving free money on the table!
            </p>
          )}
          {((savings.k401ContribPct ?? 0.06) * salary) >= limit401k - 100 && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
              Maxing your 401k! Consider the mega backdoor Roth next for additional tax-advantaged space.
            </p>
          )}
        </div>

        {/* Mega Backdoor Roth */}
        <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                Mega Backdoor Roth
                <InfoTip text="Some 401k plans allow after-tax contributions up to the IRS total limit ($66,000 in 2026), which you then roll to Roth. This is in addition to your normal $23,500 employee contribution. Not all plans support this - check with your HR." />
              </div>
              <div className="text-xs text-slate-400 mt-0.5">After-tax 401k contributions converted to Roth (plan permitting)</div>
            </div>
            <button
              onClick={() => setSavings('megaBackdoorEnabled', !savings.megaBackdoorEnabled)}
              className={`relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors ${savings.megaBackdoorEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}
            >
              <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transform transition-transform ${savings.megaBackdoorEnabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </button>
          </div>
          {savings.megaBackdoorEnabled && (
            <div className="space-y-2">
              <NumberInput
                label="Annual after-tax 401k contribution (max ~$43,500)"
                value={savings.megaBackdoorAmount ?? 20000}
                onChange={v => setSavings('megaBackdoorAmount', Math.min(MEGA_BACKDOOR_MAX, v))}
                type="currency"
                idkDefault={MEGA_BACKDOOR_MAX}
                idkSource="Maximum is $66,000 total minus your employee + employer contributions"
              />
              <p className="text-xs text-violet-600 dark:text-violet-400 bg-violet-500/10 border border-violet-500/20 rounded-lg px-3 py-2">
                This adds <strong>{fmt.currency(savings.megaBackdoorAmount ?? 20000)}/yr</strong> of tax-free Roth growth on top of your normal 401k.
                Over 20 years at 7%, this alone could mean an extra <strong>{fmt.currency(((savings.megaBackdoorAmount ?? 20000) * ((Math.pow(1.07, 20) - 1) / 0.07)))}</strong> tax-free.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── IRA / Backdoor Roth ── */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">IRA Strategy</h3>
          <InfoTip text="IRAs provide additional tax-advantaged space beyond your 401k. Roth IRA grows tax-free but has income limits. Traditional IRA is always available." />
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          {[
            { label: 'Roth IRA', limit: fmt.currency(limitRoth), desc: 'Tax-free growth & withdrawal. Income limit applies.', eligible: !needsBackdoor, color: 'emerald' },
            { label: 'Backdoor Roth', limit: 'No limit', desc: 'Contribute to Traditional IRA then convert. Bypasses income limit.', eligible: needsBackdoor, color: 'violet' },
            { label: 'Traditional IRA', limit: fmt.currency(limitRoth), desc: 'Always available. May or may not be deductible depending on income.', eligible: true, color: 'blue' },
          ].map(opt => (
            <div key={opt.label}
              className={`rounded-xl p-3 border ${
                opt.eligible
                  ? opt.color === 'emerald' ? 'border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/50 dark:bg-emerald-900/10'
                    : opt.color === 'violet' ? 'border-violet-200 dark:border-violet-900/40 bg-violet-50/50 dark:bg-violet-900/10'
                    : 'border-blue-200 dark:border-blue-900/40 bg-blue-50/50 dark:bg-blue-900/10'
                  : 'border-slate-200 dark:border-slate-800 opacity-50'
              }`}>
              <div className={`font-semibold mb-1 ${
                opt.color === 'emerald' ? 'text-emerald-700 dark:text-emerald-400'
                : opt.color === 'violet' ? 'text-violet-700 dark:text-violet-400'
                : 'text-blue-700 dark:text-blue-400'
              }`}>{opt.label}</div>
              <div className="text-slate-600 dark:text-slate-400 font-medium">{opt.limit}/yr</div>
              <div className="text-slate-500 mt-1 leading-relaxed">{opt.desc}</div>
              {opt.eligible && <div className="mt-1.5 font-medium text-emerald-600 dark:text-emerald-500">Recommended for you</div>}
            </div>
          ))}
        </div>

        {needsBackdoor && (
          <p className="text-xs text-violet-600 dark:text-violet-400 bg-violet-500/10 border border-violet-500/20 rounded-lg px-3 py-2">
            Your income ({fmt.currency(grossIncome)}) exceeds the Roth IRA direct contribution limit ({fmt.currency(rothLimit)}).
            Use the Backdoor Roth strategy: contribute to a non-deductible Traditional IRA, then immediately convert to Roth. Perfectly legal.
          </p>
        )}
      </div>

      {/* ── HSA ── */}
      {financial.accounts?.hsa !== undefined && (
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">HSA Strategy</h3>
              <p className="text-xs text-slate-400 mt-0.5">Triple tax advantage: pre-tax in, tax-free growth, tax-free out for medical</p>
            </div>
            <InfoTip text="The HSA is arguably the best tax-advantaged account. If you're on an HDHP, max it out and invest it. After 65, it behaves like a Traditional IRA for any purpose." />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>2026 HSA limit (individual)</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">{fmt.currency(limitHSA)}</span>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-500">Invested vs cash split</div>
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {Math.round((savings.hsaInvestedPct ?? 0.80) * 100)}% invested / {100 - Math.round((savings.hsaInvestedPct ?? 0.80) * 100)}% cash reserve
              </div>
            </div>
            <Slider
              label="HSA invested %"
              value={Math.round((savings.hsaInvestedPct ?? 0.80) * 100)}
              onChange={v => setSavings('hsaInvestedPct', v / 100)}
              min={0} max={100} suffix="%"
            />
          </div>
          <p className="text-xs text-teal-600 dark:text-teal-400 bg-teal-500/10 border border-teal-500/20 rounded-lg px-3 py-2">
            Pro tip: pay medical expenses out-of-pocket, keep receipts forever, and reimburse yourself tax-free later. This lets the invested HSA compound untouched.
          </p>
        </div>
      )}

      {/* ── Investment Returns ── */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Investment Return Assumption</h3>
          <InfoTip text="7% is the long-run real (inflation-adjusted) return of US equities. Nominal has historically been ~10%. We use real returns so projections stay in today's dollars." />
        </div>
        <Slider
          label="Expected annual return (real, inflation-adjusted)"
          value={Math.round((assumptions.returnRate ?? 0.07) * 100 * 10) / 10}
          onChange={v => { setAssumptions('returnRate', v / 100); setSavings('expectedReturn', v / 100) }}
          min={3} max={12} step={0.5} suffix="%"
        />
        <div className="grid grid-cols-3 gap-2 text-xs">
          {[
            { label: 'Conservative', rate: 5, desc: 'Bond-heavy / cautious' },
            { label: 'Historical avg', rate: 7, desc: 'S&P 500 real return' },
            { label: 'Optimistic', rate: 9, desc: 'Pre-inflation nominal' },
          ].map(s => (
            <button key={s.rate}
              onClick={() => { setAssumptions('returnRate', s.rate / 100); setSavings('expectedReturn', s.rate / 100) }}
              className={`rounded-xl p-2.5 text-left border transition-all ${
                Math.round((assumptions.returnRate ?? 0.07) * 100) === s.rate
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'border-slate-300 dark:border-slate-700 text-slate-500 hover:border-slate-400 dark:hover:border-slate-600'
              }`}>
              <div className="font-semibold">{s.rate}%</div>
              <div className="opacity-70">{s.label}</div>
              <div className="opacity-50">{s.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Asset Allocation ── */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Asset Allocation</h3>
          <InfoTip text="Your mix of asset classes. More stocks = higher expected return but more volatility. For FIRE accumulation, most practitioners use 80-90% equities." />
        </div>

        <div className="space-y-3">
          {[
            { key: 'stocks',        label: 'US Stocks',          dot: 'bg-emerald-500' },
            { key: 'international', label: 'International Stocks', dot: 'bg-blue-500' },
            { key: 'bonds',         label: 'Bonds / Fixed Income', dot: 'bg-amber-500' },
            { key: 'cash',          label: 'Cash / Other',        dot: 'bg-slate-400' },
          ].map(a => {
            const pct = allocation[a.key] ?? 0
            const allKeys = ['stocks', 'international', 'bonds', 'cash']
            return (
              <div key={a.key} className="flex items-center gap-3">
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${a.dot}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 dark:text-slate-400">{a.label}</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">{pct}%</span>
                  </div>
                  <input type="range" min={0} max={100} value={pct}
                    onChange={e => {
                      const newVal = +e.target.value
                      const others = allKeys.filter(k => k !== a.key)
                      const othersTotal = others.reduce((s, k) => s + (allocation[k] ?? 0), 0)
                      const remaining = 100 - newVal
                      const newAlloc = { ...allocation, [a.key]: newVal }
                      if (othersTotal > 0) {
                        others.forEach(k => { newAlloc[k] = Math.round((allocation[k] ?? 0) * remaining / othersTotal) })
                      }
                      setSavings('assetAllocation', newAlloc)
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        {totalAlloc !== 100 && (
          <p className="text-xs text-amber-600 dark:text-amber-400">Total: {totalAlloc}% (should be 100%)</p>
        )}

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Age-based suggestion: {Math.max(20, 110 - profile.currentAge)}% equities / {Math.min(75, profile.currentAge - 15)}% bonds / 5% cash</span>
          <button
            onClick={() => {
              const eq = Math.max(20, 110 - profile.currentAge)
              const b  = Math.min(75, profile.currentAge - 15)
              setSavings('assetAllocation', { stocks: Math.round(eq * 0.7), international: Math.round(eq * 0.3), bonds: b, cash: 5 })
            }}
            className="text-emerald-600 dark:text-emerald-500 hover:underline ml-2 flex-shrink-0"
          >
            Use this
          </button>
        </div>
      </div>

      {/* ── SWR ── */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Safe Withdrawal Rate (SWR)</h3>
          <InfoTip text="The % of your portfolio you withdraw annually in retirement. The Trinity Study found 4% survived 30-year retirements historically. For 40+ year early retirements, 3-3.5% is more conservative." />
        </div>
        <Slider
          label="Safe withdrawal rate"
          value={Math.round((assumptions.swr ?? 0.04) * 100 * 10) / 10}
          onChange={v => setAssumptions('swr', v / 100)}
          min={2} max={6} step={0.25} suffix="%"
        />
        <div className="grid grid-cols-3 gap-2 text-xs">
          {[
            { label: '3% - Ultra-safe', swr: 3, desc: 'For 50+ year retirements. Very conservative.' },
            { label: '4% - Standard', swr: 4, desc: 'Trinity Study default. 30-yr horizon.' },
            { label: '5% - Flexible', swr: 5, desc: 'With spending flexibility. Riskier.' },
          ].map(s => (
            <button key={s.swr}
              onClick={() => setAssumptions('swr', s.swr / 100)}
              className={`rounded-xl p-2.5 text-left border transition-all ${
                Math.round((assumptions.swr ?? 0.04) * 100) === s.swr
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'border-slate-300 dark:border-slate-700 text-slate-500 hover:border-slate-400 dark:hover:border-slate-600'
              }`}>
              <div className="font-semibold">{s.label}</div>
              <div className="opacity-60 mt-0.5 leading-relaxed">{s.desc}</div>
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/40 rounded-lg px-3 py-2">
          At {fmt.percent(assumptions.swr ?? 0.04)}, your FIRE number is{' '}
          <strong className="text-slate-700 dark:text-slate-300">{(1 / (assumptions.swr ?? 0.04)).toFixed(1)}x</strong> your annual expenses.
          {(assumptions.swr ?? 0.04) > 0.045 && ' Higher rates carry more sequence-of-returns risk.'}
          {(assumptions.swr ?? 0.04) < 0.035 && ' Very conservative - excellent for early retirees.'}
        </p>
      </div>
    </div>
  )
}
