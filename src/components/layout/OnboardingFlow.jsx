import { useApp } from '../../context/AppContext'
import WhoYouAre from '../onboarding/WhoYouAre'
import Income from '../onboarding/Income'
import FinancialPicture from '../onboarding/FinancialPicture'
import SavingsInvestments from '../onboarding/SavingsInvestments'
import LifeEvents from '../onboarding/LifeEvents'
import { ChevronLeft, ChevronRight, LayoutDashboard } from 'lucide-react'

const STEPS = [WhoYouAre, Income, FinancialPicture, SavingsInvestments, LifeEvents]
const STEP_LABELS = ['About You', 'Income', 'Finances', 'Savings', 'Life Events']

export default function OnboardingFlow() {
  const { state, dispatch } = useApp()
  const step = state.ui.onboardingStep ?? 0

  const Step = STEPS[step]
  const isLast = step === STEPS.length - 1

  const next = () => {
    if (isLast) {
      dispatch({ type: 'SET_UI', payload: { activeView: 'dashboard' } })
    } else {
      dispatch({ type: 'SET_UI', payload: { onboardingStep: step + 1 } })
    }
  }

  const prev = () => {
    if (step > 0) dispatch({ type: 'SET_UI', payload: { onboardingStep: step - 1 } })
  }

  return (
    <div className="flex flex-col h-full">
      {/* Progress */}
      <div className="flex-shrink-0 px-6 pt-5 pb-4">
        <div className="flex items-center gap-2 mb-4">
          {STEP_LABELS.map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <button
                onClick={() => dispatch({ type: 'SET_UI', payload: { onboardingStep: i } })}
                className={`flex items-center gap-1.5 text-xs transition-all ${i === step ? 'text-emerald-400 font-semibold' : i < step ? 'text-slate-500 hover:text-slate-400' : 'text-slate-700'}`}
              >
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${i === step ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400' : i < step ? 'border-emerald-700 bg-emerald-900/20 text-emerald-600' : 'border-slate-700 text-slate-700'}`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className="hidden sm:block">{label}</span>
              </button>
              {i < STEP_LABELS.length - 1 && (
                <div className={`h-px w-4 sm:w-8 ${i < step ? 'bg-emerald-700' : 'bg-slate-800'}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <Step />
      </div>

      {/* Navigation */}
      <div className="flex-shrink-0 border-t border-slate-800/60 px-6 py-4 flex items-center justify-between">
        <button
          onClick={prev}
          disabled={step === 0}
          className={`btn-ghost flex items-center gap-1.5 ${step === 0 ? 'opacity-0 pointer-events-none' : ''}`}
        >
          <ChevronLeft size={15} /> Back
        </button>

        <span className="text-xs text-slate-600">{step + 1} of {STEPS.length}</span>

        <button onClick={next} className="btn-primary flex items-center gap-1.5">
          {isLast ? (
            <><LayoutDashboard size={14} /> View Dashboard</>
          ) : (
            <>Next <ChevronRight size={15} /></>
          )}
        </button>
      </div>
    </div>
  )
}
