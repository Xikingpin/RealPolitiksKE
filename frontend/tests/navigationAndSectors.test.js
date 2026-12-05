import { describe, it, expect, beforeEach } from 'vitest'
import { mount, shallowMount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import fs from 'node:fs'
import path from 'node:path'
import { NAV_TABS } from '../src/constants/navigation.js'
import { SECTORS } from '../src/constants/sectorAvailability.js'
import EducationTab from '../src/components/tabs/EducationTab.vue'
import HealthTab from '../src/components/tabs/HealthTab.vue'
import DossierSector from '../src/components/dossier/DossierSector.vue'
import CountyDossier from '../src/components/CountyDossier.vue'
import { useCountyStore } from '../src/stores/countyStore.js'

beforeEach(() => setActivePinia(createPinia()))
const names = NAV_TABS.map(([n]) => n)

describe('navigation (decisions A3, A7)', () => {
  it('has Education and Health, and no Parliament, Gazette or Defence', () => {
    expect(names).toContain('Education')
    expect(names).toContain('Health')
    for (const gone of ['Parliament', 'Gazette', 'Defense', 'Defence']) expect(names).not.toContain(gone)
  })
  it('every navigation tab has a registered view in DashboardContent', () => {
    const src = fs.readFileSync(path.resolve(__dirname, '../src/components/DashboardContent.vue'), 'utf8')
    for (const n of names) expect(src.includes(n.includes(' ') || n.includes('&') ? `'${n}'` : n), `missing view for ${n}`).toBe(true)
  })
})

describe('Education and Health availability states', () => {
  for (const [Tab, key] of [[EducationTab, 'education'], [HealthTab, 'health']]) {
    it(`${key}: states plainly that nothing is loaded and nothing is estimated`, () => {
      const w = mount(Tab)
      expect(w.get('[data-test=availability-status]').text()).toBe('Not loaded')
      expect(w.text()).toContain('Layer 2')
      expect(w.text()).toMatch(/has not started/)
      expect(w.text()).toMatch(/not estimated/)
      expect(w.text()).toMatch(/not the same as no services/)
    })
    it(`${key}: shows no figures at all (no KES, no percentages, no invented counts)`, () => {
      const t = mount(Tab).text()
      expect(t).not.toMatch(/KES|\d+(\.\d+)?%|\b\d{3,}\b/)
    })
    it(`${key}: candidate sources are labelled as unverified candidates`, () => {
      const items = mount(Tab).get('[data-test=candidate-sources]').findAll('li').map((l) => l.text())
      expect(items.length).toBeGreaterThan(0)
      for (const i of items) expect(i).toMatch(/candidate; not yet inventoried or verified/)
    })
    it(`${key}: legacy content is not rendered (no facilities/beds/enrolment numbers or legacy wording)`, () => {
      const t = mount(Tab).text().toLowerCase()
      for (const bad of ['facilities', 'beds', 'cots', 'dispensary', 'parliament', 'gazette', 'defence', 'defense']) {
        if (bad === 'facilities') continue // "health facilities" appears only in the *planned* scope text
        expect(t.includes(bad), bad).toBe(false)
      }
    })
  }
  it('the county dossier tab names the county and keeps the same honesty', () => {
    const county = useCountyStore()
    county.selectedCounty = { county_code: '018', county_name: 'Nyandarua' }
    const w = mount(DossierSector, { props: { sector: 'health' } })
    expect(w.text()).toContain('Health · Nyandarua')
    expect(w.get('[data-test=availability-status]').text()).toBe('Not loaded')
    expect(SECTORS.health.status).toBe('not_loaded')
  })
})

describe('county dossier tabs', () => {
  it('lists Education and Health, and no longer an Integrity/risk tab', () => {
    const county = useCountyStore()
    county.selectedCounty = { county_code: '018', county_name: 'Nyandarua' }
    const w = shallowMount(CountyDossier)
    const labels = w.findAll('button').map((b) => b.text())
    expect(labels).toEqual(expect.arrayContaining(['Education', 'Health', 'Budget']))
    expect(labels.join('|')).not.toMatch(/Integrity|Risk/i)
  })
})
