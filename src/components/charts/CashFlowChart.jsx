import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useApp } from '../../context/AppContext'
import { fmt, estimateTaxRate } from '../../utils/calculations'

export default function CashFlowChart() {
  const { state, computed } = useApp()
  const { afterTax, annualSavings, annualExpenses, projection } = computed
  const { income, savings, profile } = state

  const salary = income?.salary ?? 0
  const grossIncome = salary + (state.partner?.salary ?? 0) + (income?.additionalIncome ?? []).reduce((s, i) => s + i.amount, 0)
  const taxes = grossIncome - afterTax
  const savingsTotal = annualSavings
  const expenses = Math.max(0, afterTax - savingsTotal)
  const savingsRate = savings?.savingsRate ?? 0.15

  const waterfallData = [
    { name: 'Gross Income', value: grossIncome, fill: '#10b981', cumulative: grossIncome },
    { name: 'Taxes & FICA', value: -taxes, fill: '#ef4444', cumulative: grossIncome - taxes },
    { name: 'Take-home', value: 0, fill: 'transparent', cumulative: afterTax, isMarker: true },
    { name: 'Savings & Invest', value: -savingsTotal, fill: '#3b82f6', cumulative: afterTax - savingsTotal },
    { name: 'Living Expenses', value: -(expenses), fill: '#f59e0b', cumulative: 0 },
  ].filter(d => Math.abs(d.value) > 100 || d.isMarker)

  const expenseBreakdown = [
    { category: 'Housing', pct: 0.30, color: '#f59e0b' },
    { category: 'Food', pct: 0.13, color: '#f97316' },
    { category: 'Transport', pct: 0.14, color: '#ef4444' },
    { category: 'Healthcare', pct: 0.08, color: '#ec4899' },
    { category: 'Entertainment', pct: 0.08, color: '#8b5cf6' },
    { category: 'Other', pct: 0.27, color: '#64748b' },
  ]

  return (
    <div className="card space-y-5">
      <div>
        <h2 className="text-base font-semibold text-slate-200">Annual Cash Flow</h2>
        <p className="text-xs text-slate-500 mt-0.5">Where every dollar of your income goes</p>
      </div>

      {/* Simple visual cash flow breakdown */}
      <div className="space-y-2">
        {[
          { label: 'Gross Income', value: grossIncome, color: 'bg-emerald-500', sign: '+' },
          { label: 'Taxes & FICA (~' + Math.round(estimateTaxRate(grossIncome) * 100) + '%)', value: -taxes, color: 'bg-rose-500', sign: '-' },
          { label: 'Savings & Investments (' + Math.round(savingsRate * 100) + '%)', value: -savingsTotal, color: 'bg-blue-500', sign: '-' },
          { label: 'Living Expenses', value: -expenses, color: 'bg-amber-500', sign: '-' },
        ].map(item => {
          const pct = Math.abs(item.value) / grossIncome
          return (
            <div key={item.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">{item.sign} {item.label}</span>
                <span className={`font-medium ${item.sign === '+' ? 'text-emerald-400' : 'text-slate-300'}`}>
                  {item.sign}{fmt.currency(Math.abs(item.value), true)}
                </span>
              </div>
              <div className="progress-bar">
                <div className={`${item.color} h-full rounded-full transition-all duration-500`} style={{ width: `${Math.round(pct * 100)}%` }} />
              </div>
              <div className="text-xs text-slate-600 mt-0.5">{Math.round(pct * 100)}% of gross</div>
            </div>
          )
        })}
      </div>

      {/* Monthly breakdown */}
      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800">
        <div className="bg-slate-800/40 rounded-lg p-3">
          <div className="text-xs text-slate-500">Monthly take-home</div>
          <div className="text-lg font-bold text-slate-200 mt-1">{fmt.currency(afterTax / 12)}</div>
        </div>
        <div className="bg-slate-800/40 rounded-lg p-3">
          <div className="text-xs text-slate-500">Monthly saved</div>
          <div className="text-lg font-bold text-emerald-400 mt-1">{fmt.currency(savingsTotal / 12)}</div>
        </div>
        <div className="bg-slate-800/40 rounded-lg p-3">
          <div className="text-xs text-slate-500">Monthly expenses</div>
          <div className="text-lg font-bold text-amber-400 mt-1">{fmt.currency(expenses / 12)}</div>
        </div>
        <div className="bg-slate-800/40 rounded-lg p-3">
          <div className="text-xs text-slate-500">Taxes paid/yr</div>
          <div className="text-lg font-bold text-rose-400 mt-1">{fmt.currency(taxes, true)}</div>
        </div>
      </div>

      {/* Expense category breakdown (estimated) */}
      <div className="pt-3 border-t border-slate-800">
        <div className="text-xs text-slate-500 mb-2 uppercase tracking-wider font-medium">Estimated expense breakdown</div>
        <div className="space-y-1.5">
          {expenseBreakdown.map(e => (
            <div key={e.category} className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: e.color }} />
              <div className="flex-1 flex items-center gap-2">
                <span className="text-xs text-slate-400 w-24">{e.category}</span>
                <div className="flex-1 h-1.5 rounded-full bg-slate-800">
                  <div className="h-full rounded-full" style={{ width: `${Math.round(e.pct * 100)}%`, background: e.color }} />
                </div>
                <span className="text-xs text-slate-500 w-16 text-right">{fmt.currency(expenses * e.pct, true)}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-700 mt-2">Estimated averages  -  your actual allocation may differ significantly.</p>
      </div>
    </div>
  )
}
