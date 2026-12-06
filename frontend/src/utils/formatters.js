import { toNumber, UNAVAILABLE } from './valueState.js'

export { UNAVAILABLE }

// NOTE: there is intentionally no numberOrZero(). Missing values render as "—";
// a reported zero renders as zero.
export const formatCompactKES = (value, options = {}) => {
  const n = toNumber(value)
  if (n === null) return UNAVAILABLE
  const decimals = options.decimals ?? 2
  const absolute = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  if (absolute >= 1e12) return `${sign}KES ${(absolute / 1e12).toFixed(decimals)}T`
  if (absolute >= 1e9) return `${sign}KES ${(absolute / 1e9).toFixed(decimals)}B`
  if (absolute >= 1e6) return `${sign}KES ${(absolute / 1e6).toFixed(decimals)}M`
  if (absolute >= 1e3) return `${sign}KES ${(absolute / 1e3).toFixed(decimals)}K`
  return `KES ${n.toLocaleString('en-KE', { maximumFractionDigits: decimals })}`
}

export const formatCompactNumber = (value) => {
  const n = toNumber(value)
  if (n === null) return UNAVAILABLE
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(2)}B`
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(2)}M`
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(1)}K`
  return n.toLocaleString('en-KE', { maximumFractionDigits: 0 })
}

export const formatPercent = (value, decimals = 1) => {
  const n = toNumber(value)
  return n === null ? UNAVAILABLE : `${n.toFixed(decimals)}%`
}

export const formatDate = (value, options = {}) => {
  if (!value) return UNAVAILABLE
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return UNAVAILABLE
  return date.toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric', ...options }).toUpperCase()
}

/** "1 JUL 2013 – 30 JUN 2014" from a fiscal_years record (explicit FY start/end dates, decision A6). */
export const formatFiscalPeriod = (fy) => {
  if (!fy?.start_date || !fy?.end_date) return UNAVAILABLE
  return `${formatDate(fy.start_date, { timeZone: 'UTC' })} – ${formatDate(fy.end_date, { timeZone: 'UTC' })}`
}

export const parseJson = (value, fallback = null) => {
  if (!value) return fallback
  if (typeof value !== 'string') return value
  try { return JSON.parse(value) } catch { return fallback }
}
