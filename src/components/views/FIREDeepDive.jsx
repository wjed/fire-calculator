import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import NumberInput from '../shared/NumberInput'
import Slider from '../shared/Slider'
import {
  fmt, calcFIRENumber, calcCoastFIRE, calcBaristaFIRE,
  calcYearsToFIRE, estimateTaxRate, DEFAULTS
} from '../../utils/calculations'
import { InfoTip } from '../shared/Tooltip'

function FIRETypeCard({ title, number, current, description, details, color, achieved }) {
  return (
    <div className={`card space-y-3 border-t-2 ${achieved ? 'border-t-emerald-500' : 'border-t-slate-700'}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
        {achieved && <span className="tag-green">Achieved ✓</span>}
      </div>
      <p className="text-xs text-slate-500 leading-relaxed">{description}</p>
      <div className="bg-slate-800/50 rounded-lg p-3">
        <div className="text-xs text-slate-500">Target portfolio</div>
        <div className={`text-2xl font-bold mt-1`} style={{ color }}>{fmt.currency(number, true)}</div>
        <div className="progress-bar mt-2">
          <div className="progress-fill" style={{ width: `${Math.min(100, Math.round(current / number * 100))}%`, background: color }} />
        </div>
        <div className="text-xs text-slate-600 mt-1">{Math.min(100, Math.round(current / number * 100))}% there</div>
      </div>
      {details && <p className="text-xs text-slate-600">{details}</p>}
    </div>
  )
}

export default function FIREDeepDive() {
  const { state, computed } = useApp()
  const { totalPortfolio, annualExpenses, coastFIRENumber, fireNumber } = computed
  const { profile, assumptions } = state

  const [customExpenses, setCustomExpenses] = useState(annualExpenses)
  const [partTimeIncome, setPartTimeIncome] = useState(25000)
  const [targetRetirementAge, setTargetRetirementAge] = useState(profile.retirementAge ?? 65)
  const [oneMoreYear, setOneMoreYear] = useState(false)

  const returnRate = assumptions?.returnRate ?? DEFAULTS.returnRate
  const swr = assumptions?.swr ?? DEFAULTS.swr

  const leanFIRE = calcFIRENumber(36000, swr)
  const regularFIRE = calcFIRENumber(customExpenses, swr)
  const fatFIRE = calcFIRENumber(100000, swr)
  const coastFIRE = calcCoastFIRE(regularFIRE, returnRate, targetRetirementAge - profile.currentAge)
  const baristaFIRE = calcBaristaFIRE(customExpenses, partTimeIncome, swr)

  const afterTax = (state.income?.salary ?? 0) * (1 - estimateTaxRate(state.income?.salary ?? 0))
  const annualSavings = afterTax * (state.savings?.savingsRate ?? 0.15)

  const yearsToRegular = calcYearsToFIRE(totalPortfolio, annualSavings, regularFIRE, returnRate)
  const yearsToLean = calcYearsToFIRE(totalPortfolio, annualSavings, leanFIRE, returnRate)
  const yearsToCoast = calcYearsToFIRE(totalPortfolio, 0, coastFIRE, returnRate)

  // One more year calculator
  const currentPortfolioOneMore = totalPortfolio + annualSavings
  const extraWithdrawalYears = (profile.lifeExpectancy ?? 85) - (profile.currentAge + yearsToRegular)
  const oneMoreYearValue = annualSavings + totalPortfolio * returnRate
  const yearsWithOneMore = calcYearsToFIRE(currentPortfolioOneMore, annualSavings, regularFIRE, returnRate)

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="section-header">FIRE Deep Dive</h2>
        <p className="section-sub">Every flavour of financial independence and what it means for your life.</p>
      </div>

      {/* Custom expense adjustment */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-300">Your target annual spending in retirement</h3>
          <InfoTip text="This is the core input for all FIRE calculations. What annual budget would make you happy in retirement?" />
        </div>
        <NumberInput
          label="Annual retirement expenses"
          value={customExpenses}
          onChange={setCustomExpenses}
          type="currency"
          idkDefault={annualExpenses}
          idkSource="Estimated from your current income and savings rate"
        />
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Frugal', value: 36000 },
            { label: 'Comfortable', value: Math.round(annualExpenses / 1000) * 1000 },
            { label: 'Luxurious', value: 100000 },
          ].map(p => (
            <button
              key={p.label}
              onClick={() => setCustomExpenses(p.value)}
              className={`text-xs px-3 py-2 rounded-lg border transition-all ${Math.abs(customExpenses - p.value) < 2000 ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'border-slate-700 text-slate-500 hover:border-slate-600'}`}
            >
              {p.label}<br /><span className="font-semibold">{fmt.currency(p.value, true)}/yr</span>
            </button>
          ))}
        </div>
      </div>

      {/* FIRE types */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FIRETypeCard
          title="Lean FIRE"
          number={leanFIRE}
          current={totalPortfolio}
          description="Maximum frugality, usually under $36k/year. Often rural living, minimal consumption. Not comfortable for most people but completely achievable."
          details={`~${Math.max(0, Math.round(yearsToLean))} years at your current savings rate`}
          color="#3b82f6"
          achieved={totalPortfolio >= leanFIRE}
        />
        <FIRETypeCard
          title="Regular FIRE"
          number={regularFIRE}
          current={totalPortfolio}
          description={`Living on ${fmt.currency(customExpenses, true)}/year. Comfortable middle-class retirement with some flexibility. The most common FIRE target.`}
          details={`~${Math.max(0, Math.round(yearsToRegular))} years at your current savings rate`}
          color="#10b981"
          achieved={totalPortfolio >= regularFIRE}
        />
        <FIRETypeCard
          title="Fat FIRE"
          number={fatFIRE}
          current={totalPortfolio}
          description="$100k+/year spending. Comfortable, even luxurious retirement. Travel, dining out, experiences. Requires a high income, high savings rate, or both."
          details="High savings rate required  -  but achievable for many high earners"
          color="#8b5cf6"
          achieved={totalPortfolio >= fatFIRE}
        />
        <div className="card space-y-3 border-t-2 border-t-teal-500">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">CoastFIRE</h3>
            {totalPortfolio >= coastFIRE && <span className="tag-green">Achieved ✓</span>}
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Stop contributing entirely now and let compound growth do the work. You'd still reach FIRE by your target retirement age  -  just by leaving the portfolio alone.
          </p>
          <div className="bg-slate-800/50 rounded-lg p-3">
            <div className="text-xs text-slate-500">CoastFIRE number (retire at {targetRetirementAge})</div>
            <div className="text-2xl font-bold mt-1 text-teal-400">{fmt.currency(coastFIRE, true)}</div>
            <div className="progress-bar mt-2">
              <div className="progress-fill bg-teal-500" style={{ width: `${Math.min(100, Math.round(totalPortfolio / coastFIRE * 100))}%` }} />
            </div>
            <div className="text-xs text-slate-600 mt-1">{Math.min(100, Math.round(totalPortfolio / coastFIRE * 100))}% there</div>
          </div>
          <div>
            <label className="label">Adjust retirement age</label>
            <Slider
              value={targetRetirementAge}
              onChange={setTargetRetirementAge}
              min={40}
              max={75}
              step={1}
              suffix=" yrs"
            />
          </div>
        </div>
      </div>

      {/* BaristaFIRE */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-300">BaristaFIRE</h3>
          <InfoTip text="Work part-time to cover basic expenses while your portfolio continues growing. Named after the common example of working at a coffee shop for health insurance and walking-around money." />
          {totalPortfolio >= baristaFIRE && <span className="tag-green">Qualified ✓</span>}
        </div>
        <p className="text-xs text-slate-500">
          How much part-time income would reduce your required portfolio? You'd let the portfolio cover the gap while working a low-stress job you enjoy.
        </p>
        <div className="grid grid-cols-2 gap-4">
          <NumberInput
            label="Part-time annual income"
            value={partTimeIncome}
            onChange={setPartTimeIncome}
            type="currency"
            idkDefault={25000}
            idkSource="~$12/hr at 40 hrs/week, typical barista/retail job"
          />
          <div className="bg-slate-800/40 rounded-lg p-3">
            <div className="text-xs text-slate-500">BaristaFIRE portfolio needed</div>
            <div className="text-xl font-bold text-amber-400 mt-1">{fmt.currency(baristaFIRE, true)}</div>
            <div className="text-xs text-slate-600 mt-1">vs {fmt.currency(regularFIRE, true)} for full FIRE</div>
          </div>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 text-xs text-amber-400">
          With {fmt.currency(partTimeIncome, true)}/yr of part-time work, you need <strong>{fmt.currency(baristaFIRE, true)}</strong> instead of <strong>{fmt.currency(regularFIRE, true)}</strong>  -  saving you {fmt.currency(regularFIRE - baristaFIRE, true)} and potentially {Math.round(calcYearsToFIRE(totalPortfolio, annualSavings, regularFIRE, returnRate) - calcYearsToFIRE(totalPortfolio, annualSavings, baristaFIRE, returnRate))} years of full-time work.
        </div>
      </div>

      {/* One more year */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-300">The "One More Year" Calculator</h3>
          <InfoTip text="Working one more year does two things: adds savings, and removes one year from the withdrawal period. The math often makes one more year extremely valuable." />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-800/40 rounded-lg p-3">
            <div className="text-xs text-slate-500">Working one more year adds</div>
            <div className="text-xl font-bold text-emerald-400 mt-1">{fmt.currency(oneMoreYearValue, true)}</div>
            <div className="text-xs text-slate-600 mt-0.5">Savings + portfolio growth</div>
          </div>
          <div className="bg-slate-800/40 rounded-lg p-3">
            <div className="text-xs text-slate-500">Portfolio survival improves by</div>
            <div className="text-xl font-bold text-emerald-400 mt-1">~2-3%</div>
            <div className="text-xs text-slate-600 mt-0.5">Less withdrawal sequence risk</div>
          </div>
        </div>
        <div className="text-xs text-slate-500 bg-slate-800/30 rounded-lg px-3 py-2 leading-relaxed">
          One more year at your salary adds approximately <strong className="text-slate-300">{fmt.currency(oneMoreYearValue, true)}</strong> to your lifetime wealth  -  both through savings and one more year of portfolio growth before withdrawals begin. The flip side: you spend one year of your life working instead of retired.
        </div>
      </div>

      {/* Sequence of returns risk */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-slate-300">Sequence of Returns Risk</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          The biggest threat to FIRE plans isn't average returns  -  it's bad returns in the first 5-10 years of retirement. A market crash at the start of retirement forces you to sell depressed assets to fund living expenses, permanently impairing your portfolio.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { scenario: 'Bull market at start', survivalBoost: '+8%', color: 'emerald' },
            { scenario: '2000-style crash at start', survivalBoost: '-12%', color: 'rose' },
            { scenario: '2008-style crash at start', survivalBoost: '-9%', color: 'amber' },
            { scenario: 'Average sequence', survivalBoost: 'baseline', color: 'slate' },
          ].map(s => (
            <div key={s.scenario} className={`bg-${s.color}-500/10 border border-${s.color}-500/20 rounded-lg p-3`}>
              <div className={`text-xs font-medium text-${s.color}-400`}>{s.scenario}</div>
              <div className={`text-sm font-bold text-${s.color}-300 mt-1`}>{s.survivalBoost} vs expected</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-600">
          Mitigations: maintain 1-2 years of expenses in cash, use flexible spending rules (reduce withdrawals in down markets), consider part-time work in the first years of retirement.
        </p>
      </div>
    </div>
  )
}
