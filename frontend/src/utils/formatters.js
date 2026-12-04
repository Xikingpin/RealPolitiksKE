export const numberOrZero = (value) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

export const formatCompactKES = (value, options = {}) => {
  const n = numberOrZero(value)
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
  const n = numberOrZero(value)
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(2)}B`
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(2)}M`
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(1)}K`
  return n.toLocaleString('en-KE', { maximumFractionDigits: 0 })
}

export const formatPercent = (value, decimals = 1) => `${numberOrZero(value).toFixed(decimals)}%`

export const formatDate = (value, options = {}) => {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-KE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).toUpperCase()
}

export const parseJson = (value, fallback = null) => {
  if (!value) return fallback
  if (typeof value !== 'string') return value
  try { return JSON.parse(value) } catch { return fallback }
}
