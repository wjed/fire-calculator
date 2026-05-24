import { useApp } from '../../context/AppContext'
import NetWorthChart from '../charts/NetWorthChart'
import FIREGauge from '../charts/FIREGauge'
import SavingsRateChart from '../charts/SavingsRateChart'
import PortfolioChart from '../charts/PortfolioChart'
import CashFlowChart from '../charts/CashFlowChart'
import { fmt } from '../../utils/calculations'
import { TrendingUp, AlertTriangle, CheckCircle, Info } from 'lucide-react'

function InsightCard({ insight }) {
  const icons = { success: CheckCircle, warning: AlertTriangle, info: Info }
  const colors = {
    success: 'border-l-emerald-500 bg-emerald-500/5',
    warning: 'border-l-amber-500 bg-amber-500/5',
    info: 'border-l-blue-500 bg-blue-500/5',
    danger: 'border-l-rose-500 bg-rose-500/5',
  }
  const iconColors = { success: 'text-emerald-400', warning: 'text-amber-400', info: 'text-blue-400', danger: 'text-rose-400' }
  const Icon = icons[insight.severity] ?? Info
  const colorClass = colors[insight.severity] ?? colors.info

  return (
    <div className={`border-l-4 rounded-r-xl p-4 ${colorClass}`}>
      <div className={`flex items-start gap-2.5`}>
        <Icon size={15} className={`${iconColors[insight.severity]} flex-shrink-0 mt-0.5`} />
        <div>
          <div className="text-sm font-semibold text-slate-200">{insight.title}</div>
          <div className="text-xs text-slate-400 mt-1 leading-relaxed">{insight.body}</div>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { state, computed } = useApp()
  const { fireNumber, fireAge, fireProgress, totalPortfolio, netWorth, annualExpenses, annualSavings, insights } = computed
  const { profile, savings, income } = state

  const salary = income?.salary ?? 0
  const savingsRate = savings?.savingsRate ?? 0.15
  const yearsLeft = Math.max(0, fireAge - profile.currentAge)

  return (
    <div className="space-y-6 fade-in">
      {/* Key metrics strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="metric-card">
          <div className="metric-label">Net Worth</div>
          <div className={`metric-value ${netWorth >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {fmt.currency(netWorth, true)}
          </div>
          <div className="metric-sub">Portfolio + home equity - debt</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">FIRE Number</div>
          <div className="metric-value">{fmt.currency(fireNumber, true)}</div>
          <div className="metric-sub">25× your {fmt.currency(annualExpenses, true)}/yr spend</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">FIRE Progress</div>
          <div className="metric-value text-emerald-400">{Math.round(fireProgress * 100)}%</div>
          <div className="metric-sub">Target: age {fireAge} ({yearsLeft > 99 ? ' - ' : `${yearsLeft} yrs`})</div>
          <div className="progress-bar mt-2">
            <div className="progress-fill" style={{ width: `${Math.min(100, Math.round(fireProgress * 100))}%` }} />
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Annual Savings</div>
          <div className="metric-value text-blue-400">{fmt.currency(annualSavings, true)}</div>
          <div className="metric-sub">{fmt.percent(savingsRate)} savings rate · {fmt.currency(annualSavings / 12)}/mo</div>
        </div>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs text-slate-500 uppercase tracking-wider font-medium px-1">Insights for your situation</h3>
          <div className="grid gap-2 lg:grid-cols-2">
            {insights.slice(0, 4).map((ins, i) => <InsightCard key={i} insight={ins} />)}
          </div>
        </div>
      )}

      {/* Primary charts */}
      <NetWorthChart />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FIREGauge />
        <CashFlowChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SavingsRateChart />
        <PortfolioChart />
      </div>
    </div>
  )
}
