import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import fy13 from './fixtures/county_budget_nyandarua_2013_14.json'
import fy14 from './fixtures/county_budget_nyandarua_2014_15.json'

const api = vi.hoisted(() => ({ fn: null }))
vi.mock('../src/api/index.js', () => ({ getCountyBudgetDrilldown: (...a) => api.fn(...a) }))

import CountyBudgetDrilldown from '../src/components/dossier/CountyBudgetDrilldown.vue'
import { useCountyStore } from '../src/stores/countyStore.js'
import { useFiscalStore } from '../src/stores/fiscalStore.js'
import { useUiStore } from '../src/stores/uiStore.js'

const respond = (payload) => vi.fn(() => Promise.resolve({ data: payload }))
async function mountFor(payload, { code = '018', fy = '2013/14' } = {}) {
  api.fn = respond(payload)
  const county = useCountyStore(); const fiscal = useFiscalStore()
  county.selectedCounty = { county_code: code, county_name: 'Nyandarua' }
  fiscal.currentYear = fy
  const w = mount(CountyBudgetDrilldown)
  await flushPromises()
  return w
}
beforeEach(() => setActivePinia(createPinia()))

describe('County budget drill-down (FY2013/14, real Nyandarua data)', () => {
  it('requests the selected county and fiscal year', async () => {
    await mountFor(fy13)
    expect(api.fn).toHaveBeenCalledWith('018', '2013/14')
  })

  it('shows county, explicit fiscal-year dates, and the historical/review banner', async () => {
    const w = await mountFor(fy13)
    expect(w.text()).toContain('Nyandarua · FY 2013/14')
    expect(w.get('[data-test=period]').text()).toBe('01 JUL 2013 – 30 JUN 2014')
    expect(w.get('[data-test=banner]').text()).toMatch(/Historical record, not a current statistic/)
    expect(w.get('[data-test=banner]').text()).toMatch(/await independent review/)
  })

  it('walks the path: approved budget → expenditure by arm → economic classification', async () => {
    const w = await mountFor(fy13)
    expect(w.get('[data-test="node-budget.total"] [data-test=amount]').text()).toBe('KES 3.39B')
    expect(w.get('[data-test="node-budget.total"] [data-test=amount]').attributes('title')).toBe('3,387,000,000 KES')
    for (const id of ['budget.assembly', 'budget.executive', 'exp.total', 'exp.assembly', 'exp.executive']) {
      expect(w.find(`[data-test="node-${id}"]`).exists(), id).toBe(true)
    }
    // Recurrent / development are one drill-down level deeper, revealed on demand.
    expect(w.find('[data-test="node-exp.executive.recurrent"]').exists()).toBe(false)
    await w.get('[data-test="node-exp.executive"] .bn-toggle').trigger('click')
    expect(w.get('[data-test="node-exp.executive.recurrent"] [data-test=amount]').text()).toBe('KES 1.84B')
    expect(w.get('[data-test="node-exp.executive.development"] [data-test=amount]').text()).toBe('KES 548.90M')
    expect(w.find('[data-test="section-economic"]').text()).toContain('Personnel emoluments')
    expect(w.find('[data-test="section-operations"]').exists()).toBe(true)
  })

  it('expands and collapses a node (accessible toggle with aria-expanded)', async () => {
    const w = await mountFor(fy13)
    const row = w.get('[data-test="node-econ.total"]')
    const btn = row.get('.bn-toggle')
    expect(btn.attributes('aria-expanded')).toBe('true') // economic classification opens by default
    expect(row.text()).toContain('Personnel emoluments')
    await btn.trigger('click')
    expect(btn.attributes('aria-expanded')).toBe('false')
    expect(row.text()).not.toContain('Personnel emoluments')
    await btn.trigger('click')
    expect(btn.attributes('aria-expanded')).toBe('true')
    expect(row.text()).toContain('Personnel emoluments')
  })

  it('renders a missing value as "—" and "not reported", never as zero', async () => {
    const w = await mountFor(fy13)
    const missing = w.get('[data-test="node-econ.debt_pending"]')
    expect(missing.get('[data-test=amount]').text()).toBe('—')
    expect(missing.get('[data-test=state]').text()).toBe('not reported')
    expect(missing.text()).not.toMatch(/KES 0/)
    await missing.get('.bn-evidence-btn').trigger('click')
    expect(missing.get('[data-test=evidence]').text()).toMatch(/Not stated in the loaded source data/)
  })

  it('shows source evidence: document, pages, table, dataset, row, recorded status and badges', async () => {
    const w = await mountFor(fy13)
    const row = w.get('[data-test="node-budget.total"]')
    await row.get('.bn-evidence-btn').trigger('click')
    const ev = row.get('[data-test=evidence]').text()
    expect(ev).toContain('cbirr-annual-2013-2014-1.pdf')
    expect(ev).toContain('PDF 45 · printed 28')
    expect(ev).toContain('Table 4')
    expect(ev).toContain('FY2013_14_CoB_County_Budget_And_Expenditure_By_County_Table_4_STAGING.csv')
    expect(ev).toContain('staging_source_transcribed_derived_fields_not_independently_reviewed')
    expect(row.get('[data-test=evidence-class]').text()).toBe('Class not assigned')
    expect(row.get('[data-test=verification-status]').text()).toBe('PENDING REVIEW')
  })

  it('labels derived rows DERIVED and shows formula and comparability in their evidence', async () => {
    const w = await mountFor(fy13)
    const row = w.get('[data-test="node-exp.absorption"]')
    expect(row.text()).toContain('DERIVED')
    await row.get('.bn-evidence-btn').trigger('click')
    const ev = row.get('[data-test=evidence]').text()
    expect(ev).toMatch(/derived_total_expenditure ÷ county_total_budget × 100/)
    expect(ev).toMatch(/Do not compare across years/)
    expect(row.get('[data-test=evidence-class]').text()).toBe('DERIVED')
  })

  it('states classification availability honestly (programme not available, not estimated)', async () => {
    const w = await mountFor(fy13)
    const t = w.get('[data-test=classification-availability]').text()
    expect(t).toContain('Economic classification: available')
    expect(t).toContain('Programme classification: not available')
    expect(t).toContain('not estimated')
  })

  it('lists the Table 1 vs Table 4 check descriptively and the source document with its hash', async () => {
    const w = await mountFor(fy13)
    const checks = w.get('[data-test=checks]').text()
    expect(checks).toMatch(/difference KES 34,713/)
    expect(checks).toMatch(/not an assessment of cause/)
    expect(w.get('[data-test=sources]').text()).toMatch(/SHA-256 [0-9a-f]{12}…/)
  })

  it('the Finance Archive button navigates to that tab', async () => {
    const w = await mountFor(fy13)
    const ui = useUiStore()
    const row = w.get('[data-test="node-budget.total"]')
    await row.get('.bn-evidence-btn').trigger('click')
    await row.get('.bn-archive-btn').trigger('click')
    expect(ui.activeTab).toBe('Finance Archive')
  })
})

describe('County budget drill-down (FY2014/15: sparse source)', () => {
  it('shows only reported values; missing categories are "not reported"; classifications unavailable', async () => {
    const w = await mountFor(fy14, { fy: '2014/15' })
    expect(w.get('[data-test="node-fy14.budget_total_kes"] [data-test=amount]').text()).toBe('KES 4.45B')
    expect(w.get('[data-test="node-fy14.budget_recurrent_kes"] [data-test=amount]').text()).toBe('—')
    expect(w.get('[data-test="node-fy14.total_county_expenditure_kes"] [data-test=state]').text()).toBe('not reported')
    expect(w.get('[data-test=classification-availability]').text()).toContain('Economic classification: not available')
    expect(w.get('[data-test=period]').text()).toBe('01 JUL 2014 – 30 JUN 2015')
  })
})

describe('County budget drill-down states', () => {
  it('prompts for a county when none is selected', async () => {
    api.fn = respond(fy13)
    const w = mount(CountyBudgetDrilldown); await flushPromises()
    expect(w.text()).toContain('Select a county')
    expect(api.fn).not.toHaveBeenCalled()
  })
  it('shows a not-loaded message for a year without data', async () => {
    const w = await mountFor({ success: true, data: { county: { code: '018', name: 'Nyandarua' }, fiscal_year: '2023/24', period: { start: null, end: null }, availability: 'not_loaded', sections: [], checks: [], notes: ['No county budget source data is loaded for FY 2023/24. Loaded years: 2013/14, 2014/15.'], classification_availability: {}, sources: [], review_notice: '' } }, { fy: '2023/24' })
    expect(w.get('[data-test=unavailable]').text()).toMatch(/No county budget source data is loaded/)
    expect(w.find('[data-test="section-budget"]').exists()).toBe(false)
  })
  it('shows an error state, not stale or zero data, when the request fails', async () => {
    api.fn = vi.fn(() => Promise.reject({ response: { data: { error: { message: 'County not found.' } } } }))
    const county = useCountyStore(); const fiscal = useFiscalStore()
    county.selectedCounty = { county_code: '999' }; fiscal.currentYear = '2013/14'
    const w = mount(CountyBudgetDrilldown); await flushPromises()
    expect(w.get('[data-test=error]').text()).toContain('County not found.')
  })
})
