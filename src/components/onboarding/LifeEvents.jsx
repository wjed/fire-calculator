import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import NumberInput from '../shared/NumberInput'
import { DEFAULTS, fmt } from '../../utils/calculations'
import {
  Home, Heart, Baby, Briefcase, PlaneTakeoff, Car,
  TrendingUp, Gift, Plus, Trash2, Eye, EyeOff
} from 'lucide-react'

const EVENT_TEMPLATES = [
  { type: 'buy_home', label: 'Buy a Home', icon: Home, color: 'blue', desc: 'Down payment, mortgage, equity building' },
  { type: 'marriage', label: 'Get Married', icon: Heart, color: 'rose', desc: 'Wedding costs, combined finances' },
  { type: 'child', label: 'Have a Child', icon: Baby, color: 'amber', desc: 'Childcare, college savings, expenses' },
  { type: 'career_change', label: 'Career Change', icon: Briefcase, color: 'violet', desc: 'New salary and growth trajectory' },
  { type: 'retire', label: 'Retire / FIRE', icon: TrendingUp, color: 'emerald', desc: 'Portfolio takes over income' },
  { type: 'major_expense', label: 'Major Expense', icon: PlaneTakeoff, color: 'slate', desc: 'Travel, renovation, car, anything big' },
  { type: 'windfall', label: 'Windfall', icon: Gift, color: 'teal', desc: 'Inheritance, bonus, business sale' },
  { type: 'rental_property', label: 'Rental Property', icon: Home, color: 'cyan', desc: 'Investment real estate income' },
]

const colorMap = {
  blue: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
  rose: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
  amber: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  violet: 'bg-violet-500/10 border-violet-500/30 text-violet-400',
  emerald: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
  slate: 'bg-slate-800 border-slate-700 text-slate-400',
  teal: 'bg-teal-500/10 border-teal-500/30 text-teal-400',
  cyan: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
}

function EventCard({ event, onRemove, onToggle, onUpdate, profile }) {
  const [expanded, setExpanded] = useState(false)
  const template = EVENT_TEMPLATES.find(t => t.type === event.type) ?? EVENT_TEMPLATES[5]
  const Icon = template.icon
  const colors = colorMap[template.color]

  const currentYear = new Date().getFullYear()
  const eventYear = currentYear + (event.age - profile.currentAge)

  return (
    <div className={`border rounded-xl p-4 space-y-3 transition-all ${event.disabled ? 'opacity-40' : ''} ${colors}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Icon size={15} />
          <div>
            <div className="text-sm font-medium">{template.label}</div>
            <div className="text-xs opacity-60">Age {event.age} ({eventYear})</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={onToggle} className="p-1.5 rounded hover:bg-white/5 transition-colors" title={event.disabled ? 'Show' : 'Hide'}>
            {event.disabled ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs px-2 py-0.5 rounded border border-current/20 hover:bg-white/5 transition-colors"
          >
            {expanded ? 'Less' : 'Edit'}
          </button>
          <button onClick={onRemove} className="p-1.5 rounded hover:bg-rose-500/20 text-rose-400 transition-colors">
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="space-y-3 pt-2 border-t border-current/10">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Age when this happens</label>
              <input
                type="number"
                value={event.age}
                onChange={e => onUpdate('age', +e.target.value)}
                min={profile.currentAge}
                max={90}
                className="input-base mt-1"
              />
            </div>
            {event.type === 'buy_home' && (
              <>
                <NumberInput
                  label="Home price"
                  value={event.homePrice ?? DEFAULTS.homePriceByTier[profile.locationTier ?? 'MCOL']}
                  onChange={v => onUpdate('homePrice', v)}
                  type="currency"
                  idkDefault={DEFAULTS.homePriceByTier[profile.locationTier ?? 'MCOL']}
                  idkSource={`Median home price for ${profile.locationTier ?? 'MCOL'} area`}
                />
                <NumberInput
                  label="Down payment %"
                  value={event.downPayment ?? 0.20}
                  onChange={v => onUpdate('downPayment', v)}
                  type="percent"
                  min={0.03} max={1}
                  idkDefault={0.20}
                  idkSource="20% avoids PMI and is the conventional benchmark"
                />
              </>
            )}
            {event.type === 'marriage' && (
              <NumberInput
                label="Wedding cost"
                value={event.weddingCost ?? DEFAULTS.weddingCost}
                onChange={v => onUpdate('weddingCost', v)}
                type="currency"
                idkDefault={DEFAULTS.weddingCost}
                idkSource="National median wedding cost (The Knot, 2024)"
              />
            )}
            {event.type === 'child' && (
              <>
                <div>
                  <label className="label">Number of children</label>
                  <input
                    type="number"
                    value={event.count ?? 1}
                    onChange={e => onUpdate('count', +e.target.value)}
                    min={1} max={8}
                    className="input-base mt-1"
                  />
                </div>
                <NumberInput
                  label="Annual cost per child"
                  value={event.costPerYear ?? DEFAULTS.childCostByIncome(80000)}
                  onChange={v => onUpdate('costPerYear', v)}
                  type="currency"
                  idkDefault={DEFAULTS.childCostByIncome(80000)}
                  idkSource="USDA estimate for middle-income families (2024)"
                />
                <div className="col-span-2">
                  <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={event.collegeContribution ?? false}
                      onChange={e => onUpdate('collegeContribution', e.target.checked ? 5000 : null)}
                      className="rounded"
                    />
                    Fund college via 529 (adds ~$5k/yr per child)
                  </label>
                </div>
              </>
            )}
            {event.type === 'career_change' && (
              <NumberInput
                label="New annual salary"
                value={event.newSalary ?? 100000}
                onChange={v => onUpdate('newSalary', v)}
                type="currency"
              />
            )}
            {(event.type === 'major_expense' || event.type === 'windfall') && (
              <>
                <NumberInput
                  label="Amount"
                  value={event.amount ?? 25000}
                  onChange={v => onUpdate('amount', v)}
                  type="currency"
                />
                <div>
                  <label className="label">Label</label>
                  <input
                    type="text"
                    value={event.label ?? ''}
                    onChange={e => onUpdate('label', e.target.value)}
                    className="input-base mt-1"
                    placeholder="e.g. Dream vacation, Inheritance"
                  />
                </div>
              </>
            )}
            {event.type === 'rental_property' && (
              <>
                <NumberInput
                  label="Purchase price"
                  value={event.purchasePrice ?? 300000}
                  onChange={v => onUpdate('purchasePrice', v)}
                  type="currency"
                  idkDefault={300000}
                  idkSource="Typical investment property in MCOL area"
                />
                <NumberInput
                  label="Annual rental income"
                  value={event.annualRent ?? 18000}
                  onChange={v => onUpdate('annualRent', v)}
                  type="currency"
                  idkDefault={18000}
                  idkSource="~1% of property value per month is a common landlord benchmark"
                />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function LifeEvents() {
  const { state, dispatch } = useApp()
  const { lifeEvents, profile } = state

  const addEvent = (type) => {
    const defaultAge = Math.min(Math.round(profile.currentAge + 3), 85)
    const defaults = {
      buy_home: { homePrice: DEFAULTS.homePriceByTier[profile.locationTier ?? 'MCOL'], downPayment: 0.20 },
      marriage: { weddingCost: DEFAULTS.weddingCost },
      child: { count: 1, costPerYear: DEFAULTS.childCostByIncome(80000) },
      career_change: { newSalary: 100000 },
      retire: {},
      major_expense: { amount: 20000, label: 'Major expense' },
      windfall: { amount: 50000, label: 'Windfall' },
      rental_property: { purchasePrice: 300000, annualRent: 18000 },
    }
    dispatch({ type: 'ADD_LIFE_EVENT', payload: { type, age: defaultAge, ...(defaults[type] ?? {}) } })
  }

  const updateEvent = (id, k, v) => dispatch({ type: 'UPDATE_LIFE_EVENT', payload: { id, [k]: v } })
  const removeEvent = (id) => dispatch({ type: 'REMOVE_LIFE_EVENT', payload: id })
  const toggleEvent = (id) => dispatch({ type: 'TOGGLE_LIFE_EVENT', payload: id })

  const sortedEvents = [...lifeEvents].sort((a, b) => a.age - b.age)

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="section-header">Life Events</h2>
        <p className="section-sub">Add the major events that will shape your financial future. Each one updates every projection in real time.</p>
      </div>

      {/* Event palette */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-slate-300">Add an event</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {EVENT_TEMPLATES.map(t => {
            const Icon = t.icon
            const colors = colorMap[t.color]
            return (
              <button
                key={t.type}
                onClick={() => addEvent(t.type)}
                className={`flex items-start gap-2 p-3 rounded-xl border text-left hover:scale-[1.02] transition-all ${colors}`}
              >
                <Icon size={14} className="mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-xs font-semibold">{t.label}</div>
                  <div className="text-xs opacity-60 mt-0.5">{t.desc}</div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Event list */}
      {sortedEvents.length === 0 ? (
        <div className="text-center py-12 text-slate-600">
          <TrendingUp size={32} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No life events added yet.</p>
          <p className="text-xs mt-1">Add events above to see their impact on your projections.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-400">Your timeline</h3>
          {sortedEvents.map(evt => (
            <EventCard
              key={evt.id}
              event={evt}
              profile={profile}
              onRemove={() => removeEvent(evt.id)}
              onToggle={() => toggleEvent(evt.id)}
              onUpdate={(k, v) => updateEvent(evt.id, k, v)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
