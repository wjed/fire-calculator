import { useApp } from '../../context/AppContext'
import { fmt, calcAdvisorFeeImpact } from '../../utils/calculations'
import { AlertTriangle, AlertCircle, CheckCircle, Info } from 'lucide-react'
import { useState } from 'react'
import NumberInput from '../shared/NumberInput'

const FLAG_STYLES = {
  critical: {
    icon: AlertCircle,
    label: 'Critical',
    border: 'border-l-rose-500',
    iconClass: 'text-rose-400',
    tagClass: 'tag-rose',
    impactClass: 'bg-rose-500/10 border border-rose-500/20 text-rose-400',
  },
  warning: {
    icon: AlertTriangle,
    label: 'Warning',
    border: 'border-l-amber-500',
    iconClass: 'text-amber-400',
    tagClass: 'tag-amber',
    impactClass: 'bg-amber-500/10 border border-amber-500/20 text-amber-400',
  },
  info: {
    icon: Info,
    label: 'Info',
    border: 'border-l-blue-500',
    iconClass: 'text-blue-400',
    tagClass: 'tag-blue',
    impactClass: 'bg-blue-500/10 border border-blue-500/20 text-blue-400',
  },
  ok: {
    icon: CheckCircle,
    label: 'Good',
    border: 'border-l-emerald-500',
    iconClass: 'text-emerald-400',
    tagClass: 'tag-green',
    impactClass: 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400',
  },
}

function Flag({ severity, title, detail, impact, fix }) {
  const style = FLAG_STYLES[severity] ?? FLAG_STYLES.info
  const Icon = style.icon

  return (
    <div className={`card border-l-4 ${style.border} space-y-3`}>
      <div className="flex items-start gap-2.5">
        <Icon size={16} className={`${style.iconClass} flex-shrink-0 mt-0.5`} />
        <div>
          <div className="text-sm font-semibold text-slate-200">{title}</div>
          <span className={`${style.tagClass} text-xs mt-1 inline-block`}>{style.label}</span>
        </div>
      </div>
      <p className="text-xs text-slate-400 leading-relaxed">{detail}</p>
      {impact && (
        <div className={`rounded-lg px-3 py-2 text-xs ${style.impactClass}`}>
          <strong>Dollar impact:</strong> {impact}
        </div>
      )}
      {fix && (
        <div className="bg-slate-800/50 rounded-lg px-3 py-2 text-xs text-slate-400">
          <strong className="text-slate-300">Fix:</strong> {fix}
        </div>
      )}
    </div>
  )
}

export default function RedFlags() {
  const { state, computed } = useApp()
  const { totalPortfolio } = computed
  const { financial, savings } = state
  const [advisorFee, setAdvisorFee] = useState(0)
  const [expenseRatio, setExpenseRatio] = useState(0.10)

  const flags = []

  // Advisor fee check
  if (advisorFee > 0) {
    const impact10 = calcAdvisorFeeImpact(totalPortfolio, advisorFee / 100, 10)
    const impact20 = calcAdvisorFeeImpact(totalPortfolio, advisorFee / 100, 20)
    const impact30 = calcAdvisorFeeImpact(totalPortfolio, advisorFee / 100, 30)
    flags.push({
      severity: advisorFee >= 1 ? 'critical' : 'warning',
      title: `Advisor AUM Fee (${advisorFee}%)`,
      detail: `You're paying ${advisorFee}% of your portfolio annually to an advisor. This compounds against you: fees don't just reduce returns  -  they reduce the base that earns future returns. Many Vanguard, Fidelity, and Schwab index funds let you self-manage for 0.03-0.05% expense ratios.`,
      impact: `Over 10 years: ${fmt.currency(impact10.feesLost, true)} in foregone wealth. Over 20 years: ${fmt.currency(impact20.feesLost, true)}. Over 30 years: ${fmt.currency(impact30.feesLost, true)}.`,
      fix: 'Consider switching to a fee-only advisor (flat fee or hourly) or self-managing with a simple 3-fund portfolio. Vanguard and Fidelity offer free access to a CFP for simple questions.',
    })
  }

  // Expense ratio check
  if (expenseRatio > 0.20) {
    const annualCost = totalPortfolio * expenseRatio / 100
    const cheaperAlternative = totalPortfolio * 0.04 / 100
    flags.push({
      severity: expenseRatio > 0.50 ? 'critical' : 'warning',
      title: `High Fund Expense Ratio (${expenseRatio}%)`,
      detail: `Your fund's expense ratio of ${expenseRatio}% is higher than optimal. Expense ratios are a guaranteed drag on performance  -  unlike market returns, they're certain. Vanguard's VTSAX charges 0.04%, Fidelity's FZROX charges 0.00%.`,
      impact: `You're paying ${fmt.currency(annualCost)}/year in fund fees vs ${fmt.currency(cheaperAlternative)}/year for a low-cost alternative. The difference compounds: ${fmt.currency((annualCost - cheaperAlternative) * 20, true)} over 20 years.`,
      fix: 'Switch to a total market index fund: VTSAX (Vanguard, 0.04%), FSKAX (Fidelity, 0.015%), SWTSX (Schwab, 0.03%), or their ETF equivalents (VTI, ITOT, SCHB).',
    })
  } else if (expenseRatio <= 0.10) {
    flags.push({
      severity: 'ok',
      title: 'Low Expense Ratio',
      detail: `Your fund expense ratio of ${expenseRatio}% is excellent  -  you're keeping nearly all of your market returns. This is one of the most impactful decisions in investing.`,
    })
  }

  // Cash drag
  const cashBalance = financial?.accounts?.cash ?? 0
  const salary = state.income?.salary ?? 0
  const emergencyTarget = (salary / 12) * 6
  if (cashBalance > emergencyTarget * 2) {
    const excessCash = cashBalance - emergencyTarget
    const tenYearCost = excessCash * (Math.pow(1.07, 10) - 1)
    flags.push({
      severity: 'warning',
      title: 'Cash Drag',
      detail: `You have ${fmt.currency(excessCash, true)} sitting in cash beyond your 6-month emergency fund. Cash earns near-zero real return while inflation erodes its value.`,
      impact: `If invested at 7% real return, that excess cash becomes an additional ${fmt.currency(tenYearCost, true)} over 10 years.`,
      fix: 'Keep 3-6 months of expenses in a high-yield savings account (HYSAs currently pay 4-5%). Invest the rest in a diversified index fund portfolio.',
    })
  }

  // Not maxing 401k
  const { k401: acctK401 } = { k401: financial?.accounts ?? {} }
  const room401k = Math.max(0, 23500 - (financial?.contributions?.k401 ?? 0))
  if (room401k > 2000) {
    flags.push({
      severity: 'info',
      title: 'Unused 401(k) Space',
      detail: `You have ${fmt.currency(room401k)} of 401(k) contribution room remaining in 2026. Every dollar contributed reduces your taxable income now.`,
      fix: `Increase your 401(k) contribution by ${fmt.currency(room401k / 12)}/month to fully max out before year-end.`,
    })
  }

  // High interest debt
  const highDebt = (financial?.debts ?? []).filter(d => d.rate > 0.08)
  for (const debt of highDebt) {
    flags.push({
      severity: debt.rate > 0.15 ? 'critical' : 'warning',
      title: `High-Interest Debt: ${debt.name ?? 'Loan'} at ${fmt.percent(debt.rate)}`,
      detail: `This debt costs you ${fmt.percent(debt.rate)} guaranteed. Your expected investment return is likely 7-9% before inflation. Paying off high-interest debt is a guaranteed, risk-free return equal to the interest rate.`,
      impact: `Over the remaining life of this loan, you'll pay ${fmt.currency(debt.balance * debt.rate * 5, true)} in interest  -  unless you accelerate payoff.`,
      fix: debt.rate > 0.15
        ? 'Prioritize paying off this debt before investing. Consider balance transfer to a 0% APR card, or personal loan at lower rate.'
        : 'Consider directing extra monthly cash flow to this debt until paid off, then redirect that payment to investments.',
    })
  }

  // Asset allocation check
  const alloc = savings?.assetAllocation ?? { stocks: 80, bonds: 15, cash: 5 }
  if (alloc.cash > 15) {
    flags.push({
      severity: 'warning',
      title: 'High Cash Allocation in Portfolio',
      detail: `${alloc.cash}% of your portfolio is in cash. Cash has historically negative real returns (inflation outpaces savings rates over time). In a growth-oriented portfolio, cash should typically be 3-5%.`,
      fix: 'Reduce cash allocation to your target emergency fund only. Consider moving excess to bonds if you want stability, or to stocks for long-term growth.',
    })
  }

  if (alloc.stocks < 50 && state.profile.currentAge < 50) {
    flags.push({
      severity: 'warning',
      title: 'Low Stock Allocation for Your Age',
      detail: `At age ${state.profile.currentAge}, your portfolio is only ${alloc.stocks}% stocks. With a long time horizon, you can afford higher volatility for higher expected returns. Most FIRE-focused investors maintain 80-100% stocks during accumulation.`,
      fix: 'Consider shifting more into stocks, particularly broad market index funds. As a rule of thumb: 110 minus your age as a stock percentage.',
    })
  }

  // No international diversification
  if (alloc.stocks > 50) {
    flags.push({
      severity: 'info',
      title: 'International Diversification Check',
      detail: 'Many investors are US-equity-heavy, missing international exposure. While the US has outperformed recently, diversification across regions reduces country-specific risk. Vanguard recommends ~40% international.',
      fix: 'Consider adding international exposure: VXUS (Vanguard Total International), IXUS (iShares), or simply holding VT (Total World) instead of VTI alone.',
    })
  }

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="section-header">Advisor Red Flags</h2>
        <p className="section-sub">An honest audit of potential issues in your investment setup. Things a good financial advisor should tell you.</p>
      </div>

      {/* Input section */}
      <div className="card space-y-4">
        <h3 className="text-sm font-semibold text-slate-300">Enter your fund details to check for fees</h3>
        <div className="grid grid-cols-2 gap-4">
          <NumberInput
            label="Advisor AUM fee (%)"
            value={advisorFee}
            onChange={setAdvisorFee}
            type="number"
            suffix="%"
            min={0}
            max={3}
            hint="Enter 0 if you self-manage. Many advisors charge 0.5-1.5%."
          />
          <NumberInput
            label="Fund expense ratio (%)"
            value={expenseRatio}
            onChange={setExpenseRatio}
            type="number"
            suffix="%"
            min={0}
            max={2}
            hint="Found in the fund's prospectus or on Morningstar"
          />
        </div>
      </div>

      {/* Flags */}
      <div className="space-y-4">
        {flags.length === 0 ? (
          <div className="card text-center py-8">
            <CheckCircle size={32} className="mx-auto text-emerald-400 mb-3" />
            <p className="text-sm text-slate-300">No major red flags detected based on your inputs.</p>
            <p className="text-xs text-slate-500 mt-2">Enter your fund details above to check for fee-related issues.</p>
          </div>
        ) : (
          flags.map((flag, i) => <Flag key={i} {...flag} />)
        )}
      </div>

      {/* Self-management guide */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-slate-300">The Simple 3-Fund Portfolio</h3>
        <p className="text-xs text-slate-500">Most research shows this beats the vast majority of actively managed funds over 20+ year periods, with minimal effort.</p>
        <div className="space-y-2">
          {[
            { fund: 'US Total Market', allocation: '60%', examples: 'VTI, VTSAX, FSKAX', desc: 'The entire US stock market in one fund' },
            { fund: 'International Stocks', allocation: '30%', examples: 'VXUS, VTIAX, FSPSX', desc: 'Developed and emerging markets ex-US' },
            { fund: 'US Bonds', allocation: '10%', examples: 'BND, VBTLX, FXNAX', desc: 'Stability and ballast in downturns' },
          ].map(f => (
            <div key={f.fund} className="flex items-start gap-3 bg-slate-800/40 rounded-lg p-3">
              <div className="bg-emerald-600/20 text-emerald-400 rounded px-2 py-1 text-xs font-bold flex-shrink-0">{f.allocation}</div>
              <div>
                <div className="text-xs font-semibold text-slate-300">{f.fund}</div>
                <div className="text-xs text-slate-500 mt-0.5">{f.desc}</div>
                <div className="text-xs text-slate-600 mt-0.5">Examples: {f.examples}</div>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-600">Rebalance annually. Adjust bond allocation up as you approach retirement. Total expense ratio: ~0.05%/year.</p>
      </div>
    </div>
  )
}
