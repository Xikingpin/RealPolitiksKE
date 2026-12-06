// Pure layout rules shared by App.vue, CountyMap.vue and the tests.
export const BREAKPOINTS = Object.freeze({ phone: 720, tablet: 900, desktop: 1500 })
export const DOCK_GAP = 12 // matches `right: 12px` in the stylesheet
export const BOTTOM_SHEET_RATIO = 0.46 // `height: 46vh` below the tablet breakpoint

/** closed | slideover (strategic view) | floating (county dossier) */
export function dockMode({ dockOpen, hasCounty }) {
  if (!dockOpen) return 'closed'
  return hasCounty ? 'floating' : 'slideover'
}

export function dockWidth(viewportWidth, compact = false) {
  if (viewportWidth <= BREAKPOINTS.tablet) return 0 // bottom sheet: occupies height, not width
  if (compact) return 340
  return viewportWidth <= BREAKPOINTS.desktop ? 360 : 400
}

/**
 * Leaflet padding that keeps a selected county LEFT of the dossier (and above the bottom sheet on small screens).
 * Returns { paddingTopLeft, paddingBottomRight } in pixels.
 */
export function countyMapPadding({ width, height, dockOpen = true, compact = false, margin = 40 }) {
  const base = { paddingTopLeft: [60, 60], paddingBottomRight: [60, 60] }
  if (!dockOpen) return base
  if (width <= BREAKPOINTS.tablet) {
    return { paddingTopLeft: [24, 80], paddingBottomRight: [24, Math.round(height * BOTTOM_SHEET_RATIO) + margin] }
  }
  return { paddingTopLeft: [60, 60], paddingBottomRight: [dockWidth(width, compact) + DOCK_GAP + margin, 60] }
}

export const initialHeaderCollapsed = (viewportWidth) => (typeof viewportWidth === 'number' ? viewportWidth < BREAKPOINTS.phone : false)
