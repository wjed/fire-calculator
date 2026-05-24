import { useApp } from '../../context/AppContext'
import { fmt, getAccountGuidance, ACCOUNT_LIMITS_2026 } from '../../utils/calculations'
import { InfoTip } from '../shared/Tooltip'
import { CheckCircle, Circle, AlertTriangle } from 'lucide-react'

const ACCT_BORDER = {
  emerald: 'border-l-emerald-500',
  blue: 'border-l-blue-500',
  violet: 'border-l-violet-500',
  teal: 'border-l-teal-500',
  amber: 'border-l-amber-500',
  slate: 'border-l-slate-500',
}

function AccountCard({ title, color, limit, current, room, balance, eligible = true, taxTreatment, withdrawalRules, proTip, actionItems, catchupEligible, catchupAmount }) {
  const pct = limit > 0 ? Math.min(100, Math.round(current / limit * 100)) : 0
  const isMaxed = pct >= 95

  return (
    <div className={`card space-y-4 border-l-4 ${ACCT_BORDER[color] ?? 'border-l-slate-500'}`}>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
          {!eligible && <span className="tag-amber mt-1">Income limit  -  check backdoor</span>}
          {isMaxed && <span className="tag-green mt-1">Maxed out ✓</span>}
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">Balance</div>
          <div className="text-base font-bold text-slate-200">{fmt.currency(balance, true)}</div>
        </div>
      </div>

      {limit > 0 && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Contributions this year</span>
            <span className={isMaxed ? 'text-emerald-400 font-medium' : 'text-slate-400'}>{fmt.currency(current)} / {fmt.currency(limit)} limit</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${pct}%`, background: isMaxed ? '#10b981' : { emerald: '#10b981', blue: '#3b82f6', violet: '#8b5cf6', teal: '#14b8a6', amber: '#f59e0b', slate: '#64748b' }[color] ?? '#3b82f6' }}
            />
          </div>
          {room > 500 && (
            <div className="text-xs text-amber-400">{fmt.currency(room)} of contribution room remaining in 2026</div>
          )}
          {catchupEligible && (
            <div className="text-xs text-blue-400">+{fmt.currency(catchupAmount)} catch-up contribution available (age 50+)</div>
          )}
        </div>
      )}

      <div className="space-y-2 text-xs text-slate-500">
        <div className="flex items-start gap-1.5">
          <span className="text-emerald-400 mt-0.5">•</span>
          <span><strong className="text-slate-400">Tax treatment:</strong> {taxTreatment}</span>
        </div>
        <div className="flex items-start gap-1.5">
          <span className="text-blue-400 mt-0.5">•</span>
          <span><strong className="text-slate-400">Withdrawals:</strong> {withdrawalRules}</span>
        </div>
        {proTip && (
          <div className="flex items-start gap-1.5">
            <span className="text-amber-400 mt-0.5">★</span>
            <span><strong className="text-slate-400">Pro tip:</strong> {proTip}</span>
          </div>
        )}
      </div>

      {actionItems?.length > 0 && (
        <div className="pt-2 border-t border-slate-800">
          <div className="text-xs font-medium text-slate-400 mb-1.5">Action items</div>
          <ul className="space-y-1">
            {actionItems.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-500">
                <Circle size={10} className="mt-0.5 flex-shrink-0 text-slate-700" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default function AccountGuidance() {
  const { state } = useApp()
  const guidance = getAccountGuidance(state)
  const { profile, income, financial } = state
  const salary = income?.salary ?? 0
  const age = profile?.currentAge ?? 30
  const is50 = age >= 50
  const isHighIncome = salary > ACCOUNT_LIMITS_2026.rothIRA.incomeLimit

  const priorityOrder = [
    '1. Get the full employer 401(k) match first  -  instant 50-100% return',
    '2. Max HSA if eligible (triple tax advantage)',
    '3. Max Roth IRA (or Traditional IRA, or Backdoor Roth if high income)',
    '4. Max 401(k) to the employee limit',
    '5. If married, repeat Roth IRA for spouse',
    '6. Invest in taxable brokerage with any remaining savings',
  ]

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="section-header">Account Guidance</h2>
        <p className="section-sub">Contribution limits, tax treatment, and the optimal order to fund your accounts in 2026.</p>
      </div>

      {/* Priority order */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-slate-300">Optimal Contribution Priority Order</h3>
        <p className="text-xs text-slate-500">Follow this order to minimize taxes and maximize matching. Adjust if you have specific goals (e.g., home purchase → taxable for liquidity).</p>
        <ol className="space-y-2">
          {priorityOrder.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-xs text-slate-400">
              <span className="bg-emerald-600/20 text-emerald-400 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                {i + 1}
              </span>
              {item}
            </li>
          ))}
        </ol>
      </div>

      {/* Account cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AccountCard
          title="401(k) / 403(b)"
          color="emerald"
          limit={guidance.k401.limit}
          current={guidance.k401.current}
          room={guidance.k401.room}
          balance={guidance.k401.balance}
          taxTreatment="Contributions reduce taxable income now. Growth is tax-deferred. Pay income tax on withdrawals."
          withdrawalRules="Penalty-free at 59½. Required minimum distributions (RMDs) start at age 73. 10% penalty for early withdrawal (exceptions apply)."
          proTip={guidance.k401.taxSavings > 1000 ? `Maxing your 401(k) saves ~${fmt.currency(guidance.k401.taxSavings)} in taxes this year alone.` : undefined}
          catchupEligible={is50}
          catchupAmount={ACCOUNT_LIMITS_2026.k401.catchup}
          actionItems={[
            guidance.k401.room > 1000 ? `Increase contributions by ${fmt.currency(guidance.k401.room / 12)}/month to max out by year-end` : 'Keep maxing your 401(k)  -  you\'re doing it right',
            'Ensure you\'re getting the full employer match before any other investing',
            'Check your fund options  -  avoid any with expense ratios above 0.20%',
          ]}
        />

        <AccountCard
          title="Roth IRA"
          color="blue"
          limit={guidance.rothIRA.limit}
          current={guidance.rothIRA.current}
          room={guidance.rothIRA.room}
          balance={guidance.rothIRA.balance}
          eligible={guidance.rothIRA.eligible}
          taxTreatment="Contributions are post-tax (no deduction). Growth is completely tax-free. Qualified withdrawals are tax-free."
          withdrawalRules="Contributions can be withdrawn anytime penalty-free. Earnings penalty-free at 59½ after 5-year holding period."
          proTip="In retirement, Roth withdrawals don't count as income, giving you flexibility to manage your tax bracket."
          actionItems={[
            isHighIncome
              ? 'You\'re above the income limit  -  consider Backdoor Roth IRA (Traditional IRA → Roth conversion)'
              : guidance.rothIRA.room > 500 ? `Contribute ${fmt.currency(guidance.rothIRA.room)} more to max out for 2026` : 'Roth IRA is maxed  -  excellent',
            'For early FIRE, Roth conversion ladder lets you access funds before 59½',
          ]}
        />

        <AccountCard
          title="HSA (Health Savings Account)"
          color="teal"
          limit={guidance.hsa.limit}
          current={guidance.hsa.current}
          room={guidance.hsa.room}
          balance={guidance.hsa.balance}
          taxTreatment="Triple tax advantage: contributions pre-tax, growth tax-free, withdrawals tax-free for medical expenses. After 65, works like a Traditional IRA for any use."
          withdrawalRules="Tax-free for qualified medical expenses anytime. Non-medical withdrawals: taxed + 20% penalty before 65. After 65: taxed only (no penalty)."
          proTip="Invest your HSA in index funds and pay medical expenses out-of-pocket. Keep receipts  -  you can reimburse yourself decades later, tax-free."
          actionItems={[
            guidance.hsa.room > 0 ? `Max your HSA (${fmt.currency(guidance.hsa.room)} remaining)  -  it\'s the best tax account available` : 'HSA is maxed',
            'Invest HSA funds in index funds rather than leaving in cash',
            'Save receipts and consider reimbursing yourself later for maximum tax-free growth',
          ]}
        />

        <AccountCard
          title="Traditional IRA"
          color="violet"
          limit={guidance.rothIRA.limit}
          current={0}
          room={guidance.rothIRA.room}
          balance={financial?.accounts?.traditionalIRA ?? 0}
          taxTreatment="Deductible contributions reduce taxable income (if eligible). Growth is tax-deferred. Pay ordinary income tax on withdrawals."
          withdrawalRules="Same rules as 401(k): RMDs at 73, 10% penalty before 59½."
          proTip={isHighIncome ? "If you have no other IRAs, use Traditional IRA → Roth conversion (Backdoor Roth) to bypass income limits." : "Better than Roth when you expect to be in a lower tax bracket in retirement."}
          actionItems={[
            isHighIncome ? 'Use this account as step 1 of Backdoor Roth  -  contribute then immediately convert to Roth' : 'Consider Roth IRA first (for tax-free growth) unless you need the deduction now',
            'Check the pro-rata rule before doing Backdoor Roth  -  existing Traditional IRA balances can complicate conversion',
          ]}
        />
      </div>

      {/* Backdoor Roth explanation */}
      {isHighIncome && (
        <div className="card border border-blue-500/30 bg-blue-500/5 space-y-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-blue-300">Backdoor Roth IRA  -  For High Earners</h3>
            <InfoTip text="The backdoor Roth is a legal strategy that lets high earners make Roth IRA contributions indirectly. The IRS has blessed this approach." />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your income (${fmt.number(salary)}) exceeds the Roth IRA limit (${fmt.number(ACCOUNT_LIMITS_2026.rothIRA.incomeLimit)}), but you can still access Roth benefits via the "Backdoor Roth."
          </p>
          <div className="space-y-2">
            {[
              'Make a non-deductible contribution to a Traditional IRA ($7,000 for 2026)',
              'Immediately convert the Traditional IRA to Roth IRA (no waiting period required)',
              'Since contributions were post-tax, conversion is (mostly) tax-free',
              'Repeat every year',
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-3 text-xs text-slate-400">
                <span className="bg-blue-600/30 text-blue-400 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                {step}
              </div>
            ))}
          </div>
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 text-xs text-amber-400">
            <strong>Pro-rata rule warning:</strong> If you have other pre-tax IRA money (Traditional, SEP, SIMPLE IRA), the conversion is not fully tax-free. The taxable portion is proportional to your pre-tax vs. post-tax IRA balances. Talk to a tax professional before proceeding.
          </div>
        </div>
      )}

      {/* Taxable brokerage */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-slate-300">Taxable Brokerage Account</h3>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="bg-slate-800/40 rounded-lg p-3">
            <div className="text-slate-500">No contribution limits</div>
            <div className="text-slate-300 mt-1">Invest as much as you want, anytime</div>
          </div>
          <div className="bg-slate-800/40 rounded-lg p-3">
            <div className="text-slate-500">Capital gains rates</div>
            <div className="text-slate-300 mt-1">0%, 15%, or 20% long-term depending on income</div>
          </div>
          <div className="bg-slate-800/40 rounded-lg p-3">
            <div className="text-slate-500">Full liquidity</div>
            <div className="text-slate-300 mt-1">No withdrawal age or penalties  -  perfect for early FIRE bridge</div>
          </div>
        </div>
        <div className="text-xs text-slate-500 space-y-1">
          <p><strong className="text-slate-400">Tax-efficiency tips:</strong></p>
          <ul className="space-y-1 pl-3">
            <li>• Hold tax-efficient funds here: total market index funds, ETFs</li>
            <li>• Keep bonds and REITs in 401(k)/IRA instead  -  their income is taxed as ordinary income</li>
            <li>• Use tax-loss harvesting to offset gains</li>
            <li>• Hold for 1+ year to qualify for lower long-term capital gains rates</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
