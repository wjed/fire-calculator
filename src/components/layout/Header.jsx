import { useApp } from '../../context/AppContext'
import { Sun, Moon } from 'lucide-react'
import { fmt } from '../../utils/calculations'

export default function Header() {
  const { state, dispatch, computed } = useApp()
  const { netWorth, fireProgress, fireAge } = computed
  const { ui } = state

  return (
    <header className="sticky top-0 z-40 flex-shrink-0 h-14 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/60 flex items-center px-4 gap-4">
      {/* Logo */}
      <div className="flex items-center gap-2.5 mr-4">
        <div className="w-7 h-7 bg-emerald-600 rounded-lg flex items-center justify-center text-lg leading-none">
          🔥
        </div>
        <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm hidden sm:block">FIRE Planner</span>
      </div>

      {/* Key metrics */}
      <div className="hidden md:flex items-center gap-5 text-xs">
        <div>
          <span className="text-slate-400">Net Worth </span>
          <span className={`font-semibold ${netWorth >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {fmt.currency(netWorth, true)}
          </span>
        </div>
        <div className="w-px h-4 bg-slate-200 dark:bg-slate-800" />
        <div>
          <span className="text-slate-400">FIRE Progress </span>
          <span className="font-semibold text-amber-600 dark:text-amber-400">{Math.round(fireProgress * 100)}%</span>
        </div>
        <div className="w-px h-4 bg-slate-200 dark:bg-slate-800" />
        <div>
          <span className="text-slate-400">FIRE Age </span>
          <span className="font-semibold text-slate-700 dark:text-slate-300">{fireAge <= 100 ? fireAge : '-'}</span>
        </div>
      </div>

      <div className="flex-1" />

      <button
        onClick={() => dispatch({ type: 'SET_UI', payload: { darkMode: !ui.darkMode } })}
        className="btn-ghost p-2"
        title="Toggle dark/light mode"
      >
        {ui.darkMode ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </header>
  )
}
