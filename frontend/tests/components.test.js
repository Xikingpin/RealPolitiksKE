import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import EvidenceBadge from '../src/components/EvidenceBadge.vue'
import DerivedMetricCard from '../src/components/DerivedMetricCard.vue'
import HeaderMetric from '../src/components/HeaderMetric.vue'
import { revenueMinusExpenditure } from '../src/utils/derived.js'

const stubs = {
  VMenu: { template: '<div><slot name="activator" :props="{}" /><div class="menu-body"><slot /></div></div>' },
  VCard: { template: '<div><slot /></div>' },
}

describe('EvidenceBadge', () => {
  it('shows class and verification as separate axes', () => {
    const w = mount(EvidenceBadge, { props: { evidence: { evidence_class: 'OFFICIAL', verification_status: 'PENDING_REVIEW', source_status: 'x' } } })
    expect(w.get('[data-test=evidence-class]').text()).toBe('OFFICIAL')
    expect(w.get('[data-test=verification-status]').text()).toBe('PENDING REVIEW')
  })
  it('states plainly when a class is unassigned instead of defaulting', () => {
    const w = mount(EvidenceBadge, { props: { evidence: { evidence_class: null, verification_status: null } } })
    expect(w.get('[data-test=evidence-class]').text()).toBe('Class not assigned')
    expect(w.get('[data-test=verification-status]').text()).toBe('Verification not recorded')
  })
  it('handles a missing evidence object', () => {
    expect(mount(EvidenceBadge).text()).toContain('Class not assigned')
  })
})

describe('DerivedMetricCard', () => {
  const fy = { fiscal_year: '2013/14', start_date: '2013-07-01', end_date: '2014-06-30' }
  it('shows DERIVED label, formula, scope, period and inputs', () => {
    const d = revenueMinusExpenditure({ revenue_actual: 928.84e9, actual_expenditure: 1139e9, source_document: 'CoB BIRR', source_table: 'Table 3.8' }, fy)
    const w = mount(DerivedMetricCard, { props: { derived: d } })
    const t = w.text()
    expect(t).toContain('DERIVED')
    expect(t).toContain('Formula')
    expect(t).toContain('Not the published fiscal deficit')
    expect(t).toContain('01 JUL 2013 – 30 JUN 2014')
    expect(t).toContain('revenue_actual')
    expect(t).toContain('-KES 210.16B')
  })
  it('refuses to show a number when an input is missing', () => {
    const w = mount(DerivedMetricCard, { props: { derived: null } })
    expect(w.find('[data-test=derived-unavailable]').exists()).toBe(true)
    expect(w.text()).not.toMatch(/KES/)
  })
})

describe('HeaderMetric', () => {
  it('renders the unavailable marker (not 0) and says no source is recorded', () => {
    const w = mount(HeaderMetric, { props: { label: 'INFLATION', display: '—', definition: 'd', entry: null }, global: { stubs } })
    expect(w.find('strong').text()).toBe('—')
    expect(w.text()).toContain('no source recorded')
    expect(w.text()).toContain('not a current statistic')
  })
  it('shows source, unit, period and notes from the record', () => {
    const entry = { unit: 'percent', source_name: 'KNBS', source_url: 'https://example.org', notes: 'Provisional', period_start: '2013-07-01', period_end: '2014-06-30' }
    const w = mount(HeaderMetric, { props: { label: 'GDP GROWTH', display: '5.70%', definition: 'd', entry }, global: { stubs } })
    const t = w.text()
    expect(t).toContain('KNBS'); expect(t).toContain('percent'); expect(t).toContain('Provisional'); expect(t).toContain('01 JUL 2013 – 30 JUN 2014')
    expect(w.get('a').attributes('rel')).toContain('noopener')
  })
  it('labels a calculated ratio as DERIVED with its formula', () => {
    const w = mount(HeaderMetric, { props: { label: 'DEBT / GDP', display: '50.1%', definition: 'd', entry: null, basis: { kind: 'derived', formula: 'public_debt ÷ nominal GDP × 100' } }, global: { stubs } })
    expect(w.text()).toContain('Calculated by the platform (DERIVED)')
    expect(w.text()).toContain('public_debt ÷ nominal GDP')
    expect(w.get('[data-test=evidence-class]').text()).toBe('DERIVED')
  })
})
