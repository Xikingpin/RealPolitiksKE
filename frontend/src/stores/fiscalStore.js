import { defineStore } from 'pinia'
import {
  getFiscalYears,
  getCurrentFiscalYear,
  getBudget,
  getBudgetHistory,
  getMacro,
  getMacroHistory,
  getDefense,
  getDefenseHistory,
  getGazette,
  getParliament,
} from '../api/index.js'
import { useCountyStore } from './countyStore.js'
import { useUiStore } from './uiStore.js'
import { numberOrZero } from '../utils/formatters.js'

const unwrap = (response) => response?.data?.data
const macroValue = (macro, ...keys) => {
  for (const key of keys) {
    if (macro?.[key]?.value !== undefined && macro[key].value !== null) return numberOrZero(macro[key].value)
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
    defenseData: null,
    defenseHistory: [],
    gazette: [],
    parliament: [],
    loading: false,
    error: null,
    sectionErrors: {},
  }),
  getters: {
    gdpGrowth: (state) => macroValue(state.macroData, 'GDP_GROWTH'),
    inflation: (state) => macroValue(state.macroData, 'INFLATION_AVG', 'INFLATION'),
    population: (state) => macroValue(state.macroData, 'POPULATION'),
    nominalGdp: (state) => macroValue(state.macroData, 'GDP_NOMINAL', 'GDP'),
    publicDebt: (state) => state.currentBudget?.public_debt == null ? null : numberOrZero(state.currentBudget.public_debt),
    deficit: (state) => state.currentBudget?.fiscal_deficit == null ? null : numberOrZero(state.currentBudget.fiscal_deficit),
    treasuryBalance: (state) => {
      if (state.currentBudget?.revenue_actual == null || state.currentBudget?.actual_expenditure == null) return null
      return numberOrZero(state.currentBudget.revenue_actual) - numberOrZero(state.currentBudget.actual_expenditure)
    },
    executionRate: (state) => state.currentBudget?.execution_rate == null ? null : numberOrZero(state.currentBudget.execution_rate),
    debtToGdp: (state) => {
      const published = macroValue(state.macroData, 'DEBT_TO_GDP')
      if (published != null) return published
      const gdp = macroValue(state.macroData, 'GDP_NOMINAL', 'GDP')
      const debt = state.currentBudget?.public_debt
      return gdp > 0 && debt != null ? (numberOrZero(debt) / gdp) * 100 : null
    },
    selectedYearIndex: (state) => state.fiscalYears.findIndex((y) => y.fiscal_year === state.currentYear),
  },
  actions: {
    async initialize() {
      this.loading = true
      this.error = null
      try {
        const [years, current, budgetHistory, gdpGrowth, inflation, population, nominalGdp, defenseHistory] = await Promise.all([
          getFiscalYears(),
          getCurrentFiscalYear().catch(() => ({ data: { data: null } })),
          getBudgetHistory(),
          getMacroHistory('GDP_GROWTH').catch(() => ({ data: { data: [] } })),
          getMacroHistory('INFLATION').catch(() => ({ data: { data: [] } })),
          getMacroHistory('POPULATION').catch(() => ({ data: { data: [] } })),
          getMacroHistory('GDP_NOMINAL').catch(() => ({ data: { data: [] } })),
          getDefenseHistory().catch(() => ({ data: { data: [] } })),
        ])

        this.fiscalYears = unwrap(years) || []
        this.budgetHistory = unwrap(budgetHistory) || []
        this.defenseHistory = unwrap(defenseHistory) || []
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
          getDefense(year),
          getGazette(year),
          getParliament(year),
          countyStore.fetchCounties(year),
          countyStore.fetchAllocations(year),
        ])

        const [budget, macro, defense, gazette, parliament] = responses
        this.currentBudget = budget.status === 'fulfilled' ? unwrap(budget.value) || null : null
        this.macroData = macro.status === 'fulfilled' ? unwrap(macro.value) || {} : {}
        this.defenseData = defense.status === 'fulfilled' ? unwrap(defense.value) || null : null
        const gazetteData = gazette.status === 'fulfilled' ? unwrap(gazette.value) : null
        const parliamentData = parliament.status === 'fulfilled' ? unwrap(parliament.value) : null
        this.gazette = Array.isArray(gazetteData) ? gazetteData : gazetteData?.records || []
        this.parliament = Array.isArray(parliamentData) ? parliamentData : parliamentData?.records || []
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
