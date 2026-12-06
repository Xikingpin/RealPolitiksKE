import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const ok = (data) => Promise.resolve({ data: { success: true, data } })
const api = vi.hoisted(() => ({}))
const empty = () => Promise.resolve({ data: { data: [] } })
vi.mock('../src/api/index.js', () => ({
  getFiscalYears: (...a) => (api.getFiscalYears ?? empty)(...a), getCurrentFiscalYear: (...a) => (api.getCurrentFiscalYear ?? empty)(...a),
  getBudget: (...a) => (api.getBudget ?? empty)(...a), getBudgetHistory: (...a) => (api.getBudgetHistory ?? empty)(...a),
  getMacro: (...a) => (api.getMacro ?? empty)(...a), getMacroHistory: (...a) => (api.getMacroHistory ?? empty)(...a),
  getCounties: (...a) => (api.getCounties ?? empty)(...a), getCounty: (...a) => (api.getCounty ?? empty)(...a),
  getCountyAllocations: (...a) => (api.getCountyAllocations ?? empty)(...a),
  getCountyEconomyMap: (...a) => (api.getCountyEconomyMap ?? empty)(...a), getCountyHealthMap: (...a) => (api.getCountyHealthMap ?? empty)(...a),
  getCountyCropMap: (...a) => (api.getCountyCropMap ?? empty)(...a), getCountyExecutionMap: (...a) => (api.getCountyExecutionMap ?? empty)(...a),
}))

import { useFiscalStore } from '../src/stores/fiscalStore.js'
import { useEnrichmentStore } from '../src/stores/enrichmentStore.js'
import { useCountyStore } from '../src/stores/countyStore.js'

beforeEach(() => { setActivePinia(createPinia()); for (const k of Object.keys(api)) delete api[k] })

describe('fiscalStore', () => {
  it('has no treasuryBalance headline and no Defence/Gazette/Parliament state (decisions A3, A6, A7)', () => {
    const s = useFiscalStore()
    expect('treasuryBalance' in s).toBe(false)
    for (const k of ['defenseData', 'defenseHistory', 'gazette', 'parliament']) expect(k in s.$state).toBe(false)
  })
  it('never requests /defense, /gazette or /parliament when loading a year', async () => {
    const s = useFiscalStore()
    api.getBudget = vi.fn(() => ok({ revenue_actual: null }))
    api.getMacro = vi.fn(() => ok({}))
    api.getCounties = vi.fn(() => ok([]))
    await s.fetchYearData('2013/14')
    for (const banned of ['getDefense', 'getDefenseHistory', 'getGazette', 'getParliament']) expect(api[banned]).toBeUndefined()
  })
  it('macro and budget getters return null for missing values, not 0', () => {
    const s = useFiscalStore()
    s.macroData = { GDP_GROWTH: { value: null }, INFLATION_AVG: { value: '' } }
    s.currentBudget = { public_debt: null, fiscal_deficit: undefined, execution_rate: null }
    expect(s.gdpGrowth).toBeNull(); expect(s.inflation).toBeNull(); expect(s.population).toBeNull()
    expect(s.publicDebt).toBeNull(); expect(s.deficit).toBeNull(); expect(s.executionRate).toBeNull(); expect(s.debtToGdp).toBeNull()
  })
  it('keeps a reported zero distinct from missing', () => {
    const s = useFiscalStore()
    s.macroData = { GDP_GROWTH: { value: '0' } }
    expect(s.gdpGrowth).toBe(0)
  })
  it('derives debt/GDP only from real inputs and states its basis', () => {
    const s = useFiscalStore()
    s.macroData = { GDP_NOMINAL: { value: 5000 } }
    s.currentBudget = { public_debt: 2500 }
    expect(s.debtToGdp).toBe(50)
    expect(s.debtToGdpBasis).toEqual({ kind: 'derived', formula: 'public_debt ÷ nominal GDP × 100' })
    s.macroData = { DEBT_TO_GDP: { value: 48.2 }, GDP_NOMINAL: { value: 5000 } }
    expect(s.debtToGdpBasis.kind).toBe('published')
    s.macroData = {}; s.currentBudget = { public_debt: 2500 }
    expect(s.debtToGdp).toBeNull(); expect(s.debtToGdpBasis).toBeNull()
  })
  it('exposes the DERIVED revenue-minus-expenditure object or null', () => {
    const s = useFiscalStore()
    s.fiscalYears = [{ fiscal_year: '2013/14', start_date: '2013-07-01', end_date: '2014-06-30' }]
    s.currentYear = '2013/14'
    s.currentBudget = { revenue_actual: 10, actual_expenditure: 15 }
    expect(s.derivedRevenueMinusExpenditure).toMatchObject({ value: -5, evidenceClass: 'DERIVED', period: { start: '2013-07-01', end: '2014-06-30' } })
    s.currentBudget = { revenue_actual: 10, actual_expenditure: null }
    expect(s.derivedRevenueMinusExpenditure).toBeNull()
  })
})

describe('enrichmentStore map layers', () => {
  it('keeps a null county value as null (previously coerced to 0)', async () => {
    api.getCountyEconomyMap = vi.fn(() => ok([{ county_code: 1, value: null }, { county_code: 2, value: '0' }, { county_code: 3, value: '5.5', is_estimated: true }]))
    api.getCountyHealthMap = api.getCountyEconomyMap
    const s = useEnrichmentStore()
    await s.fetchMapLayer('population', '2013/14')
    const v = s.mapMetricValues
    expect(v[1].value).toBeNull()
    expect(v[2].value).toBe(0)
    expect(v[3]).toMatchObject({ value: 5.5, is_estimated: true })
  })
})

describe('countyStore normalisation', () => {
  it('leaves allocation totals null when none are loaded, and never fabricates 0', async () => {
    api.getCounties = vi.fn(() => ok([
      { county_code: 1, county_name: 'A', allocation_records: 0, total_allocation: null, boundary_geojson: null },
      { county_code: 2, county_name: 'B', allocation_records: 2, total_allocation: null, total_disbursed: '0', total_revised: '7' },
    ]))
    const s = useCountyStore()
    await s.fetchCounties('2013/14')
    expect(s.counties[0].total_allocation).toBeNull()
    expect(s.counties[1].total_allocation).toBeNull()   // records exist but the amount is missing: stays missing
    expect(s.counties[1].total_disbursed).toBe(0)       // genuine reported zero
    expect(s.counties[1].total_revised).toBe(7)
  })
})
