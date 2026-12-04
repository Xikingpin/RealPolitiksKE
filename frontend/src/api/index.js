import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { Accept: 'application/json' },
})

export const getFiscalYears = () => api.get('/fiscal-years')
export const getCurrentFiscalYear = () => api.get('/fiscal-years/current')
export const getBudgetHistory = () => api.get('/budget/history')
export const getBudget = (year) => api.get(`/budget/${encodeURIComponent(year)}`)
export const getMacro = (year) => api.get(`/macro/${encodeURIComponent(year)}`)
export const getMacroHistory = (indicator) => api.get(`/macro/indicators/${encodeURIComponent(indicator)}/history`)
export const getCounties = (year) => api.get('/counties', { params: year ? { year } : {} })
export const getCounty = (code, year) => api.get(`/counties/${encodeURIComponent(code)}`, { params: year ? { year } : {} })
export const getCountyAllocations = (year) => api.get(`/county-allocations/year/${encodeURIComponent(year)}`)
export const getGazette = (year) => api.get(`/gazette/year/${encodeURIComponent(year)}`)
export const getDefense = (year) => api.get(`/defense/${encodeURIComponent(year)}`)
export const getDefenseHistory = () => api.get('/defense/history')
export const getParliament = (year) => api.get(`/parliament/year/${encodeURIComponent(year)}`)

// Enrichment layers (population, GDP, poverty, health, agriculture, budget execution, national projects)
export const getCountyEconomy = (code) => api.get(`/county-economy/${encodeURIComponent(code)}`)
export const getCountyEconomyMap = (metric, year) => api.get('/county-economy/map', { params: { metric, year } })
export const getCountyHealth = (code) => api.get(`/county-health/${encodeURIComponent(code)}`)
export const getCountyHealthMap = (year) => api.get('/county-health', { params: { year } })
export const getCountyCrops = (code, crop) => api.get(`/county-agriculture/${encodeURIComponent(code)}/crops`, { params: crop ? { crop } : {} })
export const getCountyCropMap = (crop, year) => api.get('/county-agriculture/crops/map', { params: { crop, year } })
export const getCountyLivestock = (code) => api.get(`/county-agriculture/${encodeURIComponent(code)}/livestock`)
export const getCountyBudgetPerformance = (code, fiscalYear) => api.get(`/county-budget-performance/${encodeURIComponent(code)}`, { params: fiscalYear ? { fiscal_year: fiscalYear } : {} })
export const getCountyExecutionMap = (fiscalYear) => api.get('/county-budget-performance/map', { params: fiscalYear ? { fiscal_year: fiscalYear } : {} })
export const getNationalProjects = (fiscalYear, department) => api.get('/national-projects', { params: { fiscal_year: fiscalYear, department } })

// Agriculture national aggregates (added in the design-implementation pass)
export const getNationalCropSeries = (crop) => api.get('/county-agriculture/crops/national', { params: { crop } })
export const getNationalLivestock = (year) => api.get('/county-agriculture/livestock/national', { params: { year } })

export const getHealth = () => axios.get(`${api.defaults.baseURL.replace(/\/api$/, '')}/health`)

export default api

// Provenance-first FY2013/14 archive (source rows, QA and register data).
export const getFinanceArchiveOverview = (year) => api.get(`/finance-archive/${encodeURIComponent(year)}/overview`)
export const getFinanceArchiveDatasets = (year) => api.get(`/finance-archive/${encodeURIComponent(year)}/datasets`)
export const getFinanceArchiveDataset = (year, datasetKey, params = {}) => api.get(`/finance-archive/${encodeURIComponent(year)}/datasets/${encodeURIComponent(datasetKey)}`, { params })
export const getFinanceArchiveSources = (year) => api.get(`/finance-archive/${encodeURIComponent(year)}/sources`)
