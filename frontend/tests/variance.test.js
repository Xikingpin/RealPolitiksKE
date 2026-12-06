import { describe, it, expect } from 'vitest'
import { buildVarianceObservations, MIN_REPORTING, DISCLAIMER } from '../src/utils/variance.js'

const rows = (vals) => vals.map((v, i) => ({ county_code: i + 1, county_name: `County ${i + 1}`, execution_rate_pct: v }))

describe('buildVarianceObservations (neutral, decision A4)', () => {
  it('skips counties with missing values and never treats them as 0', () => {
    const r = buildVarianceObservations(rows([80, 82, null, 78, undefined, 90, 60, '']), '2013/14')
    expect(r.reporting).toBe(5)
    expect(r.total).toBe(8)
    expect(r.observations.every((o) => o.value !== 0 && Number.isFinite(o.value))).toBe(true)
    expect(r.observations.map((o) => o.county_code)).not.toContain(3)
  })
  it('reports insufficient coverage instead of computing from too few counties', () => {
    const r = buildVarianceObservations(rows([80, 82, 90]), '2013/14')
    expect(r.status).toBe('insufficient_coverage')
    expect(r.observations).toEqual([])
    expect(MIN_REPORTING).toBeGreaterThanOrEqual(5)
  })
  it('returns no_measure_defined for a year without a documented measure', () => {
    expect(buildVarianceObservations(rows([1, 2, 3, 4, 5, 6]), '2023/24').status).toBe('no_measure_defined')
  })
  it('describes distance from the median in percentage points, ordered by absolute difference', () => {
    const r = buildVarianceObservations(rows([80, 82, 84, 86, 88, 40, 99]), '2014/15', 3)
    expect(r.median).toBe(84)
    expect(r.observations[0].county_code).toBe(6)
    expect(r.observations[0].difference_pts).toBe(-44)
    expect(r.observations[0].text).toContain('percentage points')
    expect(r.observations).toHaveLength(3)
  })
  it('carries DERIVED evidence, pending review, the measure, and the non-assessment disclaimer', () => {
    const r = buildVarianceObservations(rows([80, 82, 84, 86, 88, 90]), '2013/14')
    expect(r.observations[0]).toMatchObject({ evidence_class: 'DERIVED', verification_status: 'PENDING_REVIEW' })
    expect(r.measure.id).toBe('derived_overall_absorption_pct')
    expect(r.disclaimer).toBe(DISCLAIMER)
    expect(DISCLAIMER).toMatch(/does not assess cause, legitimacy or conduct/)
  })
  it('contains no risk score, severity or judgemental vocabulary', () => {
    const r = buildVarianceObservations(rows([10, 80, 82, 84, 86, 99]), '2013/14')
    const blob = JSON.stringify(r).toLowerCase()
    for (const banned of ['riskscore', 'risk_score', 'suspicious', 'swallow', 'critical', 'anomal', 'fraud', 'stuck', 'severity']) {
      expect(blob).not.toContain(banned)
    }
  })
})
