import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import { setActivePinia, createPinia } from 'pinia'
import AppHeader from '../src/components/AppHeader.vue'
import { useFiscalStore } from '../src/stores/fiscalStore.js'
import { useUiStore } from '../src/stores/uiStore.js'

const stubs = {
  FiscalYearSelector: { template: '<div class="fy-stub" />' },
  VBtn: { template: '<button v-bind="$attrs"><slot /></button>' },
  VMenu: { template: '<div><slot name="activator" :props="{}" /></div>' },
  VCard: { template: '<div><slot /></div>' },
}
let pinia
beforeEach(() => { pinia = createPinia(); setActivePinia(pinia) })
const build = () => {
  const fiscal = useFiscalStore()
  fiscal.fiscalYears = [{ fiscal_year: '2013/14', start_date: '2013-07-01', end_date: '2014-06-30' }, { fiscal_year: '2014/15', start_date: '2014-07-01', end_date: '2015-06-30' }]
  fiscal.currentYear = '2013/14'
  fiscal.macroData = {}
  fiscal.currentBudget = { revenue_actual: 1, actual_expenditure: 2 }
  return mount(AppHeader, { global: { plugins: [pinia, createVuetify()], stubs } })
}

describe('AppHeader (M1 truthfulness + M4 behaviour)', () => {
  it('always labels the data as a historical archive with the loaded range', () => {
    const w = build()
    expect(w.text()).toContain('HISTORICAL ARCHIVE · FY 2013/14 – 2014/15')
  })
  it('shows explicit fiscal-year start and end dates', () => {
    expect(build().get('[data-test=fy-period]').text()).toBe('FY 2013/14 · 01 JUL 2013 – 30 JUN 2014')
  })
  it('has no LIVE pill and no treasury balance headline', () => {
    const w = build()
    expect(w.html()).not.toMatch(/live-pill|LIVE|TREASURY/)
  })
  it('missing metrics render as "—", not zero', () => {
    const w = build()
    const values = w.findAll('.metric-button strong').map((s) => s.text())
    expect(values.length).toBe(4)
    for (const v of values) expect(v).toBe('—')
  })
  it('collapses and expands, exposing the state to assistive technology', async () => {
    const w = build()
    const ui = useUiStore()
    ui.headerCollapsed = false
    await w.vm.$nextTick()
    const btn = w.get('[data-test=header-toggle]')
    expect(btn.attributes('aria-expanded')).toBe('true')
    expect(w.classes()).not.toContain('command-header--collapsed')
    await btn.trigger('click')
    expect(ui.headerCollapsed).toBe(true)
    expect(w.classes()).toContain('command-header--collapsed')
    expect(btn.attributes('aria-expanded')).toBe('false')
    expect(btn.attributes('aria-label')).toBe('Expand header')
  })
  it('renders the coat-of-arms watermark as decorative (aria-hidden), placeholder until the asset is supplied', async () => {
    const w = build()
    const wm = w.get('[data-test=coat-of-arms]')
    expect(wm.attributes('aria-hidden')).toBe('true')
    await wm.get('img').trigger('error')
    expect(w.find('[data-test=coa-placeholder]').exists()).toBe(true)
  })
})
