import { defineStore } from 'pinia'
import {
  getFiscalYears,
  getCurrentFiscalYear,
  getBudget,
  getBudgetHistory,
  getMacro,
  getMacroHistory,
} from '../api/index.js'
import { useCountyStore } from './countyStore.js'
import { useUiStore } from './uiStore.js'
import { toNumber, ratioPct } from '../utils/valueState.js'
import { revenueMinusExpenditure } from '../utils/derived.js'

const unwrap = (response) => response?.data?.data
const macroValue = (macro, ...keys) => {
  for (const key of keys) {
    const n = toNumber(macro?.[key]?.value)
    if (n !== null) return n
  }
  return null
}

export const useFiscalStore = defineStore('fiscal', {
  state: () => ({
    fiscalYears: [],
    currentYear: null,
    currentBudget: null,
    budgetHistory: [],
    macroData: {},
    macroHistory: {
      GDP_GROWTH: [],
      INFLATION_AVG: [],
      POPULATION: [],
      GDP_NOMINAL: [],
    },
    loading: false,
    error: null,
    sectionErrors: {},
  }),
  getters: {
    gdpGrowth: (state) => macroValue(state.macroData, 'GDP_GROWTH'),
    inflation: (state) => macroValue(state.macroData, 'INFLATION_AVG', 'INFLATION'),
    population: (state) => macroValue(state.macroData, 'POPULATION'),
    nominalGdp: (state) => macroValue(state.macroData, 'GDP_NOMINAL', 'GDP'),
    publicDebt: (state) => toNumber(state.currentBudget?.public_debt),
    deficit: (state) => toNumber(state.currentBudget?.fiscal_deficit),
    currentFiscalYearRecord: (state) => state.fiscalYears.find((y) => y.fiscal_year === state.currentYear) || null,
    // Decision A6: no headline "treasury balance". The only revenue-minus-expenditure figure is this
    // DERIVED object (formula, scope, period, inputs) or null when an input is missing.
    derivedRevenueMinusExpenditure() {
      return revenueMinusExpenditure(this.currentBudget, this.currentFiscalYearRecord)
    },
    executionRate: (state) => toNumber(state.currentBudget?.execution_rate),
    debtToGdp: (state) => {
      const published = macroValue(state.macroData, 'DEBT_TO_GDP')
      if (published != null) return published
      return ratioPct(state.currentBudget?.public_debt, macroValue(state.macroData, 'GDP_NOMINAL', 'GDP'))
    },
    debtToGdpBasis() {
      if (macroValue(this.macroData, 'DEBT_TO_GDP') != null) return { kind: 'published', formula: null }
      const ratio = ratioPct(this.currentBudget?.public_debt, macroValue(this.macroData, 'GDP_NOMINAL', 'GDP'))
      return ratio === null ? null : { kind: 'derived', formula: 'public_debt ÷ nominal GDP × 100' }
    },
    selectedYearIndex: (state) => state.fiscalYears.findIndex((y) => y.fiscal_year === state.currentYear),
  },
  actions: {
    async initialize() {
      this.loading = true
      this.error = null
      try {
        const [years, current, budgetHistory, gdpGrowth, inflation, population, nominalGdp] = await Promise.all([
          getFiscalYears(),
          getCurrentFiscalYear().catch(() => ({ data: { data: null } })),
          getBudgetHistory(),
          getMacroHistory('GDP_GROWTH').catch(() => ({ data: { data: [] } })),
          getMacroHistory('INFLATION').catch(() => ({ data: { data: [] } })),
          getMacroHistory('POPULATION').catch(() => ({ data: { data: [] } })),
          getMacroHistory('GDP_NOMINAL').catch(() => ({ data: { data: [] } })),
        ])

        this.fiscalYears = unwrap(years) || []
        this.budgetHistory = unwrap(budgetHistory) || []
        this.macroHistory.GDP_GROWTH = unwrap(gdpGrowth) || []
        this.macroHistory.INFLATION_AVG = unwrap(inflation) || []
        this.macroHistory.POPULATION = unwrap(population) || []
        this.macroHistory.GDP_NOMINAL = unwrap(nominalGdp) || []

        const currentFiscal = unwrap(current)
        const historyYear = this.budgetHistory.at(-1)?.fiscal_year
        const candidate = currentFiscal?.fiscal_year || historyYear || this.fiscalYears.at(-1)?.fiscal_year
        const usable = this.budgetHistory.some((row) => row.fiscal_year === candidate) ? candidate : historyYear
        this.setCurrentYear(usable || this.fiscalYears.at(-1)?.fiscal_year || null)

        if (this.currentYear) await this.fetchYearData(this.currentYear)
      } catch (error) {
        this.error = error.response?.data?.error?.message || error.message
        throw error
      } finally {
        this.loading = false
      }
    },
    setCurrentYear(year) {
      this.currentYear = year
      useUiStore().setYear(year)
    },
    async fetchYearData(year) {
      if (!year) return
      this.loading = true
      this.error = null
      try {
        const countyStore = useCountyStore()
        const responses = await Promise.allSettled([
          getBudget(year),
          getMacro(year),
          countyStore.fetchCounties(year),
          countyStore.fetchAllocations(year),
        ])

        const [budget, macro] = responses
        this.currentBudget = budget.status === 'fulfilled' ? unwrap(budget.value) || null : null
        this.macroData = macro.status === 'fulfilled' ? unwrap(macro.value) || {} : {}
        this.sectionErrors = Object.fromEntries(
          responses
            .map((result, index) => [index, result])
            .filter(([, result]) => result.status === 'rejected')
            .map(([index, result]) => [index, result.reason?.response?.data?.error?.message || result.reason?.message || 'Request failed'])
        )
        this.setCurrentYear(year)
      } finally {
        this.loading = false
      }
    },
  },
})
