import { useApp } from '../../context/AppContext'
import { Download, Upload, Trash2, RefreshCw } from 'lucide-react'

export default function Settings() {
  const { state, dispatch } = useApp()

  const exportData = () => {
    const json = JSON.stringify(state, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fire-planner-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importData = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result)
          dispatch({ type: 'LOAD_FULL', payload: data })
        } catch {
          alert('Invalid file format')
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const resetAll = () => {
    if (confirm('Are you sure? This will erase all your data.')) {
      dispatch({ type: 'RESET' })
    }
  }

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="section-header">Settings & Data</h2>
        <p className="section-sub">Your data never leaves your browser. Export it to keep a backup.</p>
      </div>

      <div className="card space-y-4">
        <h3 className="text-sm font-semibold text-slate-300">Data Management</h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-slate-800/40 rounded-lg">
            <Download size={16} className="text-emerald-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <div className="text-sm font-medium text-slate-300">Export your data</div>
              <div className="text-xs text-slate-500 mt-0.5">Download a JSON backup of all your inputs and projections</div>
            </div>
            <button onClick={exportData} className="btn-primary text-xs">Export</button>
          </div>
          <div className="flex items-start gap-3 p-3 bg-slate-800/40 rounded-lg">
            <Upload size={16} className="text-blue-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <div className="text-sm font-medium text-slate-300">Import data</div>
              <div className="text-xs text-slate-500 mt-0.5">Restore from a previously exported JSON file</div>
            </div>
            <button onClick={importData} className="btn-secondary text-xs">Import</button>
          </div>
          <div className="flex items-start gap-3 p-3 bg-rose-500/5 border border-rose-500/20 rounded-lg">
            <Trash2 size={16} className="text-rose-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <div className="text-sm font-medium text-slate-300">Reset all data</div>
              <div className="text-xs text-slate-500 mt-0.5">Erase everything and start fresh. This cannot be undone.</div>
            </div>
            <button onClick={resetAll} className="text-xs px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 transition-all">Reset</button>
          </div>
        </div>
      </div>

      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-slate-300">Privacy</h3>
        <div className="text-xs text-slate-500 space-y-2 leading-relaxed">
          <p>All data is stored exclusively in your browser's localStorage. No data is sent to any server, no account is required, and no analytics track your inputs.</p>
          <p>The app works entirely offline once loaded. Clearing your browser data will erase your FIRE plan  -  export a backup regularly.</p>
        </div>
      </div>

      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-slate-300">Assumptions & Methodology</h3>
        <div className="space-y-2 text-xs text-slate-500">
          <div className="flex justify-between">
            <span>Investment return assumption</span>
            <span className="text-slate-400">7% real (inflation-adjusted)</span>
          </div>
          <div className="flex justify-between">
            <span>Inflation</span>
            <span className="text-slate-400">3% annually</span>
          </div>
          <div className="flex justify-between">
            <span>Safe withdrawal rate</span>
            <span className="text-slate-400">4% (Trinity Study)</span>
          </div>
          <div className="flex justify-between">
            <span>Monte Carlo simulations</span>
            <span className="text-slate-400">500 runs, 15% annual std dev</span>
          </div>
          <div className="flex justify-between">
            <span>Tax estimates</span>
            <span className="text-slate-400">2026 federal brackets (simplified)</span>
          </div>
          <div className="flex justify-between">
            <span>Social Security</span>
            <span className="text-slate-400">Simplified PIA formula</span>
          </div>
        </div>
        <p className="text-xs text-slate-700 pt-2 border-t border-slate-800">
          These projections are for educational purposes only and do not constitute financial advice. Past returns do not guarantee future results. Consult a fee-only financial advisor for personalized advice.
        </p>
      </div>
    </div>
  )
}
