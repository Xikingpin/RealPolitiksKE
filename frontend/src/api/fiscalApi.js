import api from './index.js'

export const getFiscalYears = () => api.get('/fiscal-years')
export const getCurrentFiscalYear = () => api.get('/fiscal-years/current')
export const getBudget = (year) => api.get(`/budget/${encodeURIComponent(year)}`)
export const getBudgetHistory = () => api.get('/budget/history')
export const getMacro = (year) => api.get(`/macro/${encodeURIComponent(year)}`)
export const getMacroHistory = (indicator) => api.get(`/macro/indicators/${encodeURIComponent(indicator)}/history`)
export const getDefense = (year) => api.get(`/defense/${encodeURIComponent(year)}`)
export const getDefenseHistory = () => api.get('/defense/history')
export const getGazette = (year) => api.get(`/gazette/year/${encodeURIComponent(year)}`)
export const getParliament = (year) => api.get(`/parliament/year/${encodeURIComponent(year)}`)
