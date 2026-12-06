<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import { useCountyStore } from '../stores/countyStore.js'
import { formatCompactKES, formatCompactNumber, formatPercent,  } from '../utils/formatters.js'
import { toNumber, maxKnown } from '../utils/valueState.js'
import { countyMapPadding } from '../utils/layout.js'
import { useUiStore } from '../stores/uiStore.js'

const ENRICHMENT_KEYS = ['population', 'gdp_per_capita', 'poverty', 'health_facilities', 'crop_yield', 'cgbirr_execution']

const props = defineProps({
  layer: { type: String, default: 'allocation' },
  selectedCode: { type: String, default: null },
  enrichmentData: { type: Object, default: () => ({}) }, // county_code -> { value, is_estimated }
})
const emit = defineEmits(['county-click'])
const countyStore = useCountyStore()
const mapEl = ref(null)
let map = null
const ui = useUiStore()
// Keep a selected county to the LEFT of the floating dossier (or above the mobile bottom sheet).
const countyFlyOptions = () => ({
  ...countyMapPadding({ width: window.innerWidth, height: window.innerHeight, dockOpen: true, compact: ui.compactMode }),
  maxZoom: 8.4,
  duration: 0.75,
})
let geoLayer = null
let tileLayer = null

const KENYA_BOUNDS = L.latLngBounds([-4.9, 33.7], [5.2, 42.3])
const geoJson = computed(() => countyStore.featureCollection)
const isEnrichment = computed(() => ENRICHMENT_KEYS.includes(props.layer))

const lerp = (a, b, t) => Math.round(a + (b - a) * t)
const NO_DATA_FILL = '#2A3647'
const colorFor = (value, max) => {
  if (value === null || value === undefined) return NO_DATA_FILL
  const t = max ? Math.min(1, Math.max(0, value / max)) : 0
  if (t <= 0.5) { const p = t * 2; return `rgb(${lerp(78, 240, p)},${lerp(240, 209, p)},${lerp(200, 102, p)})` }
  const p = (t - 0.5) * 2
  return `rgb(${lerp(255, 255, p)},${lerp(209, 77, p)},${lerp(102, 77, p)})`
}

function enrichmentEntry(code) {
  return props.enrichmentData?.[code] || null
}

const metricFor = (rowProps) => {
  if (isEnrichment.value) return toNumber(enrichmentEntry(rowProps.county_code)?.value)
  if (Number(rowProps.allocation_records || 0) === 0) return null
  const allocation = toNumber(rowProps.total_allocation)
  const disbursed = toNumber(rowProps.total_disbursed)
  if (rowProps.__layer === 'disbursed') return disbursed
  if (rowProps.__layer === 'execution') return allocation !== null && disbursed !== null && allocation > 0 ? (disbursed / allocation) * 100 : null
  return allocation
}
const maxFor = () => {
  if (isEnrichment.value) {
    const top = maxKnown(Object.values(props.enrichmentData || {}).map((v) => v.value))
    return top === null ? 1 : Math.max(top, 1)
  }
  if (props.layer === 'disbursed') return maxKnown(countyStore.counties.map((c) => c.total_disbursed)) ?? 0
  if (props.layer === 'execution') return 100
  return countyStore.maxAllocation
}

function baseStyle(feature) {
  const p = { ...(feature.properties || {}), __layer: props.layer }
  const value = metricFor(p)
  const max = maxFor()
  const isSelected = p.county_code === props.selectedCode
  const isDimmed = props.selectedCode && !isSelected
  const entry = isEnrichment.value ? enrichmentEntry(p.county_code) : null
  const isEstimated = entry?.is_estimated || (isEnrichment.value && !entry)
  return {
    color: isSelected ? '#00D4FF' : '#52677E',
    weight: isSelected ? 2.5 : 1,
    fillColor: colorFor(value, max),
    fillOpacity: isDimmed ? 0.15 : (isEstimated ? 0.32 : 0.72),
    opacity: isDimmed ? 0.35 : 1,
    dashArray: isEstimated && !isSelected ? '3,3' : null,
  }
}

function tooltipFor(p) {
  if (isEnrichment.value) {
    const entry = enrichmentEntry(p.county_code)
    const tag = !entry ? 'no data' : entry.is_estimated ? 'estimated' : 'source data'
    const known = toNumber(entry?.value) !== null
    const tag2 = !entry ? 'no data' : !known ? 'not reported' : tag
    const val = !known ? '—' : props.layer === 'crop_yield' ? `${Number(entry.value).toFixed(2)} t/ha` : formatCompactNumber(entry.value)
    return `<div class="map-tooltip"><b>${p.county_name || 'County'}</b><small>${p.county_code || ''}</small><em>${val} · ${tag2}</em></div>`
  }
  if (Number(p.allocation_records || 0) === 0) {
    return `<div class="map-tooltip"><b>${p.county_name || 'County'}</b><small>${p.county_code || ''}</small><em>— · no FY allocation data</em></div>`
  }
  const allocation = toNumber(p.total_allocation)
  const disbursed = toNumber(p.total_disbursed)
  const rate = allocation !== null && disbursed !== null && allocation > 0 ? formatPercent((disbursed / allocation) * 100, 0) : '—'
  return `<div class="map-tooltip"><b>${p.county_name || 'County'}</b><small>${p.county_code || ''}</small><em>${formatCompactKES(p.total_allocation)} · ${rate} disbursed</em></div>`
}

function redraw() {
  if (!map) return
  if (geoLayer) geoLayer.remove()
  if (!geoJson.value.features.length) return
  geoLayer = L.geoJSON(geoJson.value, {
    style: baseStyle,
    onEachFeature: (feature, layer) => {
      const p = feature.properties || {}
      layer.bindTooltip(tooltipFor(p), { sticky: true, direction: 'top' })
      layer.on({
        mouseover: () => { if (p.county_code !== props.selectedCode) layer.setStyle({ weight: 2.5, color: '#00D4FF', fillOpacity: 0.9, opacity: 1 }) },
        mouseout: () => geoLayer.resetStyle(layer),
        click: () => {
          map.flyToBounds(layer.getBounds(), countyFlyOptions())
          emit('county-click', p)
        },
      })
    },
  }).addTo(map)
}

function restyleOnly() {
  if (!geoLayer) return
  geoLayer.eachLayer((layer) => layer.setStyle(baseStyle(layer.feature)))
  geoLayer.eachLayer((layer) => layer.bindTooltip(tooltipFor(layer.feature.properties || {}), { sticky: true, direction: 'top' }))
}

function resetView() {
  map?.flyToBounds(KENYA_BOUNDS, { padding: [20, 20], duration: 0.75 })
}
defineExpose({ resetView })

onMounted(async () => {
  map = L.map(mapEl.value, { zoomControl: false, minZoom: 5, maxZoom: 10, maxBounds: KENYA_BOUNDS.pad(0.15), maxBoundsViscosity: 0.85, zoomSnap: 0.25 }).setView([-0.9, 37.8], 5.7)
  L.control.zoom({ position: 'topright' }).addTo(map)
  tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map)
  await nextTick()
  redraw()
  setTimeout(() => map?.invalidateSize(), 150)
})

watch(geoJson, redraw, { deep: true })
watch(() => props.layer, restyleOnly)
watch(() => props.enrichmentData, restyleOnly, { deep: true })
function flyToCounty(code) {
  if (!geoLayer || !map) return
  geoLayer.eachLayer((layer) => {
    if (layer.feature?.properties?.county_code === code) map.flyToBounds(layer.getBounds(), countyFlyOptions())
  })
}
watch(() => props.selectedCode, (value) => { restyleOnly(); if (!value) resetView(); else flyToCounty(value) })
onBeforeUnmount(() => { map?.remove(); map = null })
</script>
<template>
  <div class="map-frame">
    <div ref="mapEl" class="county-map"/>
    <div class="map-grid-overlay"/>
    <div v-if="countyStore.loading" class="map-loading"><i class="mdi mdi-loading mdi-spin"/> SYNCING COUNTY DATA</div>
    <div v-else-if="!geoJson.features.length" class="map-empty"><i class="mdi mdi-map-outline"/> NO COUNTY GEOMETRY</div>
  </div>
</template>
