<script setup>
import { computed, watch } from 'vue'
import { useCountyStore } from '../stores/countyStore.js'
import { useUiStore } from '../stores/uiStore.js'
import { useEnrichmentStore, ENRICHMENT_LAYERS } from '../stores/enrichmentStore.js'
import { useFiscalStore } from '../stores/fiscalStore.js'

const countyStore = useCountyStore()
const ui = useUiStore()
const enrichment = useEnrichmentStore()
const fiscal = useFiscalStore()

const BASE_LAYERS = [
  ['allocation', 'Allocation'],
  ['disbursed', 'Disbursed'],
  ['execution', 'Execution rate'],
]
const ENRICHMENT_ENTRIES = Object.entries(ENRICHMENT_LAYERS).map(([key, cfg]) => [key, cfg.label])
// Only maize is loaded in this build; other crops would return no data and are not offered.
const CROP_OPTIONS = ['maize']
const DEFAULT_LAYER = 'cgbirr_execution'
const hasAllocationData = computed(() => countyStore.counties.some((c) => Number(c.allocation_records) > 0))
const visibleBaseLayers = computed(() => (hasAllocationData.value ? BASE_LAYERS : []))


const isEnrichmentLayer = (key) => key in ENRICHMENT_LAYERS
const financeMapBasisNote = computed(() => fiscal.currentYear === '2013/14'
  ? 'FY 2013/14: derived overall absorption from county budget and expenditure totals.'
  : fiscal.currentYear === '2014/15'
    ? 'FY 2014/15: expenditure as a percentage of released funds; not the same denominator as absorption.'
    : '')
const legendLabel = computed(() => {
  const all = [...BASE_LAYERS, ...ENRICHMENT_ENTRIES]
  return all.find(([key]) => key === ui.mapLayer)?.[1] || 'Allocation'
})
const calendarYear = computed(() => {
  const start = Number.parseInt(String(fiscal.currentYear || '2014/15').slice(0, 4), 10)
  return Number.isFinite(start) ? start + 1 : 2015
})

// Fall back to a layer backed by loaded data whenever the chosen fiscal layer has none for this year.
watch([() => countyStore.counties, () => ui.mapLayer], () => {
  if (countyStore.counties.length && !hasAllocationData.value && BASE_LAYERS.some(([k]) => k === ui.mapLayer)) ui.setMapLayer(DEFAULT_LAYER)
}, { immediate: true })
const calendarMappingNote = computed(() => (isEnrichmentLayer(ui.mapLayer) && ui.mapLayer !== DEFAULT_LAYER && fiscal.currentYear)
  ? `Calendar year ${calendarYear.value} is used for FY ${fiscal.currentYear} (the year in which the fiscal year ends, 30 June). Values are not re-labelled as fiscal-year totals.` : '')

function selectLayer(key) {
  ui.setMapLayer(key)
}

watch([() => ui.mapLayer, calendarYear, () => fiscal.currentYear, () => enrichment.mapCropSelection], () => {
  if (isEnrichmentLayer(ui.mapLayer)) {
    enrichment.fetchMapLayer(ui.mapLayer, calendarYear.value, fiscal.currentYear)
  }
}, { immediate: true })
</script>
<template>
  <div class="map-hud">
    <div class="map-overlay map-title">
      <div class="eyebrow">DEVOLUTION INTELLIGENCE</div>
      <div class="map-heading">KENYA · COUNTY MAP</div>
      <div class="map-caption">{{ countyStore.counties.length || 0 }}/47 jurisdictions · FY {{ countyStore.year || '—' }}</div>
    </div>
    <div class="map-overlay map-layers">
      <template v-if="visibleBaseLayers.length"><div class="map-layers-group-label">FISCAL</div>
      <button v-for="[key, label] in visibleBaseLayers" :key="key" :class="{ active: ui.mapLayer === key }" @click="selectLayer(key)">{{ label }}</button></template>
      <div class="map-layers-group-label">DATA LAYERS</div>
      <button v-for="[key, label] in ENRICHMENT_ENTRIES" :key="key" :class="{ active: ui.mapLayer === key }" @click="selectLayer(key)">{{ label }}</button>
      <select v-if="ui.mapLayer === 'crop_yield'" v-model="enrichment.mapCropSelection" class="crop-select">
        <option v-for="c in CROP_OPTIONS" :key="c" :value="c">{{ c.replace(/_/g,' ') }}</option>
      </select>
    </div>
    <div class="map-overlay map-legend">
      <div class="legend-title">{{ legendLabel.toUpperCase() }}</div>
      <div class="gradient"/>
      <div class="legend-values"><span>LOW</span><span>HIGH</span></div>
      <div v-if="isEnrichmentLayer(ui.mapLayer)" class="legend-note">
        <span v-if="enrichment.mapMetricLoading">Loading…</span>
        <span v-else-if="!Object.keys(enrichment.mapMetricValues).length">No data for this year</span>
        <span v-else-if="ui.mapLayer === 'cgbirr_execution'">{{ financeMapBasisNote }}</span>
        <span v-else>Hatched counties = estimated, not source data</span>
        <span v-if="calendarMappingNote" class="legend-mapping" data-test="calendar-mapping"> {{ calendarMappingNote }}</span>
        <span class="legend-mapping"> Grey = no data for that county.</span>
      </div>
    </div>
  </div>
</template>
