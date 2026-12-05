import { describe, it, expect } from 'vitest'
import { dockMode, dockWidth, countyMapPadding, initialHeaderCollapsed, DOCK_GAP } from '../src/utils/layout.js'

describe('dockMode', () => {
  it('strategic views are a slide-over; a selected county is a floating dossier; closed is closed', () => {
    expect(dockMode({ dockOpen: true, hasCounty: false })).toBe('slideover')
    expect(dockMode({ dockOpen: true, hasCounty: true })).toBe('floating')
    expect(dockMode({ dockOpen: false, hasCounty: true })).toBe('closed')
    expect(dockMode({ dockOpen: false, hasCounty: false })).toBe('closed')
  })
})

describe('dockWidth mirrors the stylesheet', () => {
  it('desktop 400, narrow desktop 360, compact 340, bottom sheet 0', () => {
    expect(dockWidth(1920)).toBe(400)
    expect(dockWidth(1400)).toBe(360)
    expect(dockWidth(1920, true)).toBe(340)
    expect(dockWidth(800)).toBe(0)
    expect(dockWidth(390)).toBe(0)
  })
})

describe('countyMapPadding keeps the county LEFT of the dossier', () => {
  it('desktop: right padding clears the dock + gap + margin; left padding stays small', () => {
    const p = countyMapPadding({ width: 1920, height: 1080 })
    expect(p.paddingBottomRight[0]).toBe(400 + DOCK_GAP + 40)
    expect(p.paddingTopLeft[0]).toBeLessThan(p.paddingBottomRight[0])
  })
  it('compact and narrow screens shrink the offset accordingly', () => {
    expect(countyMapPadding({ width: 1920, height: 1080, compact: true }).paddingBottomRight[0]).toBe(340 + DOCK_GAP + 40)
    expect(countyMapPadding({ width: 1400, height: 900 }).paddingBottomRight[0]).toBe(360 + DOCK_GAP + 40)
  })
  it('phone/tablet: the county is lifted above the bottom sheet (46% of the height)', () => {
    const p = countyMapPadding({ width: 390, height: 800 })
    expect(p.paddingBottomRight[1]).toBe(Math.round(800 * 0.46) + 40)
    expect(p.paddingBottomRight[0]).toBeLessThan(60)
  })
  it('a closed dock needs no offset', () => {
    expect(countyMapPadding({ width: 1920, height: 1080, dockOpen: false }).paddingBottomRight).toEqual([60, 60])
  })
})

describe('header collapse default', () => {
  it('collapsed on phones only', () => {
    expect(initialHeaderCollapsed(390)).toBe(true)
    expect(initialHeaderCollapsed(1024)).toBe(false)
    expect(initialHeaderCollapsed(undefined)).toBe(false)
  })
})
