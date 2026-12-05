import { defineStore } from 'pinia'
import { toNumber } from '../utils/valueState.js'
import {
  getCountyEconomy, getCountyEconomyMap, getCountyHealth, getCountyHealthMap,
  getCountyCrops, getCountyCropMap, getCountyLivestock,
  getCountyBudgetPerformance, getCountyExecutionMap, getNationalProjects,
} from '../api/index.js'

// Map layers available beyond the original allocation/disbursed/execution trio.
// key -> { label, fetch(year) -> [{county_code, value, is_estimated}], format }
export const ENRICHMENT_LAYERS = {
  population: { label: 'Population', metric: 'population' },
  gdp_per_capita: { label: 'GDP per capita', metric: 'gdp_per_capita' },
  poverty: { label: 'Poverty rate', metric: 'poverty' },
  health_facilities: { label: 'Health facilities' },
  crop_yield: { label: 'Crop yield (maize)' },
  cgbirr_execution: { label: 'County finance performance (CoB reported)' },
}

export const useEnrichmentStore = defineStore('enrichment', {
  state: () => ({
    mapMetricValues: {}, // county_code -> { value, is_estimated }
    mapMetricLoading: false,
    mapCropSelection: 'maize',

    countyEconomy: null,
    countyHealth: null,
    countyCrops: null,
    countyLivestock: null,
    countyBudget: null,
    tabLoading: false,

    nationalProjects: [],
    nationalProjectsLoading: false,
  }),

  actions: {
    async fetchMapLayer(layerKey, calendarYear, fiscalYearStr) {
      if (!(layerKey in ENRICHMENT_LAYERS)) { this.mapMetricValues = {}; return }
      this.mapMetricLoading = true
      try {
        let rows = []
        if (layerKey === 'health_facilities') {
          const r = await getCountyHealthMap(calendarYear)
          rows = (r.data.data || []).map((d) => ({ county_code: d.county_code, value: d.total_facilities, is_estimated: d.is_estimated }))
        } else if (layerKey === 'crop_yield') {
          const r = await getCountyCropMap(this.mapCropSelection, calendarYear)
          rows = (r.data.data || []).map((d) => ({ county_code: d.county_code, value: d.yield_tonnes_per_ha, is_estimated: d.is_estimated }))
        } else if (layerKey === 'cgbirr_execution') {
          const r = await getCountyExecutionMap(fiscalYearStr)
          rows = (r.data.data || []).map((d) => ({ county_code: d.county_code, value: d.execution_rate_pct, is_estimated: false }))
        } else {
          const r = await getCountyEconomyMap(ENRICHMENT_LAYERS[layerKey].metric, calendarYear)
          rows = (r.data.data || []).map((d) => ({ county_code: d.county_code, value: d.value, is_estimated: d.is_estimated }))
        }
        const lookup = {}
        for (const row of rows) lookup[row.county_code] = { value: toNumber(row.value), is_estimated: !!row.is_estimated }
        this.mapMetricValues = lookup
      } catch (e) {
        this.mapMetricValues = {}
      } finally {
        this.mapMetricLoading = false
      }
    },

    async fetchCountyTabs(countyCode, fiscalYear) {
      this.tabLoading = true
      this.countyEconomy = this.countyHealth = this.countyCrops = this.countyLivestock = this.countyBudget = null
      try {
        const [economy, health, crops, livestock, budget] = await Promise.allSettled([
          getCountyEconomy(countyCode),
          getCountyHealth(countyCode),
          getCountyCrops(countyCode),
          getCountyLivestock(countyCode),
          getCountyBudgetPerformance(countyCode, fiscalYear),
        ])
        if (economy.status === 'fulfilled') this.countyEconomy = economy.value.data.data
        if (health.status === 'fulfilled') this.countyHealth = health.value.data.data
        if (crops.status === 'fulfilled') this.countyCrops = crops.value.data.data
        if (livestock.status === 'fulfilled') this.countyLivestock = livestock.value.data.data
        if (budget.status === 'fulfilled') this.countyBudget = budget.value.data.data
      } finally {
        this.tabLoading = false
      }
    },

    async fetchNationalProjects(fiscalYear, department) {
      this.nationalProjectsLoading = true
      try {
        const r = await getNationalProjects(fiscalYear, department)
        this.nationalProjects = r.data.data || []
      } catch (e) {
        this.nationalProjects = []
      } finally {
        this.nationalProjectsLoading = false
      }
    },

    clearCountyTabs() {
      this.countyEconomy = this.countyHealth = this.countyCrops = this.countyLivestock = this.countyBudget = null
    },
  },
})
