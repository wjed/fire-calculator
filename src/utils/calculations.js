// ─── Core Financial Calculations ──────────────────────────────────────────────

export const fmt = {
  currency: (v, compact = false) => {
    if (v === null || v === undefined || isNaN(v)) return '$0'
    const abs = Math.abs(v)
    if (compact) {
      if (abs >= 1e9) return `${v < 0 ? '-' : ''}$${(abs / 1e9).toFixed(1)}B`
      if (abs >= 1e6) return `${v < 0 ? '-' : ''}$${(abs / 1e6).toFixed(1)}M`
      if (abs >= 1e3) return `${v < 0 ? '-' : ''}$${(abs / 1e3).toFixed(0)}K`
    }
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)
  },
  percent: (v, decimals = 1) => `${(v * 100).toFixed(decimals)}%`,
  number: (v) => new Intl.NumberFormat('en-US').format(Math.round(v)),
  age: (v) => `Age ${Math.round(v)}`,
  year: (currentAge, targetAge) => new Date().getFullYear() + (targetAge - currentAge),
}

// ─── Smart Defaults ────────────────────────────────────────────────────────────

export const DEFAULTS = {
  returnRate: 0.07,           // 7% real (inflation-adjusted)
  swr: 0.04,                  // 4% Safe Withdrawal Rate (Trinity Study)
  inflation: 0.03,            // 3% nominal
  salaryGrowth: 0.04,         // 4% annual salary growth
  lifeExpectancy: 85,
  employer401kMatch: 0.03,    // 3% employer match
  employerMatchPct: 0.50,     // 50% match on contributions
  assetAllocation: { stocks: 0.80, bonds: 0.15, cash: 0.05 },
  monteCarlo: {
    runs: 1000,
    stdDev: 0.15,             // 15% annual standard deviation for equity portfolio
  },

  // Savings rate by income bracket (realistic medians)
  savingsRateByIncome: (income) => {
    if (income < 40000) return 0.05
    if (income < 60000) return 0.10
    if (income < 80000) return 0.12
    if (income < 100000) return 0.15
    if (income < 150000) return 0.20
    if (income < 250000) return 0.25
    return 0.30
  },

  // Salary by age (rough US median)
  salaryByAge: (age) => {
    if (age < 25) return 38000
    if (age < 30) return 52000
    if (age < 35) return 64000
    if (age < 40) return 72000
    if (age < 45) return 78000
    if (age < 50) return 82000
    if (age < 55) return 84000
    if (age < 60) return 80000
    return 74000
  },

  // Home price by location tier
  homePriceByTier: {
    LCOL: 250000,
    MCOL: 400000,
    HCOL: 700000,
    VHCOL: 1200000,
  },

  // Annual child cost by income bracket (USDA estimates)
  childCostByIncome: (income) => {
    if (income < 60000) return 10000
    if (income < 100000) return 14000
    if (income < 200000) return 18000
    return 25000
  },

  // 4-year college cost (current average including room/board, 529 with inflation)
  collegeCostTotal: 120000,

  weddingCost: 30000,       // national median

  // Life expectancy by age and gender
  lifeExpectancyByAgeGender: (age, gender) => {
    const base = gender === 'female' ? 82 : 78
    // Conditional on surviving to current age
    return Math.max(base, age + 15)
  },

  // Social Security estimate (simplified PIA formula)
  socialSecurityEstimate: (income) => {
    const monthly = income / 12
    const AIME = monthly
    const bend1 = 1174, bend2 = 7078
    const pia =
      0.90 * Math.min(AIME, bend1) +
      0.32 * Math.max(0, Math.min(AIME - bend1, bend2 - bend1)) +
      0.15 * Math.max(0, AIME - bend2)
    return Math.round(pia * 12) // annual benefit at FRA
  },

  // Healthcare costs in retirement (Medicare + supplement estimate)
  healthcareCostInRetirement: 7000, // annual, age 65+, per person

  // Annual spending as % of income (rough benchmark)
  spendingRateByIncome: (income) => {
    if (income < 50000) return 0.90
    if (income < 100000) return 0.80
    if (income < 200000) return 0.75
    return 0.70
  },
}

// ─── FIRE Calculations ─────────────────────────────────────────────────────────

export function calcFIRENumber(annualExpenses, swr = 0.04) {
  return annualExpenses / swr
}

export function calcCoastFIRE(fireNumber, returnRate, yearsToRetirement) {
  if (yearsToRetirement <= 0) return fireNumber
  return fireNumber / Math.pow(1 + returnRate, yearsToRetirement)
}

export function calcBaristaFIRE(annualExpenses, partTimeIncome, swr = 0.04) {
  const coveredByWork = Math.min(partTimeIncome, annualExpenses)
  const remainingNeeded = annualExpenses - coveredByWork
  return remainingNeeded / swr
}

export function calcYearsToFIRE(currentPortfolio, annualSavings, fireNumber, returnRate) {
  if (currentPortfolio >= fireNumber) return 0
  if (annualSavings <= 0 && currentPortfolio <= 0) return 999

  // Binary search for years
  let lo = 0, hi = 100
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    const projected = currentPortfolio * Math.pow(1 + returnRate, mid) +
      annualSavings * (Math.pow(1 + returnRate, mid) - 1) / returnRate
    if (projected >= fireNumber) hi = mid
    else lo = mid
  }
  return lo > 99 ? 999 : lo
}

// ─── Net Worth Projection ──────────────────────────────────────────────────────

export function projectNetWorth(profile) {
  const {
    currentAge,
    lifeExpectancy = 90,
    income,
    partner,
    savings,
    financial,
    lifeEvents = [],
    assumptions,
    retirementAge,
  } = profile

  const returnRate = assumptions?.returnRate ?? DEFAULTS.returnRate
  const inflation = assumptions?.inflation ?? DEFAULTS.inflation
  const swr = assumptions?.swr ?? DEFAULTS.swr

  const years = lifeExpectancy - currentAge + 1
  const results = []

  // Initial state
  let portfolio = (financial?.totalPortfolio ?? 0)
  let salary = income?.salary ?? 0
  let partnerSalary = partner?.salary ?? 0
  let annualExpenses = profile.annualExpenses ??
    (salary + partnerSalary) * DEFAULTS.spendingRateByIncome(salary + partnerSalary) * (1 - (savings?.savingsRate ?? 0.15))
  let homeEquity = financial?.homeEquity ?? 0
  let mortgageBalance = financial?.mortgageBalance ?? 0
  const debts = JSON.parse(JSON.stringify(financial?.debts ?? []))
  let isRetired = currentAge >= (retirementAge ?? 999)

  const currentYear = new Date().getFullYear()
  let additionalAnnualExpenses = 0
  let rentingHome = !financial?.homeOwned

  for (let y = 0; y < years; y++) {
    const age = currentAge + y
    const year = currentYear + y

    // Apply life events for this year
    let eventNotes = []
    let oneTimeCost = 0
    let oneTimeIncome = 0

    for (const evt of lifeEvents) {
      if (Math.round(evt.age) !== age) continue
      switch (evt.type) {
        case 'buy_home': {
          const price = evt.homePrice ?? DEFAULTS.homePriceByTier[profile.locationTier ?? 'MCOL']
          const downPct = evt.downPayment ?? 0.20
          const down = price * downPct
          oneTimeCost += down
          homeEquity = down
          mortgageBalance = price - down
          rentingHome = false
          eventNotes.push(`Buy home ($${fmt.currency(price, true)})`)
          break
        }
        case 'marriage': {
          oneTimeCost += evt.weddingCost ?? DEFAULTS.weddingCost
          if (evt.partnerIncome) partnerSalary = evt.partnerIncome
          eventNotes.push('Marriage')
          break
        }
        case 'child': {
          const childCost = evt.costPerYear ?? DEFAULTS.childCostByIncome(salary)
          additionalAnnualExpenses += childCost * (evt.count ?? 1)
          if (evt.collegeContribution) {
            // 529 contribution starts now for 18 years
            additionalAnnualExpenses += (evt.collegeContribution ?? 5000) * (evt.count ?? 1)
          }
          eventNotes.push(`Child born`)
          break
        }
        case 'career_change': {
          salary = evt.newSalary ?? salary
          eventNotes.push(`Career change (${fmt.currency(salary, true)}/yr)`)
          break
        }
        case 'retire': {
          isRetired = true
          eventNotes.push('Retirement')
          break
        }
        case 'windfall': {
          oneTimeIncome += evt.amount ?? 0
          eventNotes.push(`Windfall (${fmt.currency(evt.amount, true)})`)
          break
        }
        case 'major_expense': {
          oneTimeCost += evt.amount ?? 0
          eventNotes.push(evt.label ?? 'Major expense')
          break
        }
        case 'part_time': {
          if (age >= (evt.startAge ?? age) && age <= (evt.endAge ?? age + 10)) {
            salary = evt.income ?? salary * 0.4
          }
          eventNotes.push('Part-time work')
          break
        }
        case 'rental_property': {
          oneTimeCost += evt.purchasePrice ?? 200000
          const annualRent = evt.annualRent ?? 18000
          partnerSalary += annualRent // treat rental as additional income
          eventNotes.push('Rental property')
          break
        }
        default:
          break
      }
    }

    // Salary growth (stop at retirement)
    if (!isRetired) {
      if (y > 0) {
        salary *= (1 + (income?.salaryGrowth ?? DEFAULTS.salaryGrowth))
        partnerSalary *= (1 + (partner?.salaryGrowth ?? DEFAULTS.salaryGrowth))
      }
    } else {
      salary = 0
      partnerSalary = 0
    }

    const totalIncome = salary + partnerSalary +
      (income?.additionalIncome ?? []).reduce((s, i) => s + (i.amount * Math.pow(1 + (i.growth ?? 0.02), y)), 0)

    // Tax estimate (simplified)
    const effectiveTaxRate = estimateTaxRate(totalIncome)
    const afterTaxIncome = totalIncome * (1 - effectiveTaxRate)

    // Savings and contributions
    let annualSavings = 0
    if (!isRetired) {
      const savingsRate = savings?.savingsRate ?? DEFAULTS.savingsRateByIncome(totalIncome)
      annualSavings = afterTaxIncome * savingsRate
      const employer401kMatch = Math.min(
        totalIncome * (savings?.employer401kMatch ?? DEFAULTS.employer401kMatch),
        savings?.employerMatch ?? totalIncome * 0.03 * 0.5
      )
      annualSavings += employer401kMatch
    }

    // Debt payments
    let totalDebtPayment = 0
    let totalDebtBalance = 0
    for (const debt of debts) {
      if (debt.balance > 0) {
        const monthlyRate = debt.rate / 12
        const monthly = debt.minPayment ?? calcMinPayment(debt.balance, monthlyRate, debt.months ?? 360)
        const yearlyPayment = monthly * 12
        const interest = debt.balance * debt.rate
        debt.balance = Math.max(0, debt.balance - (yearlyPayment - interest))
        totalDebtPayment += yearlyPayment
        totalDebtBalance += debt.balance
      }
    }

    // Mortgage principal paydown builds equity
    if (mortgageBalance > 0) {
      const mortgageRate = 0.065 // ~6.5%
      const monthlyRate = mortgageRate / 12
      const years30 = 360
      const monthlyPayment = calcMinPayment(mortgageBalance + 1, monthlyRate, years30)
      const yearlyInterest = mortgageBalance * mortgageRate
      const principalPaydown = Math.min(monthlyPayment * 12 - yearlyInterest, mortgageBalance)
      mortgageBalance = Math.max(0, mortgageBalance - principalPaydown)
      homeEquity += principalPaydown
      // Home appreciation ~3%
      homeEquity *= 1.03
    }

    // Portfolio growth
    portfolio = portfolio * (1 + returnRate) + annualSavings + oneTimeIncome - oneTimeCost

    // In retirement: withdrawal
    let annualWithdrawal = 0
    if (isRetired) {
      const baseExpenses = annualExpenses * Math.pow(1 + inflation, y)
      const healthcareExtra = age >= 65 ? DEFAULTS.healthcareCostInRetirement : 0
      annualWithdrawal = baseExpenses + healthcareExtra + additionalAnnualExpenses
      // Social Security offsets withdrawals starting at 67
      const ss = age >= 67 ? (profile.socialSecurityBenefit ?? DEFAULTS.socialSecurityEstimate(profile.income?.peakSalary ?? salary)) : 0
      annualWithdrawal = Math.max(0, annualWithdrawal - ss)
      portfolio -= annualWithdrawal
    }

    const netWorth = portfolio + homeEquity - totalDebtBalance
    const fireNumber = calcFIRENumber(annualExpenses + additionalAnnualExpenses)

    results.push({
      age,
      year,
      portfolio: Math.max(portfolio, 0),
      homeEquity,
      mortgageBalance,
      debtBalance: totalDebtBalance,
      netWorth,
      totalIncome,
      afterTaxIncome,
      annualSavings,
      annualWithdrawal,
      annualExpenses: annualExpenses * Math.pow(1 + inflation, y) + additionalAnnualExpenses,
      effectiveTaxRate,
      fireNumber,
      fireProgress: Math.min(1, portfolio / fireNumber),
      isRetired,
      events: eventNotes,
    })
  }

  return results
}

// ─── Monte Carlo Simulation ────────────────────────────────────────────────────

export function runMonteCarlo(profile, runs = 1000) {
  const { currentAge, retirementAge, lifeExpectancy = 90, savings, assumptions } = profile
  const returnRate = assumptions?.returnRate ?? DEFAULTS.returnRate
  const stdDev = DEFAULTS.monteCarlo.stdDev
  const swr = assumptions?.swr ?? DEFAULTS.swr

  const yearsToRetirement = Math.max(0, (retirementAge ?? 65) - currentAge)
  const yearsInRetirement = Math.max(0, lifeExpectancy - (retirementAge ?? 65))
  const totalYears = yearsToRetirement + yearsInRetirement

  let portfolio = profile.financial?.totalPortfolio ?? 0
  const annualSavings = ((savings?.savingsRate ?? 0.15) * (profile.income?.salary ?? 60000))
  const annualExpenses = profile.annualExpenses ?? 50000
  const annualWithdrawal = annualExpenses / (1 - swr)

  const outcomes = []
  const percentileData = []

  // Initialize percentile tracking
  for (let y = 0; y < totalYears; y++) {
    percentileData.push({ year: y, values: [] })
  }

  for (let r = 0; r < runs; r++) {
    let p = portfolio
    let survived = true

    for (let y = 0; y < totalYears; y++) {
      // Random normal using Box-Muller
      const u1 = Math.random(), u2 = Math.random()
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
      const annualReturn = returnRate + z * stdDev

      if (y < yearsToRetirement) {
        p = p * (1 + annualReturn) + annualSavings
      } else {
        p = p * (1 + annualReturn) - annualWithdrawal
      }

      percentileData[y].values.push(Math.max(0, p))
      if (p <= 0) { survived = false; p = 0 }
    }

    outcomes.push({ finalValue: p, survived })
  }

  const successRate = outcomes.filter(o => o.survived).length / runs

  // Calculate percentiles for each year
  const chartData = percentileData.map((d, i) => {
    const sorted = [...d.values].sort((a, b) => a - b)
    const p = (pct) => sorted[Math.floor(pct * sorted.length)] ?? 0
    return {
      age: currentAge + i,
      p10: p(0.10),
      p25: p(0.25),
      p50: p(0.50),
      p75: p(0.75),
      p90: p(0.90),
    }
  })

  return { successRate, chartData, outcomes }
}

// ─── Debt Calculations ─────────────────────────────────────────────────────────

export function calcMinPayment(principal, monthlyRate, months) {
  if (monthlyRate === 0) return principal / months
  return principal * monthlyRate * Math.pow(1 + monthlyRate, months) /
    (Math.pow(1 + monthlyRate, months) - 1)
}

export function calcDebtPayoffSchedule(debt) {
  const { balance, rate, minPayment, extraPayment = 0 } = debt
  const monthlyRate = rate / 12
  const payment = (minPayment ?? calcMinPayment(balance, monthlyRate, 360)) + extraPayment

  const schedule = []
  let remaining = balance
  let totalInterest = 0
  let month = 0

  while (remaining > 0 && month < 600) {
    const interest = remaining * monthlyRate
    const principal = Math.min(payment - interest, remaining)
    remaining -= principal
    totalInterest += interest
    month++

    if (month % 12 === 0) {
      schedule.push({
        year: month / 12,
        balance: Math.max(0, remaining),
        totalInterest,
        totalPaid: month * payment,
      })
    }
  }

  return { schedule, months: month, totalInterest, totalPaid: month * payment }
}

// ─── Tax Calculations ──────────────────────────────────────────────────────────

export function estimateTaxRate(income) {
  // 2026 approximate federal marginal brackets + FICA estimate
  if (income <= 0) return 0
  if (income <= 11600) return 0.12
  if (income <= 47150) return 0.19
  if (income <= 100525) return 0.24
  if (income <= 191950) return 0.28
  if (income <= 243725) return 0.33
  if (income <= 609350) return 0.37
  return 0.40
}

export function estimateTaxSavings401k(income, contribution) {
  const marginal = marginalRate(income)
  return contribution * marginal
}

function marginalRate(income) {
  if (income <= 11600) return 0.10
  if (income <= 47150) return 0.12
  if (income <= 100525) return 0.22
  if (income <= 191950) return 0.24
  if (income <= 243725) return 0.32
  if (income <= 609350) return 0.35
  return 0.37
}

// ─── Advisor Fee Impact ────────────────────────────────────────────────────────

export function calcAdvisorFeeImpact(portfolio, feePercent, years, returnRate = 0.07) {
  const grossGrowth = portfolio * Math.pow(1 + returnRate, years)
  const netGrowth = portfolio * Math.pow(1 + returnRate - feePercent, years)
  return {
    grossFinalValue: grossGrowth,
    netFinalValue: netGrowth,
    feesLost: grossGrowth - netGrowth,
    annualFee: portfolio * feePercent,
  }
}

// ─── FIRE Type Classifier ──────────────────────────────────────────────────────

export function classifyFIRE(annualExpenses, portfolio) {
  const leanThreshold = 40000    // <$40k/yr spending
  const fatThreshold = 100000   // >$100k/yr spending
  const fireNumber = calcFIRENumber(annualExpenses)

  return {
    isLeanFIRE: annualExpenses <= leanThreshold && portfolio >= calcFIRENumber(leanThreshold),
    isRegularFIRE: portfolio >= fireNumber,
    isFatFIRE: annualExpenses >= fatThreshold && portfolio >= calcFIRENumber(fatThreshold),
    leanFIRENumber: calcFIRENumber(leanThreshold),
    regularFIRENumber: fireNumber,
    fatFIRENumber: calcFIRENumber(fatThreshold),
  }
}

// ─── Savings Rate Sensitivity ──────────────────────────────────────────────────

export function calcSavingsRateImpact(profile, rateRange = [0.05, 0.70]) {
  const results = []
  const [lo, hi] = rateRange
  const steps = 20

  for (let i = 0; i <= steps; i++) {
    const rate = lo + (hi - lo) * (i / steps)
    const afterTax = (profile.income?.salary ?? 60000) * (1 - estimateTaxRate(profile.income?.salary ?? 60000))
    const annualSavings = afterTax * rate
    const annualExpenses = afterTax * (1 - rate)
    const fireNum = calcFIRENumber(annualExpenses)
    const years = calcYearsToFIRE(
      profile.financial?.totalPortfolio ?? 0,
      annualSavings,
      fireNum,
      profile.assumptions?.returnRate ?? DEFAULTS.returnRate
    )
    results.push({
      rate,
      rateLabel: fmt.percent(rate, 0),
      fireAge: Math.min(profile.currentAge + years, 100),
      yearsToFIRE: Math.min(years, 80),
    })
  }

  return results
}

// ─── Account Contribution Guidance ────────────────────────────────────────────

export const ACCOUNT_LIMITS_2026 = {
  k401: { employee: 23500, catchup: 7500, catchupAge: 50 },
  rothIRA: { limit: 7000, catchup: 1000, catchupAge: 50, incomeLimit: 161000 },
  hsa: { individual: 4300, family: 8550 },
  fsa: { limit: 3300 },
}

export function getAccountGuidance(profile) {
  const { currentAge, income, financial } = profile
  const salary = income?.salary ?? 0
  const k401Balance = financial?.accounts?.k401 ?? 0
  const rothBalance = financial?.accounts?.rothIRA ?? 0
  const hsaBalance = financial?.accounts?.hsa ?? 0

  const limit401k = ACCOUNT_LIMITS_2026.k401.employee + (currentAge >= 50 ? ACCOUNT_LIMITS_2026.k401.catchup : 0)
  const limitRoth = ACCOUNT_LIMITS_2026.rothIRA.limit + (currentAge >= 50 ? ACCOUNT_LIMITS_2026.rothIRA.catchup : 0)
  const limitHSA = ACCOUNT_LIMITS_2026.hsa.individual

  const currentContrib401k = financial?.contributions?.k401 ?? 0
  const currentContribRoth = financial?.contributions?.roth ?? 0
  const currentContribHSA = financial?.contributions?.hsa ?? 0

  const room401k = Math.max(0, limit401k - currentContrib401k)
  const roomRoth = Math.max(0, limitRoth - currentContribRoth)
  const roomHSA = Math.max(0, limitHSA - currentContribHSA)

  const taxSavings401k = estimateTaxSavings401k(salary, Math.min(room401k, salary))
  const eligibleRoth = salary < ACCOUNT_LIMITS_2026.rothIRA.incomeLimit
  const backdoorEligible = salary >= ACCOUNT_LIMITS_2026.rothIRA.incomeLimit

  return {
    k401: { limit: limit401k, current: currentContrib401k, room: room401k, balance: k401Balance, taxSavings: taxSavings401k },
    rothIRA: { limit: limitRoth, current: currentContribRoth, room: roomRoth, balance: rothBalance, eligible: eligibleRoth, backdoor: backdoorEligible },
    hsa: { limit: limitHSA, current: currentContribHSA, room: roomHSA, balance: hsaBalance },
  }
}

// ─── Contextual Insights ───────────────────────────────────────────────────────

export function generateInsights(profile, projection) {
  const insights = []
  if (!projection || projection.length === 0) return insights

  const { currentAge, income, savings, financial, retirementAge, assumptions } = profile
  const salary = income?.salary ?? 0
  const savingsRate = savings?.savingsRate ?? 0.15
  const returnRate = assumptions?.returnRate ?? DEFAULTS.returnRate
  const currentPortfolio = financial?.totalPortfolio ?? 0

  const now = projection[0]
  const fireNum = now?.fireNumber ?? 0
  const coast = calcCoastFIRE(fireNum, returnRate, (retirementAge ?? 65) - currentAge)

  // Savings rate insight
  if (savingsRate < 0.20) {
    const base = calcYearsToFIRE(currentPortfolio, now?.annualSavings ?? 0, fireNum, returnRate)
    const hypothetical = calcYearsToFIRE(
      currentPortfolio,
      (income?.salary ?? 0) * (1 - estimateTaxRate(salary)) * 0.30,
      fireNum,
      returnRate
    )
    insights.push({
      type: 'savings_rate',
      severity: 'info',
      title: 'Savings Rate Opportunity',
      body: `At your current ${fmt.percent(savingsRate)} savings rate, FIRE is projected at age ${Math.round(currentAge + base)}. Increasing to 30% would bring it to age ${Math.round(currentAge + hypothetical)}  -  a difference of ${Math.round(base - hypothetical)} years.`,
    })
  }

  // High-interest debt
  const highDebt = (financial?.debts ?? []).filter(d => d.rate > 0.08)
  for (const d of highDebt) {
    insights.push({
      type: 'high_interest_debt',
      severity: 'warning',
      title: `High-Interest Debt Alert`,
      body: `Your ${d.name} at ${fmt.percent(d.rate)} interest costs more than your expected ${fmt.percent(returnRate)} investment return. Paying it off is a guaranteed ${fmt.percent(d.rate)} return.`,
    })
  }

  // 401k not maxed
  const guidance = getAccountGuidance(profile)
  if (guidance.k401.room > 1000) {
    insights.push({
      type: '401k_room',
      severity: 'info',
      title: 'Unused 401k Contribution Room',
      body: `You have ${fmt.currency(guidance.k401.room)} of 401k room remaining this year. Maxing it would save approximately ${fmt.currency(guidance.k401.taxSavings)} in taxes this year alone.`,
    })
  }

  // Excess cash
  const cashBalance = financial?.accounts?.cash ?? 0
  const emergencyFundTarget = (salary / 12) * 6
  if (cashBalance > emergencyFundTarget * 1.5) {
    const excess = cashBalance - emergencyFundTarget
    const tenYearGrowth = excess * Math.pow(1 + returnRate, 10) - excess
    insights.push({
      type: 'cash_drag',
      severity: 'warning',
      title: 'Cash Drag',
      body: `You have ~${fmt.currency(excess)} sitting beyond your emergency fund. If invested at ${fmt.percent(returnRate)} real return, that could grow to an additional ${fmt.currency(tenYearGrowth)} over 10 years.`,
    })
  }

  // CoastFIRE achieved
  if (currentPortfolio >= coast) {
    insights.push({
      type: 'coastfire',
      severity: 'success',
      title: 'CoastFIRE Achieved!',
      body: `You've already reached CoastFIRE (${fmt.currency(coast, true)}). You could stop contributing entirely today and still retire at age ${retirementAge ?? 65} based on compound growth alone.`,
    })
  }

  // Young investor compounding
  if (currentAge <= 25 && currentPortfolio < 10000) {
    insights.push({
      type: 'compounding',
      severity: 'info',
      title: 'The Power of Starting Now',
      body: `Investing just $500/month starting today would grow to ${fmt.currency(500 * 12 * ((Math.pow(1 + returnRate, 65 - currentAge) - 1) / returnRate), true)} by age 65  -  purely from compound growth. Time is your biggest asset.`,
    })
  }

  return insights
}
