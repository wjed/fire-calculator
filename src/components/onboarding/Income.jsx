import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import NumberInput from '../shared/NumberInput'
import Slider from '../shared/Slider'
import { DEFAULTS, fmt } from '../../utils/calculations'
import { Plus, Trash2 } from 'lucide-react'

const INCOME_TYPES = [
  { id: 'rental', label: 'Rental Income' },
  { id: 'freelance', label: 'Freelance / Side Business' },
  { id: 'dividends', label: 'Dividends / Interest' },
  { id: 'other', label: 'Other' },
]

export default function Income() {
  const { state, dispatch } = useApp()
  const { income, profile, partner } = state
  const [showExtra, setShowExtra] = useState(false)

  const set = (k, v) => dispatch({ type: 'SET_INCOME', payload: { [k]: v } })

  const defaultSalary = DEFAULTS.salaryByAge(profile.currentAge)
  const defaultGrowth = DEFAULTS.salaryGrowth
  const defaultSavingsRate = DEFAULTS.savingsRateByIncome(income.salary)

  const addExtraIncome = () => {
    const extra = [...(income.additionalIncome ?? []), { id: Date.now(), type: 'other', label: 'Side income', amount: 12000, growth: 0.02 }]
    set('additionalIncome', extra)
  }

  const removeExtraIncome = (id) => {
    set('additionalIncome', (income.additionalIncome ?? []).filter(i => i.id !== id))
  }

  const updateExtraIncome = (id, k, v) => {
    set('additionalIncome', (income.additionalIncome ?? []).map(i => i.id === id ? { ...i, [k]: v } : i))
  }

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="section-header">Your Income</h2>
        <p className="section-sub">Include everything you earn. We'll handle taxes automatically.</p>
      </div>

      {/* Primary salary */}
      <div className="card space-y-5">
        <h3 className="text-sm font-semibold text-slate-300">Primary salary</h3>
        <NumberInput
          label="Gross annual salary"
          value={income.salary}
          onChange={v => { set('salary', v); set('peakSalary', Math.max(v, income.peakSalary ?? 0)) }}
          type="currency"
          idkDefault={defaultSalary}
          idkSource={`Median US salary for age ${profile.currentAge} (Bureau of Labor Statistics)`}
          isIdk={income.idk?.salary}
          onIdkChange={on => { set('idk', { ...income.idk, salary: on }); if (on) set('salary', defaultSalary) }}
          min={0}
          max={5000000}
        />

        <div className="text-xs text-slate-500 bg-slate-800/50 rounded-lg px-3 py-2">
          After taxes, you take home approximately <span className="text-slate-300 font-medium">
            {fmt.currency(income.salary * (1 - (income.salary > 150000 ? 0.35 : income.salary > 80000 ? 0.28 : income.salary > 40000 ? 0.22 : 0.15)))}
          </span> per year ({fmt.currency(income.salary * (1 - 0.28) / 12)}/month estimated)
        </div>

        <NumberInput
          label="Expected annual salary growth"
          value={income.salaryGrowth}
          onChange={v => set('salaryGrowth', v)}
          type="percent"
          min={0}
          max={0.30}
          step={0.01}
          idkDefault={defaultGrowth}
          idkSource="US median salary growth rate across industries (BLS 10-year average)"
          isIdk={income.idk?.salaryGrowth}
          onIdkChange={on => { set('idk', { ...income.idk, salaryGrowth: on }); if (on) set('salaryGrowth', defaultGrowth) }}
        />

        <div className="pt-2 border-t border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Salary at age {Math.min(profile.currentAge + 10, profile.retirementAge ?? 65)}</span>
            <span className="text-slate-400 font-medium">
              {fmt.currency(income.salary * Math.pow(1 + income.salaryGrowth, Math.min(10, (profile.retirementAge ?? 65) - profile.currentAge)))}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
            <span>Peak career salary (lifetime)</span>
            <span className="text-slate-400 font-medium">
              {fmt.currency(income.salary * Math.pow(1 + income.salaryGrowth, Math.max(0, (profile.retirementAge ?? 65) - profile.currentAge)))}
            </span>
          </div>
        </div>
      </div>

      {/* Partner income */}
      {partner && (
        <div className="card space-y-4">
          <h3 className="text-sm font-semibold text-slate-300">Partner's income</h3>
          <NumberInput
            label="Partner's gross annual salary"
            value={partner.salary ?? 0}
            onChange={v => dispatch({ type: 'SET_PARTNER', payload: { ...partner, salary: v } })}
            type="currency"
            idkDefault={DEFAULTS.salaryByAge(partner.age ?? 30)}
            idkSource={`Median salary for age ${partner.age ?? 30}`}
          />
          <NumberInput
            label="Partner's salary growth rate"
            value={partner.salaryGrowth ?? 0.04}
            onChange={v => dispatch({ type: 'SET_PARTNER', payload: { ...partner, salaryGrowth: v } })}
            type="percent"
            min={0} max={0.20}
          />
        </div>
      )}

      {/* Additional income */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-300">Additional income sources</h3>
          <button onClick={addExtraIncome} className="btn-secondary flex items-center gap-1 text-xs">
            <Plus size={13} /> Add
          </button>
        </div>
        {(income.additionalIncome ?? []).length === 0 && (
          <p className="text-xs text-slate-600">Rental income, freelancing, dividends, side business  -  anything that adds to your monthly cash flow.</p>
        )}
        {(income.additionalIncome ?? []).map(item => (
          <div key={item.id} className="bg-slate-800/40 rounded-lg p-3 space-y-3">
            <div className="flex items-center justify-between">
              <select
                value={item.type}
                onChange={e => updateExtraIncome(item.id, 'type', e.target.value)}
                className="input-base text-xs py-1 pr-6 w-auto"
              >
                {INCOME_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
              <button onClick={() => removeExtraIncome(item.id)} className="text-slate-600 hover:text-rose-400 transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="Annual amount"
                value={item.amount}
                onChange={v => updateExtraIncome(item.id, 'amount', v)}
                type="currency"
              />
              <NumberInput
                label="Annual growth"
                value={item.growth}
                onChange={v => updateExtraIncome(item.id, 'growth', v)}
                type="percent"
                min={-0.05} max={0.20}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Total income summary */}
      <div className="card bg-emerald-900/20 border-emerald-800/30">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider font-medium">Total Annual Income</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">
              {fmt.currency((income.salary ?? 0) + (partner?.salary ?? 0) + (income.additionalIncome ?? []).reduce((s, i) => s + i.amount, 0))}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">Per month</div>
            <div className="text-lg font-semibold text-slate-300">
              {fmt.currency(((income.salary ?? 0) + (partner?.salary ?? 0) + (income.additionalIncome ?? []).reduce((s, i) => s + i.amount, 0)) / 12)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
