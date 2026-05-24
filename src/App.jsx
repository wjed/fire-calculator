import { AppProvider, useApp } from './context/AppContext'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import OnboardingFlow from './components/layout/OnboardingFlow'
import Dashboard from './components/views/Dashboard'
import FIREDeepDive from './components/views/FIREDeepDive'
import AccountGuidance from './components/views/AccountGuidance'
import RedFlags from './components/views/RedFlags'
import Settings from './components/views/Settings'

function AppContent() {
  const { state } = useApp()
  const { activeView } = state.ui

  const renderView = () => {
    if (activeView === 'onboarding') return <OnboardingFlow />
    return (
      <div className="flex-1 overflow-y-auto p-6">
        {activeView === 'dashboard' && <Dashboard />}
        {activeView === 'fire' && <FIREDeepDive />}
        {activeView === 'accounts' && <AccountGuidance />}
        {activeView === 'redflags' && <RedFlags />}
        {activeView === 'settings' && <Settings />}
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
          {renderView()}
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
