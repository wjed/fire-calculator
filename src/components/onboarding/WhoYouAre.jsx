import { useApp } from '../../context/AppContext'
import Slider from '../shared/Slider'
import { DEFAULTS } from '../../utils/calculations'
import { STATE_DATA, METRO_DATA, TIER_LABELS, getLocationTier, getDefaultHomePrice } from '../../utils/locationData'

const SORTED_STATES = Object.entries(STATE_DATA)
  .sort(([, a], [, b]) => a.name.localeCompare(b.name))
  .map(([code, data]) => ({ code, ...data }))

const STATUS = [
  { id: 'single', label: 'Single' },
  { id: 'partnered', label: 'Partnered' },
  { id: 'married', label: 'Married' },
]

const TIER_TAG = {
  LCOL:  'tag-blue',
  MCOL:  'tag-green',
  HCOL:  'tag-amber',
  VHCOL: 'tag-rose',
}

function fmtCurrency(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

export default function WhoYouAre() {
  const { state, dispatch } = useApp()
  const { profile, partner } = state

  const set = (k, v) => dispatch({ type: 'SET_PROFILE', payload: { [k]: v } })

  const selectedStateCode = profile.locationState ?? ''
  const selectedMetro = profile.locationMetro ?? ''
  const metros = selectedStateCode ? (METRO_DATA[selectedStateCode] ?? []) : []

  function handleStateChange(code) {
    const tier = getLocationTier(code, null)
    dispatch({ type: 'SET_PROFILE', payload: { locationState: code, locationMetro: '', locationTier: tier } })
  }

  function handleMetroChange(metroName) {
    const tier = getLocationTier(selectedStateCode, metroName || null)
    dispatch({ type: 'SET_PROFILE', payload: { locationMetro: metroName, locationTier: tier } })
  }

  const effectiveTier = profile.locationTier ?? 'MCOL'
  const effectiveHomePrice = selectedStateCode
    ? getDefaultHomePrice(selectedStateCode, selectedMetro || null)
    : null

  const selectedStateData = selectedStateCode ? STATE_DATA[selectedStateCode] : null
  const selectedMetroData = selectedMetro
    ? (METRO_DATA[selectedStateCode] ?? []).find(m => m.name === selectedMetro)
    : null
  const colIndex = selectedMetroData?.colIndex ?? selectedStateData?.colIndex ?? 1.0

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h2 className="section-header">Tell us about yourself</h2>
        <p className="section-sub">This shapes every projection and default we'll use.</p>
      </div>

      {/* Age */}
      <div className="card space-y-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">How old are you?</h3>
        <Slider
          label="Current Age"
          value={profile.currentAge}
          onChange={v => set('currentAge', v)}
          min={18}
          max={80}
          step={1}
          suffix=" yrs"
        />
      </div>

      {/* Gender */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Gender{' '}
          <span className="text-slate-400 dark:text-slate-500 font-normal">
            (optional - used for actuarial life expectancy defaults)
          </span>
        </h3>
        <div className="flex gap-2 flex-wrap">
          {['male', 'female', 'prefer-not-to-say'].map(g => (
            <button
              key={g}
              onClick={() => {
                set('gender', g)
                set('lifeExpectancy', DEFAULTS.lifeExpectancyByAgeGender(profile.currentAge, g))
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                profile.gender === g
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              {g === 'prefer-not-to-say' ? 'Prefer not to say' : g.charAt(0).toUpperCase() + g.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Location */}
      <div className="card space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Where do you live?</h3>
          <p className="text-xs text-slate-500 mt-0.5">Affects housing defaults, spending estimates, and home price data.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="label">State</label>
            <select
              value={selectedStateCode}
              onChange={e => handleStateChange(e.target.value)}
              className="input-base mt-1"
            >
              <option value="">Select a state...</option>
              {SORTED_STATES.map(s => (
                <option key={s.code} value={s.code}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">City / Metro Area</label>
            <select
              value={selectedMetro}
              onChange={e => handleMetroChange(e.target.value)}
              disabled={!selectedStateCode || metros.length === 0}
              className="input-base mt-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">{selectedStateCode ? 'Statewide average' : 'Select state first'}</option>
              {metros.map(m => (
                <option key={m.name} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* COL summary card */}
        {selectedStateCode && (
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
              <div className="text-xs text-slate-500 mb-1">Cost of Living</div>
              <span className={`tag ${TIER_TAG[effectiveTier]}`}>{TIER_LABELS[effectiveTier]}</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
              <div className="text-xs text-slate-500 mb-1">COL Index</div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {colIndex.toFixed(2)}x <span className="text-xs font-normal text-slate-400">nat. avg</span>
              </div>
            </div>
            {effectiveHomePrice && (
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
                <div className="text-xs text-slate-500 mb-1">Median Home</div>
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">{fmtCurrency(effectiveHomePrice)}</div>
              </div>
            )}
          </div>
        )}

        {/* No state selected hint */}
        {!selectedStateCode && (
          <p className="text-xs text-slate-400 dark:text-slate-500 italic">
            Select a state to see cost-of-living data and auto-fill housing defaults.
          </p>
        )}
      </div>

      {/* Relationship status */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Relationship status</h3>
        <div className="flex gap-2">
          {STATUS.map(s => (
            <button
              key={s.id}
              onClick={() => set('relationshipStatus', s.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                profile.relationshipStatus === s.id
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {profile.relationshipStatus !== 'single' && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500 dark:text-slate-400">Add partner's details</span>
              <button
                onClick={() => dispatch({ type: 'SET_PARTNER', payload: partner ? null : { age: 30, salary: 70000, salaryGrowth: 0.04 } })}
                className="btn-secondary text-xs py-1"
              >
                {partner ? 'Remove partner' : 'Add partner'}
              </button>
            </div>
            {partner && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Partner's age</label>
                  <input
                    type="number"
                    value={partner.age}
                    onChange={e => dispatch({ type: 'SET_PARTNER', payload: { ...partner, age: +e.target.value } })}
                    className="input-base mt-1"
                    min={18}
                    max={80}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Target retirement age */}
      <div className="card space-y-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">When do you want to retire?</h3>
        <p className="text-xs text-slate-500">This sets your FIRE target. You can change it anytime.</p>
        <Slider
          label="Target Retirement Age"
          value={profile.retirementAge}
          onChange={v => set('retirementAge', v)}
          min={35}
          max={75}
          step={1}
          suffix=" yrs"
        />
        {profile.retirementAge < 50 && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
            Retiring at {profile.retirementAge} is ambitious - but people do it. Your FIRE number will need to support 40+ years of withdrawals.
          </p>
        )}
      </div>
    </div>
  )
}
