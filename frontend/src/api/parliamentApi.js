import api from './index.js'

export const getParliamentByYear = (year) =>
  api.get(`/parliament/year/${encodeURIComponent(year)}`)
