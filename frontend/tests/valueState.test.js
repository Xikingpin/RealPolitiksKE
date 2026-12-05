import { describe, it, expect } from 'vitest'
import { toNumber, valueState, sumKnown, maxKnown, medianKnown, ratioPct, UNAVAILABLE } from '../src/utils/valueState.js'
import { formatCompactKES, formatCompactNumber, formatPercent, formatDate, formatFiscalPeriod } from '../src/utils/formatters.js'
import { revenueMinusExpenditure } from '../src/utils/derived.js'

describe('toNumber / valueState: missing is never zero', () => {
  it.each([[null], [undefined], [''], [NaN], [Infinity], ['abc'], [true]])('treats %s as missing', (v) => {
    expect(toNumber(v)).toBeNull()
    expect(valueState(v)).toBe('missing')
  })
  it('keeps a reported zero distinct from missing', () => {
    expect(toNumber(0)).toBe(0)
    expect(toNumber('0')).toBe(0)
    expect(valueState(0)).toBe('zero')
    expect(valueState('0.0')).toBe('zero')
    expect(valueState(12.5)).toBe('value')
  })
})

describe('aggregation helpers ignore missing, never invent zero', () => {
  it('sumKnown returns null total when nothing is known', () => {
    expect(sumKnown([null, undefined, ''])).toEqual({ total: null, known: 0, missing: 3 })
  })
  it('sumKnown sums known values and counts the gaps', () => {
    expect(sumKnown([10, null, '5', 0])).toEqual({ total: 15, known: 3, missing: 1 })
  })
  it('maxKnown / medianKnown skip missing and return null when empty', () => {
    expect(maxKnown([null, 3, 9, undefined])).toBe(9)
    expect(maxKnown([null])).toBeNull()
    expect(medianKnown([1, null, 3, 100])).toBe(3)
    expect(medianKnown([2, 4, null, 6, 8])).toBe(5)
    expect(medianKnown([])).toBeNull()
  })
  it('ratioPct is null for missing inputs or a zero denominator', () => {
    expect(ratioPct(5, 0)).toBeNull()
    expect(ratioPct(null, 10)).toBeNull()
    expect(ratioPct(10, null)).toBeNull()
    expect(ratioPct(0, 10)).toBe(0)
    expect(ratioPct(25, 50)).toBe(50)
  })
})

describe('formatters', () => {
  it('render missing as the unavailable marker, not zero', () => {
    for (const v of [null, undefined, '', NaN]) {
      expect(formatCompactKES(v)).toBe(UNAVAILABLE)
      expect(formatCompactNumber(v)).toBe(UNAVAILABLE)
      expect(formatPercent(v)).toBe(UNAVAILABLE)
    }
  })
  it('render a genuine zero as zero', () => {
    expect(formatPercent(0, 2)).toBe('0.00%')
    expect(formatCompactKES(0)).toBe('KES 0')
    expect(formatCompactNumber(0)).toBe('0')
  })
  it('format magnitudes and negatives', () => {
    expect(formatCompactKES(1.4e12)).toBe('KES 1.40T')
    expect(formatCompactKES(-2.5e9)).toBe('-KES 2.50B')
    expect(formatCompactKES(3.2e6, { decimals: 1 })).toBe('KES 3.2M')
  })
  it('no longer exports numberOrZero', async () => {
    const mod = await import('../src/utils/formatters.js')
    expect(mod.numberOrZero).toBeUndefined()
  })
  it('formats fiscal-year start/end explicitly and degrades to unavailable', () => {
    expect(formatFiscalPeriod({ start_date: '2013-07-01', end_date: '2014-06-30' })).toBe('01 JUL 2013 – 30 JUN 2014')
    expect(formatFiscalPeriod({})).toBe(UNAVAILABLE)
    expect(formatDate('not a date')).toBe(UNAVAILABLE)
  })
})

describe('revenueMinusExpenditure (decision A6)', () => {
  const fy = { fiscal_year: '2013/14', start_date: '2013-07-01', end_date: '2014-06-30' }
  const budget = { revenue_actual: '928840000000', actual_expenditure: 1139000000000, source_document: 'CoB NG BIRR FY2013/14', source_table: 'Table 3.8' }
  it('is labelled DERIVED and carries formula, scope, period and inputs', () => {
    const d = revenueMinusExpenditure(budget, fy)
    expect(d.evidenceClass).toBe('DERIVED')
    expect(d.value).toBe(928840000000 - 1139000000000)
    expect(d.formula).toMatch(/revenue.*−.*expenditure/i)
    expect(d.scope).toMatch(/Not the published fiscal deficit/)
    expect(d.period).toEqual({ label: '2013/14', start: '2013-07-01', end: '2014-06-30' })
    expect(d.inputs).toHaveLength(2)
  })
  it('returns null (not a number) when either input is missing', () => {
    expect(revenueMinusExpenditure({ revenue_actual: null, actual_expenditure: 5 }, fy)).toBeNull()
    expect(revenueMinusExpenditure({ revenue_actual: 5 }, fy)).toBeNull()
    expect(revenueMinusExpenditure(null, fy)).toBeNull()
  })
  it('a reported zero input is respected', () => {
    expect(revenueMinusExpenditure({ revenue_actual: 0, actual_expenditure: 0 }, fy).value).toBe(0)
  })
})
