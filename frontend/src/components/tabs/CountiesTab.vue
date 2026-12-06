<script setup>
import { computed, ref } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { useCountyStore } from '../../stores/countyStore.js'
import { useUiStore } from '../../stores/uiStore.js'
import { useEnrichmentStore } from '../../stores/enrichmentStore.js'
import { formatCompactKES, formatCompactNumber, formatPercent } from '../../utils/formatters.js'
import { toNumber, maxKnown } from '../../utils/valueState.js'

const fiscal = useFiscalStore()
const county = useCountyStore()
const ui = useUiStore()
const enrichment = useEnrichmentStore()
const query = ref('')
const region = ref('All')

const LABELS = {
  allocation: 'Allocation', disbursed: 'Disbursed', execution: 'Execution rate', population: 'Population',
  gdp_per_capita: 'GDP per capita', poverty: 'Poverty rate', health_facilities: 'Health facilities',
  crop_yield: 'Maize yield (t/ha)', cgbirr_execution: 'Budget execution (CGBIRR)',
}
const layerLabel = computed(() => LABELS[ui.mapLayer] || 'Allocation')

function valueOf(c) {
  const layer = ui.mapLayer
  if (layer === 'allocation') return { value: c.allocation_records > 0 ? toNumber(c.total_allocation) : null, estimated: false }
  if (layer === 'disbursed') return { value: c.allocation_records > 0 ? toNumber(c.total_disbursed) : null, estimated: false }
  if (layer === 'execution') {
    const a = toNumber(c.total_allocation)
    const d = toNumber(c.total_disbursed)
    return { value: c.allocation_records > 0 && a !== null && d !== null && a > 0 ? (d / a) * 100 : null, estimated: false }
  }
  const e = enrichment.mapMetricValues?.[c.county_code]
  return e ? { value: toNumber(e.value), estimated: !!e.is_estimated } : { value: null, estimated: false }
}
function fmt(v) {
  if (toNumber(v) === null) return '—'
  const layer = ui.mapLayer
  if (['allocation', 'disbursed', 'gdp_per_capita'].includes(layer)) return formatCompactKES(v)
  if (['execution', 'poverty', 'cgbirr_execution'].includes(layer)) return formatPercent(v, 1)
  if (layer === 'crop_yield') return `${Number(v).toFixed(2)} t/ha`
  return formatCompactNumber(v)
}

const regions = computed(() => ['All', ...Array.from(new Set(county.counties.map((c) => c.region).filter(Boolean))).sort()])
const rows = computed(() => county.counties
  .map((c) => ({ ...c, ...valueOf(c) }))
  .filter((c) => region.value === 'All' || c.region === region.value)
  .filter((c) => {
    const q = query.value.trim().toLowerCase()
    return !q || String(c.county_name).toLowerCase().includes(q) || String(c.county_code).includes(q)
  })
  .sort((a, b) => (b.value ?? -1) - (a.value ?? -1)))
const maxValue = computed(() => Math.max(1, maxKnown(rows.value.map((r) => r.value)) ?? 1))

function select(c) { county.fetchCounty(c.county_code, fiscal.currentYear) }
</script>

<template>
  <div class="section-stack">
    <div class="hero-strip"><div><div class="eyebrow">DEVOLUTION</div><h1>County Intelligence · {{ fiscal.currentYear }}</h1><p>Ranked by <strong>{{ layerLabel }}</strong>. Change the map layer to re-rank; select a county here or on the map to open its dossier.</p></div></div>

    <div class="filter-bar">
      <div class="filter-search"><i class="mdi mdi-magnify" /><input v-model="query" placeholder="Search county name or code…" aria-label="Search counties" /></div>
      <div class="filter-chips"><button v-for="r in regions" :key="r" class="filter-chip" :class="{ active: region === r }" @click="region = r">{{ r }}</button></div>
      <span class="filter-count">{{ rows.length }} of {{ county.counties.length }}</span>
    </div>

    <ol class="cty-list">
      <li v-for="(c, i) in rows" :key="c.county_code">
        <button class="cty-row" @click="select(c)">
          <span class="cty-rank">{{ String(i + 1).padStart(2, '0') }}</span>
          <span><span class="cty-name">{{ c.county_name }}</span><span class="cty-region">{{ c.region || 'Kenya' }} · {{ c.county_code }}</span></span>
          <span class="cty-value">{{ fmt(c.value) }}<em v-if="c.estimated" class="est-inline">est.</em></span>
          <i class="mdi mdi-chevron-right" />
          <span class="cty-bar"><span :style="{ width: ((c.value || 0) / maxValue * 100) + '%' }" /></span>
        </button>
      </li>
    </ol>
    <div v-if="!rows.length" class="chart-empty"><i class="mdi mdi-map-search-outline" /><span>No counties match your filters.</span></div>
  </div>
</template>
