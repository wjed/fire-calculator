import { useApp } from '../../context/AppContext'
import {
  LayoutDashboard, Flame, BookOpen, ShieldAlert, Settings, User,
  DollarSign, PiggyBank, Calendar, ChevronRight, CheckCircle
} from 'lucide-react'

const ONBOARDING_STEPS = [
  { id: 0, label: 'About You', icon: User },
  { id: 1, label: 'Income', icon: DollarSign },
  { id: 2, label: 'Current Finances', icon: PiggyBank },
  { id: 3, label: 'Savings & Investing', icon: LayoutDashboard },
  { id: 4, label: 'Life Events', icon: Calendar },
]

const MAIN_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'fire', label: 'FIRE Deep Dive', icon: Flame },
  { id: 'accounts', label: 'Account Guidance', icon: BookOpen },
  { id: 'redflags', label: 'Red Flags', icon: ShieldAlert },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  const { state, dispatch } = useApp()
  const { ui } = state
  const isOnboarding = ui.activeView === 'onboarding'

  return (
    <aside className="w-56 flex-shrink-0 border-r border-slate-200 dark:border-slate-800/60 flex flex-col bg-white/60 dark:bg-slate-950/50 pt-4 pb-6 overflow-y-auto">
      <div className="px-3 mb-4">
        <div className="text-xs text-slate-400 uppercase tracking-wider font-medium px-2 mb-2">Setup</div>
        {ONBOARDING_STEPS.map(step => {
          const Icon = step.icon
          const isActive = isOnboarding && ui.onboardingStep === step.id
          const isDone = !isOnboarding || ui.onboardingStep > step.id
          return (
            <button
              key={step.id}
              onClick={() => dispatch({ type: 'SET_UI', payload: { activeView: 'onboarding', onboardingStep: step.id } })}
              className={`nav-item w-full ${isActive ? 'active' : ''}`}
            >
              {isDone && !isActive
                ? <CheckCircle size={14} className="text-emerald-500 flex-shrink-0" />
                : <Icon size={14} className="flex-shrink-0" />
              }
              <span>{step.label}</span>
              {isActive && <ChevronRight size={12} className="ml-auto" />}
            </button>
          )
        })}
      </div>

      <div className="mx-3 border-t border-slate-200 dark:border-slate-800/60 mb-4" />

      <div className="px-3">
        <div className="text-xs text-slate-400 uppercase tracking-wider font-medium px-2 mb-2">Analysis</div>
        {MAIN_NAV.map(item => {
          const Icon = item.icon
          const isActive = ui.activeView === item.id
          return (
            <button
              key={item.id}
              onClick={() => dispatch({ type: 'SET_UI', payload: { activeView: item.id } })}
              className={`nav-item w-full ${isActive ? 'active' : ''}`}
            >
              <Icon size={14} className="flex-shrink-0" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>

      <div className="flex-1" />

      <div className="mx-3 mt-4">
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/30 rounded-lg p-3 text-xs text-emerald-700 dark:text-emerald-700">
          All data stays in your browser. Nothing is ever sent to a server.
        </div>
      </div>
    </aside>
  )
}
