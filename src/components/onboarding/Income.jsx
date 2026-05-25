import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import NumberInput from '../shared/NumberInput'
import Slider from '../shared/Slider'
import { DEFAULTS, fmt } from '../../utils/calculations'
import {
  Plus, Trash2, TrendingUp, Briefcase, BarChart2, CreditCard,
  ChevronDown, ChevronUp, Building2, X,
} from 'lucide-react'

// ─── helpers ────────────────────────────────────────────────────────────────

const RELIABILITY_OPTS = [
  { id: 'guaranteed', label: 'Guaranteed', sub: '100% counted', mult: 1.0 },
  { id: 'target',     label: 'Target',     sub: '~85% counted', mult: 0.85 },
  { id: 'stretch',    label: 'Stretch',    sub: '~60% counted', mult: 0.60 },
]

const VESTING_PRESETS = [
  { label: '4yr / 1yr cliff',  vestYears: 4, cliffYears: 1 },
  { label: '3yr / 1yr cliff',  vestYears: 3, cliffYears: 1 },
  { label: '4yr / no cliff',   vestYears: 4, cliffYears: 0 },
  { label: '2yr / 6mo cliff',  vestYears: 2, cliffYears: 0.5 },
]

const EXTRA_INCOME_TYPES = [
  { id: 'rental',    label: 'Rental Income' },
  { id: 'freelance', label: 'Freelance / Side Business' },
  { id: 'dividends', label: 'Dividends / Interest' },
  { id: 'pension',   label: 'Pension / Annuity' },
  { id: 'other',     label: 'Other' },
]

function compValues(income) {
  const base = income.salary ?? 0
  const bonusTarget = base * (income.bonusPct ?? 0)
  const bonusMult = income.bonusReliability === 'guaranteed' ? 1.0
    : income.bonusReliability === 'stretch' ? 0.60 : 0.85
  const bonus = income.bonusEnabled ? bonusTarget * bonusMult : 0
  const rsu   = income.rsuEnabled ? (income.rsuAnnualGrant ?? 0) : 0
  const espp  = income.esppEnabled
    ? base * (income.esppContributionPct ?? 0.10) * (income.esppDiscount ?? 0.15)
    : 0
  const optionPaperValue = income.optionsEnabled
    ? Math.max(0, (income.optionCurrentFMV ?? 0) - (income.optionStrikePrice ?? 0))
      * (income.optionTotalShares ?? 0)
    : 0
  const optionVestedValue = optionPaperValue * (income.optionVestedPct ?? 0)
  const total = base + bonus + rsu + espp
  return { base, bonusTarget, bonus, rsu, espp, optionPaperValue, optionVestedValue, total }
}

function ToggleSwitch({ on, onChange }) {
  return (
    <button
      onClick={onChange}
      className={`relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors ${on ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}
    >
      <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transform transition-transform ${on ? 'translate-x-4' : 'translate-x-0.5'}`} />
    </button>
  )
}

// ─── Comp section shell ──────────────────────────────────────────────────────
function CompSection({ enabled, onEnable, onDisable, label, icon: Icon, iconClass, borderClass, bgClass, badge, open, onToggle, children }) {
  if (!enabled) return null
  return (
    <div className={`rounded-xl border overflow-hidden ${borderClass} ${bgClass}`}>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon size={14} className={iconClass} />
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{label}</span>
          {badge && <span>{badge}</span>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={onToggle} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
          <button onClick={onDisable} className="text-slate-400 hover:text-rose-500 transition-colors p-0.5">
            <X size={13} />
          </button>
        </div>
      </div>
      {open && (
        <div className={`px-4 pb-4 pt-3 border-t space-y-4 ${borderClass}/40`}>
          {children}
        </div>
      )}
    </div>
  )
}

// ─── Main component ──────────────────────────────────────────────────────────
export default function Income() {
  const { state, dispatch } = useApp()
  const { income, profile, partner } = state
  const [open, setOpen] = useState({})
  const [partnerEquity, setPartnerEquity] = useState(false)

  const set = (k, v) => dispatch({ type: 'SET_INCOME', payload: { [k]: v } })
  const toggle = (key) => setOpen(p => ({ ...p, [key]: !p[key] }))

  function enable(key, defaults = {}) {
    set(`${key}Enabled`, true)
    Object.entries(defaults).forEach(([k, v]) => { if (!income[k]) set(k, v) })
    setOpen(p => ({ ...p, [key]: true }))
  }
  function disable(key) {
    set(`${key}Enabled`, false)
    setOpen(p => ({ ...p, [key]: false }))
  }

  const { base, bonusTarget, bonus, rsu, espp, optionPaperValue, optionVestedValue, total } = compValues(income)
  const safeTotal = Math.max(total, 1)

  const defaultSalary = DEFAULTS.salaryByAge(profile.currentAge)
  const approxTax = total > 300000 ? 0.38 : total > 180000 ? 0.33 : total > 100000 ? 0.28 : total > 50000 ? 0.22 : 0.15
  const takeHome = total * (1 - approxTax)

  const addExtra = () => set('additionalIncome', [
    ...(income.additionalIncome ?? []),
    { id: Date.now(), type: 'other', label: 'Side income', amount: 12000, growth: 0.02 },
  ])
  const removeExtra = (id) => set('additionalIncome', (income.additionalIncome ?? []).filter(i => i.id !== id))
  const updateExtra = (id, k, v) => set('additionalIncome', (income.additionalIncome ?? []).map(i => i.id === id ? { ...i, [k]: v } : i))

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="section-header">Total Compensation</h2>
        <p className="section-sub">Break down every comp component - this is what actually drives your FIRE timeline.</p>
      </div>

      {/* ── Base Salary ── */}
      <div className="card space-y-5">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
          Base Salary
        </h3>
        <NumberInput
          label="Gross annual base salary"
          value={income.salary}
          onChange={v => { set('salary', v); set('peakSalary', Math.max(v, income.peakSalary ?? 0)) }}
          type="currency"
          idkDefault={defaultSalary}
          idkSource={`Median US salary for age ${profile.currentAge} (Bureau of Labor Statistics)`}
          isIdk={income.idk?.salary}
          onIdkChange={on => { set('idk', { ...income.idk, salary: on }); if (on) set('salary', defaultSalary) }}
          min={0} max={5000000}
        />
        <NumberInput
          label="Expected annual salary growth"
          value={income.salaryGrowth}
          onChange={v => set('salaryGrowth', v)}
          type="percent" min={0} max={0.30} step={0.01}
          idkDefault={DEFAULTS.salaryGrowth}
          idkSource="US median salary growth rate (BLS 10-year average)"
          isIdk={income.idk?.salaryGrowth}
          onIdkChange={on => { set('idk', { ...income.idk, salaryGrowth: on }); if (on) set('salaryGrowth', DEFAULTS.salaryGrowth) }}
        />
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <div className="text-slate-500">Salary in 10 yrs</div>
            <div className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
              {fmt.currency(income.salary * Math.pow(1 + income.salaryGrowth, Math.min(10, (profile.retirementAge ?? 65) - profile.currentAge)))}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Peak career salary</div>
            <div className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
              {fmt.currency(income.salary * Math.pow(1 + income.salaryGrowth, Math.max(0, (profile.retirementAge ?? 65) - profile.currentAge)))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Comp Components ── */}
      <div className="card space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Additional Compensation Components</h3>
          <p className="text-xs text-slate-400 mt-0.5">Add any that apply to your package</p>
        </div>

        {/* Add buttons */}
        <div className="flex flex-wrap gap-2 pb-1">
          {!income.bonusEnabled && (
            <button onClick={() => enable('bonus', { bonusPct: 0.10, bonusReliability: 'target' })}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-dashed border-amber-400/40 text-amber-600 dark:text-amber-500 hover:bg-amber-500/10 transition-all">
              <Plus size={12} /> Annual Bonus
            </button>
          )}
          {!income.rsuEnabled && (
            <button onClick={() => enable('rsu', { rsuAnnualGrant: 50000, rsuVestYears: 4, rsuCliffYears: 1 })}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-dashed border-violet-400/40 text-violet-600 dark:text-violet-400 hover:bg-violet-500/10 transition-all">
              <Plus size={12} /> RSU / Equity
            </button>
          )}
          {!income.optionsEnabled && (
            <button onClick={() => enable('options', { optionType: 'iso', optionTotalShares: 10000, optionStrikePrice: 10, optionCurrentFMV: 15, optionVestedPct: 0.25, optionVestYears: 4 })}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-dashed border-blue-400/40 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 transition-all">
              <Plus size={12} /> Options (ISO/NSO)
            </button>
          )}
          {!income.esppEnabled && (
            <button onClick={() => enable('espp', { esppContributionPct: 0.10, esppDiscount: 0.15 })}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-dashed border-teal-400/40 text-teal-600 dark:text-teal-400 hover:bg-teal-500/10 transition-all">
              <Plus size={12} /> ESPP
            </button>
          )}
        </div>

        {/* ── Annual Bonus ── */}
        <CompSection
          enabled={income.bonusEnabled}
          onDisable={() => disable('bonus')}
          label="Annual Bonus"
          icon={TrendingUp}
          iconClass="text-amber-500"
          borderClass="border-amber-200 dark:border-amber-900/40"
          bgClass="bg-amber-50/50 dark:bg-amber-900/10"
          badge={bonus > 0 && <span className="tag-amber">{fmt.currency(bonus)} expected</span>}
          open={open.bonus}
          onToggle={() => toggle('bonus')}
        >
          <NumberInput
            label="Target bonus — % of base salary"
            value={income.bonusPct ?? 0.10}
            onChange={v => set('bonusPct', v)}
            type="percent" min={0} max={2.0} step={0.01}
          />
          <div>
            <div className="label mb-2">How reliable is this bonus?</div>
            <div className="grid grid-cols-3 gap-2">
              {RELIABILITY_OPTS.map(r => {
                const active = (income.bonusReliability ?? 'target') === r.id
                const colorMap = { guaranteed: 'emerald', target: 'amber', stretch: 'rose' }
                const c = colorMap[r.id]
                return (
                  <button key={r.id} onClick={() => set('bonusReliability', r.id)}
                    className={`rounded-lg py-2 px-2 text-xs text-center border transition-all ${
                      active
                        ? c === 'emerald' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : c === 'amber' ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                          : 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-400'
                        : 'border-slate-300 dark:border-slate-700 text-slate-500 hover:border-slate-400'
                    }`}>
                    <div className="font-semibold">{r.label}</div>
                    <div className="opacity-60 mt-0.5">{r.sub}</div>
                  </button>
                )
              })}
            </div>
          </div>
          <div className="text-xs bg-white/60 dark:bg-slate-800/50 rounded-lg px-3 py-2 text-slate-500">
            Target: <strong className="text-slate-700 dark:text-slate-300">{fmt.currency(bonusTarget)}</strong>
            {' '}&rarr; Risk-adjusted: <strong className="text-amber-600 dark:text-amber-400">{fmt.currency(bonus)}</strong>
          </div>
        </CompSection>

        {/* ── RSU / Equity ── */}
        <CompSection
          enabled={income.rsuEnabled}
          onDisable={() => disable('rsu')}
          label="RSU / Equity Grants"
          icon={Briefcase}
          iconClass="text-violet-500"
          borderClass="border-violet-200 dark:border-violet-900/40"
          bgClass="bg-violet-50/50 dark:bg-violet-900/10"
          badge={rsu > 0 && <span className="tag-violet">{fmt.currency(rsu)}/yr vesting</span>}
          open={open.rsu}
          onToggle={() => toggle('rsu')}
        >
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Annual grant value (in $)"
              value={income.rsuAnnualGrant ?? 0}
              onChange={v => set('rsuAnnualGrant', v)}
              type="currency"
            />
            <NumberInput
              label="Current unvested RSU value"
              value={income.rsuCurrentUnvested ?? 0}
              onChange={v => set('rsuCurrentUnvested', v)}
              type="currency"
            />
          </div>
          <div>
            <div className="label mb-2">Vesting schedule</div>
            <div className="grid grid-cols-2 gap-2">
              {VESTING_PRESETS.map(p => {
                const active = (income.rsuVestYears ?? 4) === p.vestYears && (income.rsuCliffYears ?? 1) === p.cliffYears
                return (
                  <button key={p.label}
                    onClick={() => { set('rsuVestYears', p.vestYears); set('rsuCliffYears', p.cliffYears) }}
                    className={`text-left rounded-lg py-2 px-3 text-xs border transition-all ${
                      active ? 'border-violet-500 bg-violet-500/10 text-violet-700 dark:text-violet-400' : 'border-slate-300 dark:border-slate-700 text-slate-500 hover:border-slate-400'
                    }`}>
                    {p.label}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="text-xs bg-white/60 dark:bg-slate-800/50 rounded-lg px-3 py-2 text-slate-500">
            Annual vesting: <strong className="text-violet-600 dark:text-violet-400">{fmt.currency(rsu)}</strong>
            {' '}(monthly: {fmt.currency(rsu / 12)}). Taxed as ordinary income at vest. Unvested balance tracked as an asset.
          </div>
        </CompSection>

        {/* ── Stock Options ── */}
        <CompSection
          enabled={income.optionsEnabled}
          onDisable={() => disable('options')}
          label="Stock Options"
          icon={BarChart2}
          iconClass="text-blue-500"
          borderClass="border-blue-200 dark:border-blue-900/40"
          bgClass="bg-blue-50/50 dark:bg-blue-900/10"
          badge={optionPaperValue > 0 && <span className="tag-blue">{fmt.currency(optionPaperValue)} paper value</span>}
          open={open.options}
          onToggle={() => toggle('options')}
        >
          {/* Option type */}
          <div>
            <div className="label mb-2">Option type</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'iso', label: 'ISO', sub: 'Incentive Stock Options — preferential AMT tax treatment, qualifying disposition = LTCG rates' },
                { id: 'nso', label: 'NSO / NQSO', sub: 'Non-qualified — spread at exercise taxed as ordinary income (W2)' },
              ].map(t => (
                <button key={t.id} onClick={() => set('optionType', t.id)}
                  className={`text-left rounded-lg py-2 px-3 text-xs border transition-all ${
                    (income.optionType ?? 'iso') === t.id
                      ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-400'
                      : 'border-slate-300 dark:border-slate-700 text-slate-500 hover:border-slate-400'
                  }`}>
                  <div className="font-semibold">{t.label}</div>
                  <div className="opacity-60 mt-0.5 leading-relaxed">{t.sub}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Total shares granted</label>
              <input
                type="number" min={0}
                value={income.optionTotalShares ?? 0}
                onChange={e => set('optionTotalShares', +e.target.value)}
                className="input-base mt-1"
              />
            </div>
            <NumberInput
              label="Strike price / share"
              value={income.optionStrikePrice ?? 0}
              onChange={v => set('optionStrikePrice', v)}
              type="currency"
            />
            <NumberInput
              label="Current FMV / share"
              value={income.optionCurrentFMV ?? 0}
              onChange={v => set('optionCurrentFMV', v)}
              type="currency"
            />
            <NumberInput
              label="Currently vested %"
              value={income.optionVestedPct ?? 0.25}
              onChange={v => set('optionVestedPct', v)}
              type="percent" min={0} max={1}
            />
          </div>

          <div className="label mb-2">Vesting schedule</div>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {VESTING_PRESETS.map(p => {
              const active = (income.optionVestYears ?? 4) === p.vestYears && (income.rsuCliffYears ?? 1) === p.cliffYears
              return (
                <button key={p.label}
                  onClick={() => { set('optionVestYears', p.vestYears); set('optionCliffYears', p.cliffYears) }}
                  className={`text-left rounded-lg py-2 px-3 text-xs border transition-all ${
                    active ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-400' : 'border-slate-300 dark:border-slate-700 text-slate-500 hover:border-slate-400'
                  }`}>
                  {p.label}
                </button>
              )
            })}
          </div>

          {/* Options summary */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { label: 'Total paper value', value: fmt.currency(optionPaperValue), class: 'text-slate-700 dark:text-slate-300' },
              { label: 'Vested value', value: fmt.currency(optionVestedValue), class: 'text-blue-600 dark:text-blue-400' },
              { label: 'Exercise cost', value: fmt.currency((income.optionStrikePrice ?? 0) * (income.optionTotalShares ?? 0) * (income.optionVestedPct ?? 0)), class: 'text-rose-600 dark:text-rose-400' },
            ].map(s => (
              <div key={s.label} className="bg-white/60 dark:bg-slate-800/50 rounded-lg p-2">
                <div className="text-slate-500">{s.label}</div>
                <div className={`font-semibold mt-0.5 ${s.class}`}>{s.value}</div>
              </div>
            ))}
          </div>
          {income.optionType === 'iso' && (
            <p className="text-xs text-blue-700 dark:text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2">
              ISO qualifying disposition: hold 2+ years from grant date AND 1+ year from exercise. Spread then qualifies for LTCG rates instead of ordinary income. Watch out for AMT on the spread at exercise.
            </p>
          )}
          {income.optionType === 'nso' && (
            <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
              NSO: the spread (FMV - strike) at exercise is W2 income, subject to ordinary income tax + payroll taxes. Plan exercise timing carefully relative to your marginal rate.
            </p>
          )}
        </CompSection>

        {/* ── ESPP ── */}
        <CompSection
          enabled={income.esppEnabled}
          onDisable={() => disable('espp')}
          label="ESPP"
          icon={CreditCard}
          iconClass="text-teal-500"
          borderClass="border-teal-200 dark:border-teal-900/40"
          bgClass="bg-teal-50/50 dark:bg-teal-900/10"
          badge={espp > 0 && <span className="tag-teal">{fmt.currency(espp)}/yr guaranteed profit</span>}
          open={open.espp}
          onToggle={() => toggle('espp')}
        >
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Contribution (% of salary, max 15%)"
              value={income.esppContributionPct ?? 0.10}
              onChange={v => set('esppContributionPct', Math.min(0.15, v))}
              type="percent" min={0.01} max={0.15}
              idkDefault={0.10}
              idkSource="IRS cap is 15% of salary, $25,000/year max"
            />
            <NumberInput
              label="Purchase discount %"
              value={income.esppDiscount ?? 0.15}
              onChange={v => set('esppDiscount', Math.min(0.15, v))}
              type="percent" min={0.05} max={0.15}
              idkDefault={0.15}
              idkSource="Most ESPPs offer the IRS maximum of 15% discount"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-white/60 dark:bg-slate-800/50 rounded-lg p-3">
              <div className="text-slate-500">Annual contribution</div>
              <div className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                {fmt.currency(income.salary * (income.esppContributionPct ?? 0.10))}
              </div>
            </div>
            <div className="bg-white/60 dark:bg-slate-800/50 rounded-lg p-3">
              <div className="text-slate-500">Guaranteed annual profit</div>
              <div className="font-semibold text-teal-600 dark:text-teal-400 mt-0.5">
                {fmt.currency(espp)}
                {' '}<span className="text-slate-400 font-normal">
                  ({Math.round((income.esppDiscount ?? 0.15) / (1 - (income.esppDiscount ?? 0.15)) * 100)}% instant return)
                </span>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Selling immediately after purchase locks in the discount profit.
            Holding longer may qualify for LTCG rates on additional appreciation.
          </p>
        </CompSection>

        {!income.bonusEnabled && !income.rsuEnabled && !income.optionsEnabled && !income.esppEnabled && (
          <p className="text-xs text-slate-400 dark:text-slate-500 italic text-center py-2">
            No comp components added yet. Most tech / finance packages include a mix of the above.
          </p>
        )}
      </div>

      {/* ── Self-Employment ── */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Building2 size={14} className="text-orange-500" />
              Self-Employment / 1099 Income
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Business revenue, consulting, freelance net income</p>
          </div>
          <ToggleSwitch on={income.selfEmployed} onChange={() => set('selfEmployed', !income.selfEmployed)} />
        </div>
        {income.selfEmployed && (
          <div className="space-y-3">
            <NumberInput
              label="Net annual profit (revenue minus business expenses)"
              value={income.selfEmployedNet ?? 0}
              onChange={v => set('selfEmployedNet', v)}
              type="currency"
            />
            <div className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/40 rounded-lg px-3 py-2.5 space-y-1">
              <div>SE tax (~15.3% Social Security + Medicare): <strong className="text-rose-600 dark:text-rose-400">-{fmt.currency((income.selfEmployedNet ?? 0) * 0.153)}</strong></div>
              <div>Estimated take-home after all taxes: <strong className="text-slate-700 dark:text-slate-300">{fmt.currency((income.selfEmployedNet ?? 0) * 0.72)}</strong></div>
              <div className="text-slate-400">Note: contribute to a Solo 401(k) or SEP-IRA to shelter up to 25% of net self-employment income.</div>
            </div>
          </div>
        )}
      </div>

      {/* ── Partner Income ── */}
      {partner && (
        <div className="card space-y-4">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Partner's Income</h3>
          <NumberInput
            label="Partner's gross annual base salary"
            value={partner.salary ?? 0}
            onChange={v => dispatch({ type: 'SET_PARTNER', payload: { ...partner, salary: v } })}
            type="currency"
            idkDefault={DEFAULTS.salaryByAge(partner.age ?? 30)}
            idkSource={`Median salary for age ${partner.age ?? 30}`}
          />
          <NumberInput
            label="Partner's annual salary growth"
            value={partner.salaryGrowth ?? 0.04}
            onChange={v => dispatch({ type: 'SET_PARTNER', payload: { ...partner, salaryGrowth: v } })}
            type="percent" min={0} max={0.20}
          />
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-slate-500">Partner has equity / bonus compensation?</span>
            <button onClick={() => setPartnerEquity(!partnerEquity)}
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline">
              {partnerEquity ? 'Collapse' : '+ Add equity / bonus'}
            </button>
          </div>
          {partnerEquity && (
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <NumberInput
                label="Target bonus (% of base)"
                value={partner.bonusPct ?? 0}
                onChange={v => dispatch({ type: 'SET_PARTNER', payload: { ...partner, bonusPct: v } })}
                type="percent" min={0} max={2.0}
              />
              <NumberInput
                label="Annual RSU grant value"
                value={partner.rsuAnnualGrant ?? 0}
                onChange={v => dispatch({ type: 'SET_PARTNER', payload: { ...partner, rsuAnnualGrant: v } })}
                type="currency"
              />
            </div>
          )}
        </div>
      )}

      {/* ── Other Income ── */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Other Income Sources</h3>
            <p className="text-xs text-slate-400 mt-0.5">Rental, dividends, freelance, pension, etc.</p>
          </div>
          <button onClick={addExtra} className="btn-secondary flex items-center gap-1 text-xs">
            <Plus size={13} /> Add
          </button>
        </div>
        {(income.additionalIncome ?? []).length === 0 && (
          <p className="text-xs text-slate-400 dark:text-slate-500 italic">No other income sources added.</p>
        )}
        {(income.additionalIncome ?? []).map(item => (
          <div key={item.id} className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <select
                value={item.type}
                onChange={e => updateExtra(item.id, 'type', e.target.value)}
                className="input-base text-xs py-1 w-auto flex-1"
              >
                {EXTRA_INCOME_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
              <button onClick={() => removeExtra(item.id)} className="text-slate-400 hover:text-rose-500 transition-colors flex-shrink-0">
                <Trash2 size={14} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput label="Annual amount" value={item.amount}
                onChange={v => updateExtra(item.id, 'amount', v)} type="currency" />
              <NumberInput label="Annual growth" value={item.growth}
                onChange={v => updateExtra(item.id, 'growth', v)} type="percent" min={-0.05} max={0.20} />
            </div>
          </div>
        ))}
      </div>

      {/* ── TC Summary ── */}
      <div className="card space-y-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-900/50">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Total Compensation Breakdown</h3>

        {/* Stacked bar */}
        <div className="space-y-2">
          <div className="flex rounded-full overflow-hidden h-3 bg-slate-200 dark:bg-slate-800">
            <div style={{ width: `${(base / safeTotal * 100).toFixed(1)}%` }} className="bg-emerald-500 h-full transition-all duration-500" />
            {bonus > 0 && <div style={{ width: `${(bonus / safeTotal * 100).toFixed(1)}%` }} className="bg-amber-500 h-full transition-all duration-500" />}
            {rsu > 0 && <div style={{ width: `${(rsu / safeTotal * 100).toFixed(1)}%` }} className="bg-violet-500 h-full transition-all duration-500" />}
            {espp > 0 && <div style={{ width: `${(espp / safeTotal * 100).toFixed(1)}%` }} className="bg-teal-500 h-full transition-all duration-500" />}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />Base {fmt.currency(base)}</span>
            {bonus > 0 && <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />Bonus {fmt.currency(bonus)}</span>}
            {rsu > 0 && <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-violet-500 flex-shrink-0" />RSU {fmt.currency(rsu)}</span>}
            {espp > 0 && <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-teal-500 flex-shrink-0" />ESPP {fmt.currency(espp)}</span>}
            {optionPaperValue > 0 && <span className="flex items-center gap-1.5 opacity-60"><span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />Options {fmt.currency(optionPaperValue)} (paper)</span>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-700">
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider font-medium">Total Annual TC</div>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{fmt.currency(total)}</div>
            {partner && (
              <div className="text-xs text-slate-400 mt-1">
                Combined: {fmt.currency(total + (partner.salary ?? 0) + (partner.salary ?? 0) * (partner.bonusPct ?? 0) * 0.85 + (partner.rsuAnnualGrant ?? 0))}
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500 uppercase tracking-wider font-medium">Est. Take-Home</div>
            <div className="text-xl font-bold text-slate-700 dark:text-slate-200 mt-1">{fmt.currency(takeHome)}</div>
            <div className="text-xs text-slate-400 mt-1">{fmt.currency(takeHome / 12)}/mo &middot; ~{Math.round(approxTax * 100)}% effective tax</div>
          </div>
        </div>
      </div>
    </div>
  )
}
