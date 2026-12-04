import api from './index.js'

export const getCounties = (year) => api.get('/counties', { params: year ? { year } : {} })
export const getCounty = (code, year) => api.get(`/counties/${encodeURIComponent(code)}`, { params: year ? { year } : {} })
export const getCountyAllocations = (year) => api.get(`/county-allocations/year/${encodeURIComponent(year)}`)
export const getCountyAllocationsForCounty = (code, year) =>
  api.get(`/county-allocations/county/${encodeURIComponent(code)}/year/${encodeURIComponent(year)}`)
