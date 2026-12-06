// Explicit value states (approved rule: missing data is NEVER zero).
//   'value'   – a finite number other than 0
//   'zero'    – a genuine, reported zero
//   'missing' – null / undefined / '' / NaN / non-finite  (not collected, not published, or not loaded)
export const UNAVAILABLE = '—'

export function toNumber(value) {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'boolean') return null
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : null
}

export function valueState(value) {
  const n = toNumber(value)
  if (n === null) return 'missing'
  return n === 0 ? 'zero' : 'value'
}

/** Sum of the known values only. total is null when nothing is known (never 0). */
export function sumKnown(values) {
  let total = 0
  let known = 0
  let missing = 0
  for (const v of values) {
    const n = toNumber(v)
    if (n === null) missing += 1
    else { total += n; known += 1 }
  }
  return { total: known ? total : null, known, missing }
}

export function maxKnown(values) {
  const nums = values.map(toNumber).filter((n) => n !== null)
  return nums.length ? Math.max(...nums) : null
}

export function medianKnown(values) {
  const nums = values.map(toNumber).filter((n) => n !== null).sort((a, b) => a - b)
  if (!nums.length) return null
  const mid = Math.floor(nums.length / 2)
  return nums.length % 2 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2
}

/** numerator / denominator × 100; null if either is missing or the denominator is 0. */
export function ratioPct(numerator, denominator) {
  const n = toNumber(numerator)
  const d = toNumber(denominator)
  if (n === null || d === null || d === 0) return null
  return (n / d) * 100
}
