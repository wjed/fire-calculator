import { createContext, useContext, useReducer, useEffect, useMemo } from 'react'
import { projectNetWorth, runMonteCarlo, generateInsights, DEFAULTS, calcFIRENumber, calcYearsToFIRE, calcCoastFIRE, estimateTaxRate } from '../utils/calculations'

const AppContext = createContext(null)

const STORAGE_KEY = 'fire-planner-v1'

function buildInitialState() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    try { return JSON.parse(saved) } catch {}
  }
  return defaultState()
}

function defaultState() {
  return {
    ui: {
      darkMode: true,
      activeView: 'onboarding',
      onboardingStep: 0,
    },
    profile: {
      currentAge: 30,
      gender: 'prefer-not-to-say',
      locationTier: 'MCOL',
      locationState: '',
      locationMetro: '',
      relationshipStatus: 'single',
      retirementAge: 65,
      lifeExpectancy: 85,
    },
    partner: null,
    income: {
      salary: 80000,
      salaryGrowth: 0.04,
      additionalIncome: [],
      peakSalary: 80000,
      idk: { salary: false, salaryGrowth: false },
    },
    financial: {
      totalPortfolio: 0,
      homeOwned: false,
      homeEquity: 0,
      mortgageBalance: 0,
      accounts: {
        k401: 0,
        rothIRA: 0,
        traditionalIRA: 0,
        taxableBrokerage: 0,
        hsa: 0,
        cash: 10000,
      },
      contributions: {
        k401: 0,
        roth: 0,
        hsa: 0,
      },
      debts: [],
      idk: {},
    },
    savings: {
      savingsRate: 0.15,
      monthlySavings: null,
      employer401kMatch: 0.03,
      employerMatchPct: 0.50,
      expectedReturn: 0.07,
      assetAllocation: { stocks: 80, bonds: 15, cash: 5 },
      idk: { savingsRate: false, expectedReturn: false, employer401kMatch: false },
    },
    annualExpenses: null, // computed if null
    assumptions: {
      returnRate: 0.07,
      swr: 0.04,
      inflation: 0.03,
      lifeExpectancy: 85,
    },
    lifeEvents: [],
    scenarios: [],
    activeScenario: null,
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_UI':
      return { ...state, ui: { ...state.ui, ...action.payload } }
    case 'SET_PROFILE':
      return { ...state, profile: { ...state.profile, ...action.payload } }
    case 'SET_PARTNER':
      return { ...state, partner: action.payload }
    case 'SET_INCOME':
      return { ...state, income: { ...state.income, ...action.payload } }
    case 'SET_FINANCIAL':
      return { ...state, financial: { ...state.financial, ...action.payload } }
    case 'SET_FINANCIAL_ACCOUNTS':
      return { ...state, financial: { ...state.financial, accounts: { ...state.financial.accounts, ...action.payload } } }
    case 'SET_SAVINGS':
      return { ...state, savings: { ...state.savings, ...action.payload } }
    case 'SET_ASSUMPTIONS':
      return { ...state, assumptions: { ...state.assumptions, ...action.payload } }
    case 'SET_ANNUAL_EXPENSES':
      return { ...state, annualExpenses: action.payload }
    case 'ADD_LIFE_EVENT':
      return { ...state, lifeEvents: [...state.lifeEvents, { ...action.payload, id: Date.now() }] }
    case 'REMOVE_LIFE_EVENT':
      return { ...state, lifeEvents: state.lifeEvents.filter(e => e.id !== action.payload) }
    case 'UPDATE_LIFE_EVENT':
      return { ...state, lifeEvents: state.lifeEvents.map(e => e.id === action.payload.id ? { ...e, ...action.payload } : e) }
    case 'TOGGLE_LIFE_EVENT':
      return { ...state, lifeEvents: state.lifeEvents.map(e => e.id === action.payload ? { ...e, disabled: !e.disabled } : e) }
    case 'ADD_DEBT':
      return { ...state, financial: { ...state.financial, debts: [...state.financial.debts, { ...action.payload, id: Date.now() }] } }
    case 'REMOVE_DEBT':
      return { ...state, financial: { ...state.financial, debts: state.financial.debts.filter(d => d.id !== action.payload) } }
    case 'UPDATE_DEBT':
      return { ...state, financial: { ...state.financial, debts: state.financial.debts.map(d => d.id === action.payload.id ? { ...d, ...action.payload } : d) } }
    case 'SAVE_SCENARIO': {
      const newScenario = { id: Date.now(), label: action.payload, snapshot: { ...state } }
      return { ...state, scenarios: [...state.scenarios.slice(0, 3), newScenario] }
    }
    case 'LOAD_FULL':
      return action.payload
    case 'RESET':
      return defaultState()
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, buildInitialState)

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  // Dark mode sync
  useEffect(() => {
    if (state.ui.darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [state.ui.darkMode])

  // Derived computed values
  const computed = useMemo(() => {
    const { profile, income, partner, financial, savings, assumptions, lifeEvents, annualExpenses } = state

    const totalIncome = (income.salary ?? 0) + (partner?.salary ?? 0)
    const afterTax = totalIncome * (1 - estimateTaxRate(totalIncome))
    const computedAnnualExpenses = annualExpenses ??
      afterTax * (1 - (savings.savingsRate ?? DEFAULTS.savingsRateByIncome(totalIncome)))

    const totalPortfolio = Object.values(financial.accounts).reduce((s, v) => s + (v ?? 0), 0)
    const totalDebt = (financial.debts ?? []).reduce((s, d) => s + (d.balance ?? 0), 0)
    const netWorth = totalPortfolio + (financial.homeEquity ?? 0) - totalDebt

    const fireNumber = calcFIRENumber(computedAnnualExpenses, assumptions.swr)
    const annualSavings = afterTax * (savings.savingsRate ?? 0.15) +
      totalIncome * (savings.employer401kMatch ?? 0.03) * (savings.employerMatchPct ?? 0.5)
    const yearsToFIRE = calcYearsToFIRE(totalPortfolio, annualSavings, fireNumber, assumptions.returnRate)
    const fireAge = Math.round(profile.currentAge + yearsToFIRE)
    const fireProgress = Math.min(1, totalPortfolio / fireNumber)
    const coastFIRENumber = calcCoastFIRE(fireNumber, assumptions.returnRate, (profile.retirementAge ?? 65) - profile.currentAge)

    const fullProfile = {
      ...profile,
      income,
      partner,
      financial: { ...financial, totalPortfolio },
      savings,
      assumptions,
      lifeEvents: (lifeEvents ?? []).filter(e => !e.disabled),
      annualExpenses: computedAnnualExpenses,
    }

    let projection = []
    try { projection = projectNetWorth(fullProfile) } catch {}

    const insights = generateInsights(fullProfile, projection)

    return {
      totalPortfolio,
      totalDebt,
      netWorth,
      fireNumber,
      fireAge,
      fireProgress,
      coastFIRENumber,
      annualSavings,
      annualExpenses: computedAnnualExpenses,
      afterTax,
      projection,
      insights,
      fullProfile,
    }
  }, [state])

  return (
    <AppContext.Provider value={{ state, dispatch, computed }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
