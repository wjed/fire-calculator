import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import NumberInput from '../shared/NumberInput'
import { fmt } from '../../utils/calculations'
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'

const ACCOUNT_INFO = {
  k401:             { label: '401(k) / 403(b)',       desc: 'Pre-tax employer plan',          color: 'emerald', taxTreatment: 'Pre-tax growth, taxed on withdrawal' },
  rothIRA:          { label: 'Roth IRA',              desc: 'Tax-free growth',                color: 'blue',    taxTreatment: 'Post-tax in, tax-free growth & withdrawal' },
  traditionalIRA:   { label: 'Traditional IRA',       desc: 'Pre-tax, like a 401k',           color: 'violet',  taxTreatment: 'Pre-tax growth, taxed on withdrawal' },
  taxableBrokerage: { label: 'Taxable Brokerage',     desc: 'No limits, no lock-up',          color: 'amber',   taxTreatment: 'Post-tax, capital gains on growth' },
  hsa:              { label: 'HSA',                   desc: 'Triple tax advantage',            color: 'teal',    taxTreatment: 'Pre-tax in, tax-free growth, tax-free out for medical' },
  crypto:           { label: 'Crypto / Digital Assets', desc: 'Bitcoin, ETH, etc.',           color: 'orange',  taxTreatment: 'Post-tax, capital gains on sale' },
  k529:             { label: '529 / College Savings', desc: 'Tax-free for education expenses', color: 'sky',     taxTreatment: 'Post-tax in, tax-free growth for education' },
  pension:          { label: 'Pension / Annuity',     desc: 'Defined benefit or deferred comp', color: 'rose',  taxTreatment: 'Taxed as ordinary income on receipt' },
  cash:             { label: 'Cash / Emergency Fund', desc: 'Liquid savings',                 color: 'slate',   taxTreatment: 'Already taxed, interest is taxable' },
}

// Static color dot lookup (Tailwind JIT requires full class names)
const DOT_COLORS = {
  emerald: 'bg-emerald-500', blue: 'bg-blue-500', violet: 'bg-violet-500',
  amber: 'bg-amber-500', teal: 'bg-teal-500', orange: 'bg-orange-500',
  sky: 'bg-sky-500', rose: 'bg-rose-500', slate: 'bg-slate-400',
}

const DEBT_TYPES = [
  { id: 'mortgage', label: 'Mortgage', defaultRate: 0.065, defaultMonths: 360 },
  { id: 'student', label: 'Student Loans', defaultRate: 0.055, defaultMonths: 120 },
  { id: 'car', label: 'Car Loan', defaultRate: 0.065, defaultMonths: 60 },
  { id: 'credit_card', label: 'Credit Card', defaultRate: 0.22, defaultMonths: 36 },
  { id: 'personal', label: 'Personal Loan', defaultRate: 0.12, defaultMonths: 48 },
  { id: 'other', label: 'Other Debt', defaultRate: 0.08, defaultMonths: 60 },
]

export default function FinancialPicture() {
  const { state, dispatch } = useApp()
  const { financial, computed } = { ...state, computed: undefined }
  const [showAccounts, setShowAccounts] = useState(true)
  const [showDebts, setShowDebts] = useState(true)

  const setAcct = (k, v) => dispatch({ type: 'SET_FINANCIAL_ACCOUNTS', payload: { [k]: v } })
  const setFin = (k, v) => dispatch({ type: 'SET_FINANCIAL', payload: { [k]: v } })

  const totalPortfolio = Object.values(financial.accounts).reduce((s, v) => s + (v ?? 0), 0)
  const totalDebt = (financial.debts ?? []).reduce((s, d) => s + (d.balance ?? 0), 0)

  const addDebt = () => {
    dispatch({
      type: 'ADD_DEBT',
      payload: { type: 'student', name: 'Student Loan', balance: 25000, rate: 0.055, minPayment: 280, months: 120 }
    })
  }

  const removeDebt = (id) => dispatch({ type: 'REMOVE_DEBT', payload: id })
  const updateDebt = (id, k, v) => dispatch({ type: 'UPDATE_DEBT', payload: { id, [k]: v } })

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="section-header">Your Financial Picture</h2>
        <p className="section-sub">Where you stand today. Be honest - this is what drives everything.</p>
      </div>

      {/* Investment Accounts */}
      <div className="card space-y-4">
        <button
          className="flex items-center justify-between w-full"
          onClick={() => setShowAccounts(!showAccounts)}
        >
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Investment & Savings Accounts</h3>
          <div className="flex items-center gap-3">
            <span className="text-emerald-400 font-semibold text-sm">{fmt.currency(totalPortfolio)}</span>
            {showAccounts ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
          </div>
        </button>

        {showAccounts && (
          <div className="space-y-3">
            {Object.entries(ACCOUNT_INFO).map(([key, info]) => (
              <div key={key} className="flex items-center gap-3">
                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${DOT_COLORS[info.color]}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 flex-wrap">
                    {info.label}
                    <span className="text-slate-400 font-normal">{info.desc}</span>
                  </div>
                </div>
                <div className="w-40 flex-shrink-0">
                  <NumberInput
                    value={financial.accounts[key] ?? 0}
                    onChange={v => setAcct(key, v)}
                    type="currency"
                    idkDefault={0}
                    idkSource={`${info.taxTreatment}. Enter $0 if you don't have this account.`}
                  />
                </div>
              </div>
            ))}

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-500">Total investable assets</span>
              <span className="font-bold text-emerald-400">{fmt.currency(totalPortfolio)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Home Equity */}
      <div className="card space-y-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Home Ownership</h3>
        <div className="flex gap-3">
          {['renting', 'owning'].map(s => (
            <button
              key={s}
              onClick={() => setFin('homeOwned', s === 'owning')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-all ${
                (s === 'owning') === financial.homeOwned
                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-600'
              }`}
            >
              {s === 'renting' ? 'I rent' : 'I own a home'}
            </button>
          ))}
        </div>
        {financial.homeOwned && (
          <div className="grid grid-cols-2 gap-3 pt-2">
            <NumberInput
              label="Home equity (market value - mortgage)"
              value={financial.homeEquity ?? 0}
              onChange={v => setFin('homeEquity', v)}
              type="currency"
            />
            <NumberInput
              label="Remaining mortgage balance"
              value={financial.mortgageBalance ?? 0}
              onChange={v => setFin('mortgageBalance', v)}
              type="currency"
            />
          </div>
        )}
      </div>

      {/* Debts */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <div
            className="flex items-center gap-3 cursor-pointer flex-1"
            onClick={() => setShowDebts(!showDebts)}
          >
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Debts</h3>
            {totalDebt > 0 && <span className="text-rose-400 font-semibold text-sm">-{fmt.currency(totalDebt)}</span>}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={addDebt}
              className="btn-secondary flex items-center gap-1 text-xs py-1"
            >
              <Plus size={12} /> Add debt
            </button>
            <button onClick={() => setShowDebts(!showDebts)} className="p-1 text-slate-500">
              {showDebts ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
        </div>

        {showDebts && (
          <div className="space-y-3">
            {(financial.debts ?? []).length === 0 && (
              <p className="text-xs text-slate-600">No debts tracked. Add any outstanding loans, credit cards, etc. Debt tracking affects your net worth projections and generates payoff strategies.</p>
            )}
            {(financial.debts ?? []).map(debt => (
              <div key={debt.id} className="bg-slate-800/50 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <select
                      value={debt.type}
                      onChange={e => {
                        const t = DEBT_TYPES.find(d => d.id === e.target.value)
                        updateDebt(debt.id, 'type', e.target.value)
                        if (t) { updateDebt(debt.id, 'rate', t.defaultRate); updateDebt(debt.id, 'months', t.defaultMonths) }
                      }}
                      className="input-base text-xs py-1 w-auto"
                    >
                      {DEBT_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                    </select>
                    {debt.rate >= 0.15 && (
                      <span className="tag-rose text-xs">High interest</span>
                    )}
                    {debt.rate < 0.05 && (
                      <span className="tag-green text-xs">Low interest</span>
                    )}
                  </div>
                  <button onClick={() => removeDebt(debt.id)} className="text-slate-600 hover:text-rose-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <NumberInput
                    label="Balance"
                    value={debt.balance}
                    onChange={v => updateDebt(debt.id, 'balance', v)}
                    type="currency"
                  />
                  <NumberInput
                    label="Interest rate"
                    value={debt.rate}
                    onChange={v => updateDebt(debt.id, 'rate', v)}
                    type="percent"
                    min={0} max={0.40}
                  />
                  <NumberInput
                    label="Min. payment/mo"
                    value={debt.minPayment ?? 0}
                    onChange={v => updateDebt(debt.id, 'minPayment', v)}
                    type="currency"
                    idkDefault={Math.round(debt.balance * debt.rate / 12 + debt.balance / (debt.months ?? 120))}
                    idkSource="Estimated from balance, rate, and term"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Net worth summary */}
      <div className="card bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-900/50 space-y-3">
        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Your Net Worth Today</h3>
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Total investable assets</span>
            <span className="text-emerald-600 dark:text-emerald-400">+{fmt.currency(totalPortfolio)}</span>
          </div>
          {financial.homeOwned && (
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Home equity</span>
              <span className="text-emerald-600 dark:text-emerald-400">+{fmt.currency(financial.homeEquity ?? 0)}</span>
            </div>
          )}
          {totalDebt > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Total debt</span>
              <span className="text-rose-600 dark:text-rose-400">-{fmt.currency(totalDebt)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold pt-2 border-t border-slate-200 dark:border-slate-700">
            <span className="text-slate-700 dark:text-slate-300">Net Worth</span>
            <span className={totalPortfolio + (financial.homeEquity ?? 0) - totalDebt >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
              {fmt.currency(totalPortfolio + (financial.homeEquity ?? 0) - totalDebt)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
