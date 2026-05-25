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
      peakSalary: 80000,
      // Bonus
      bonusEnabled: false,
      bonusPct: 0.10,
      bonusReliability: 'target',
      // RSU / equity grants
      rsuEnabled: false,
      rsuAnnualGrant: 0,
      rsuVestYears: 4,
      rsuCliffYears: 1,
      rsuCurrentUnvested: 0,
      // Stock options (ISO / NSO)
      optionsEnabled: false,
      optionType: 'iso',
      optionTotalShares: 0,
      optionStrikePrice: 0,
      optionCurrentFMV: 0,
      optionVestedPct: 0.25,
      optionVestYears: 4,
      // ESPP
      esppEnabled: false,
      esppContributionPct: 0.10,
      esppDiscount: 0.15,
      // Self-employment
      selfEmployed: false,
      selfEmployedNet: 0,
      // Other
      additionalIncome: [],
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
        crypto: 0,
        k529: 0,
        pension: 0,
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
      assetAllocation: { stocks: 80, bonds: 10, international: 10, cash: 5 },
      // 401k type
      k401Type: 'traditional',
      k401RothPct: 0,
      // Mega backdoor Roth
      megaBackdoorEnabled: false,
      megaBackdoorAmount: 0,
      // HSA
      hsaInvestedPct: 0.80,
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

    // === Full compensation breakdown ===
    const baseSalary = income.salary ?? 0
    const partnerSalary = partner?.salary ?? 0

    const expectedBonus = income.bonusEnabled
      ? baseSalary * (income.bonusPct ?? 0) * (
          income.bonusReliability === 'guaranteed' ? 1.0
          : income.bonusReliability === 'stretch' ? 0.60 : 0.85
        )
      : 0

    const annualRSUVest = income.rsuEnabled ? (income.rsuAnnualGrant ?? 0) : 0

    const esppProfit = income.esppEnabled
      ? baseSalary * (income.esppContributionPct ?? 0.10) * (income.esppDiscount ?? 0.15)
      : 0

    // Self-employment: ~14.1% SE tax + ~15% income tax → ~72% keep
    const selfEmplAfterTax = income.selfEmployed ? (income.selfEmployedNet ?? 0) * 0.72 : 0

    // Partner comp
    const partnerBonus = partnerSalary * (partner?.bonusPct ?? 0) * 0.85
    const partnerRSU = partner?.rsuAnnualGrant ?? 0
    const effectivePartnerSalary = partnerSalary + partnerBonus + partnerRSU

    // Effective salary for projection purposes (all taxable comp)
    const effectiveSalary = baseSalary + expectedBonus + annualRSUVest + selfEmplAfterTax

    // Additional income (already post-tax or lightly taxed; rough 78% keep)
    const additionalIncomeAfterTax = (income.additionalIncome ?? [])
      .reduce((s, i) => s + (i.amount ?? 0) * 0.78, 0)

    // W2 + investment income for tax calculation
    const totalTaxableIncome = baseSalary + expectedBonus + annualRSUVest + effectivePartnerSalary
    const afterTaxW2 = totalTaxableIncome * (1 - estimateTaxRate(totalTaxableIncome))
    const afterTax = afterTaxW2 + esppProfit + selfEmplAfterTax + additionalIncomeAfterTax

    const computedAnnualExpenses = annualExpenses ??
      afterTax * (1 - (savings.savingsRate ?? DEFAULTS.savingsRateByIncome(baseSalary + partnerSalary)))

    const totalPortfolio = Object.values(financial.accounts).reduce((s, v) => s + (v ?? 0), 0)
    const totalDebt = (financial.debts ?? []).reduce((s, d) => s + (d.balance ?? 0), 0)
    const netWorth = totalPortfolio + (financial.homeEquity ?? 0) - totalDebt

    const fireNumber = calcFIRENumber(computedAnnualExpenses, assumptions.swr)
    const annualSavings = afterTax * (savings.savingsRate ?? 0.15) +
      baseSalary * (savings.employer401kMatch ?? 0.03) * (savings.employerMatchPct ?? 0.5) +
      (savings.megaBackdoorEnabled ? (savings.megaBackdoorAmount ?? 0) : 0)
    const yearsToFIRE = calcYearsToFIRE(totalPortfolio, annualSavings, fireNumber, assumptions.returnRate)
    const fireAge = Math.round(profile.currentAge + yearsToFIRE)
    const fireProgress = Math.min(1, totalPortfolio / fireNumber)
    const coastFIRENumber = calcCoastFIRE(fireNumber, assumptions.returnRate, (profile.retirementAge ?? 65) - profile.currentAge)

    const fullProfile = {
      ...profile,
      income: { ...income, salary: effectiveSalary },
      partner: partner ? { ...partner, salary: effectivePartnerSalary } : null,
      financial: { ...financial, totalPortfolio },
      savings,
      assumptions,
      lifeEvents: (lifeEvents ?? []).filter(e => !e.disabled),
      annualExpenses: computedAnnualExpenses,
    }

    const tcBreakdown = {
      base: baseSalary,
      bonus: expectedBonus,
      rsu: annualRSUVest,
      espp: esppProfit,
      selfEmployed: selfEmplAfterTax,
      partner: effectivePartnerSalary,
      total: baseSalary + expectedBonus + annualRSUVest + esppProfit + selfEmplAfterTax,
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
      tcBreakdown,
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
