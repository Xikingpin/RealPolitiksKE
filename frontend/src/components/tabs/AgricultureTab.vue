<script setup>
import { toNumber, maxKnown, sumKnown } from '../../utils/valueState.js'
import { computed, onMounted, ref, watch } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { useUiStore } from '../../stores/uiStore.js'
import { useEnrichmentStore } from '../../stores/enrichmentStore.js'
import { getNationalCropSeries, getCountyCropMap, getNationalLivestock } from '../../api/index.js'
import { formatCompactNumber } from '../../utils/formatters.js'
import ChartContainer from '../charts/ChartContainer.vue'
import MiniSparkline from '../dossier/MiniSparkline.vue'

const fiscal = useFiscalStore()
const ui = useUiStore()
const enrichment = useEnrichmentStore()

const CROPS = [
  ['maize', 'Maize'], ['sorghum', 'Sorghum'], ['finger_millet', 'Finger millet'], ['pearl_millet', 'Pearl millet'],
  ['dry_beans', 'Dry beans'], ['cowpeas', 'Cowpeas'], ['green_grams', 'Green grams'], ['pigeon_peas', 'Pigeon peas'],
  ['irish_potatoes', 'Irish potatoes'], ['sweet_potatoes', 'Sweet potatoes'],
]
const crop = ref('maize')
const series = ref([])
const countyRows = ref([])
const livestockRows = ref([])
const loading = ref(true)
const error = ref('')

const year = computed(() => {
  const selected = String(fiscal.currentYear || '2014/15')
  const start = Number.parseInt(selected.slice(0, 4), 10)
  return Number.isFinite(start) ? start + 1 : 2015
})
const cropLabel = computed(() => CROPS.find(([k]) => k === crop.value)?.[1] || crop.value)

async function load() {
  loading.value = true
  error.value = ''
  const [s, c, l] = await Promise.allSettled([
    getNationalCropSeries(crop.value),
    getCountyCropMap(crop.value, year.value),
    getNationalLivestock(year.value),
  ])
  series.value = s.status === 'fulfilled' ? (s.value.data.data || []) : []
  countyRows.value = c.status === 'fulfilled' ? (c.value.data.data || []) : []
  livestockRows.value = l.status === 'fulfilled' ? (l.value.data.data || []) : []
  if (s.status === 'rejected' && c.status === 'rejected') error.value = 'Could not reach the agriculture API.'
  loading.value = false
}
onMounted(load)
watch([crop, year], load)
watch(crop, (v) => { enrichment.mapCropSelection = v })

function showOnMap() {
  enrichment.mapCropSelection = crop.value
  ui.setMapLayer('crop_yield')
}

const points = computed(() => series.value.map((r) => ({ year: r.data_year, value: toNumber(r.production_tonnes), is_estimated: !!r.any_estimated })))
const current = computed(() => series.value.find((r) => Number(r.data_year) === year.value) || null)
const peak = computed(() => maxKnown(points.value.map((p) => p.value)) ?? 0)
const growers = computed(() => countyRows.value.filter((r) => Number(r.production_tonnes) > 0).length)
const topCounties = computed(() => {
  const rows = countyRows.value
    .map((r) => ({ code: r.county_code, name: r.county_name, value: toNumber(r.production_tonnes) }))
    .filter((r) => r.value !== null && r.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 8)
  const max = Math.max(1, ...rows.map((r) => r.value))
  return rows.map((r) => ({ ...r, pct: (r.value / max) * 100 }))
})

const livestockEstimated = computed(() => livestockRows.value.some((r) => r.any_estimated))
const livestockTotals = computed(() => {
  const m = {}
  for (const r of livestockRows.value) m[`${r.species_group}.${r.metric}`] = toNumber(r.total)
  const sum = (keys) => sumKnown(keys.map((k) => m[k])).total
  const rows = [
    ['Cattle', sum(['cattle_sheep_goats.cattle_dairy', 'cattle_sheep_goats.cattle_beef'])],
    ['Goats', sum(['cattle_sheep_goats.goats_dairy', 'cattle_sheep_goats.goats_meat'])],
    ['Sheep', sum(['cattle_sheep_goats.sheep_wool', 'cattle_sheep_goats.sheep_hair'])],
    ['Poultry', sum(['pigs_rabbits_poultry.chicken_broilers', 'pigs_rabbits_poultry.chicken_layers', 'pigs_rabbits_poultry.chicken_indigenous', 'pigs_rabbits_poultry.chicken_dual_purpose'])],
    ['Donkeys', sum(['donkeys_camels_hives.donkeys'])],
    ['Camels', sum(['donkeys_camels_hives.camels'])],
    ['Pigs', sum(['pigs_rabbits_poultry.pigs'])],
    ['Rabbits', sum(['pigs_rabbits_poultry.rabbits'])],
    ['Beehives', sum(['donkeys_camels_hives.hives_log', 'donkeys_camels_hives.hives_ktbh', 'donkeys_camels_hives.hives_lang', 'donkeys_camels_hives.hives_box'])],
  ].filter(([, v]) => v !== null && v > 0)
  const max = Math.max(1, ...rows.map(([, v]) => v))
  return rows.map(([label, value]) => ({ label, value, pct: (value / max) * 100 }))
})
</script>

<template>
  <div class="section-stack">
    <div class="hero-strip">
      <div>
        <div class="eyebrow">AGRICULTURE</div>
        <h1>Crops &amp; Livestock</h1>
        <p>County maize area, production and yield are sourced by calendar year. The selected FY uses the latest calendar-year observation within that FY (FY2013/14 → 2014; FY2014/15 → 2015). These are calendar-year statistics, not fiscal-year totals; the source attribution and review status remain visible.</p>
      </div>
    </div>

    <div class="ag-controls">
      <label class="ag-select-wrap">
        <span class="eyebrow">CROP</span>
        <select v-model="crop" class="dossier-select" aria-label="Select crop">
          <option v-for="[key, label] in CROPS" :key="key" :value="key">{{ label }}</option>
        </select>
      </label>
      <button class="btn-outline" @click="showOnMap"><i class="mdi mdi-map-search-outline" /> Show {{ cropLabel }} on map</button>
    </div>

    <div class="tile-grid">
      <div class="tile"><span class="eyebrow">PRODUCTION · {{ year }}</span><strong class="mono">{{ current ? formatCompactNumber(current.production_tonnes) + ' t' : '—' }}</strong><em v-if="current?.any_estimated" class="est-flag">estimated</em></div>
      <div class="tile"><span class="eyebrow">CULTIVATED AREA</span><strong class="mono">{{ current ? formatCompactNumber(current.area_ha) + ' ha' : '—' }}</strong></div>
      <div class="tile"><span class="eyebrow">COUNTIES GROWING</span><strong class="mono">{{ growers }} / 47</strong></div>
      <div class="tile"><span class="eyebrow">WEIGHTED YIELD</span><strong class="mono">{{ current?.yield_tonnes_per_ha == null ? '—' : Number(current.yield_tonnes_per_ha).toFixed(2) + ' t/ha' }}</strong></div>
    </div>

    <ChartContainer eyebrow="TREND" :title="`${cropLabel} — national production, 2013–2015`" :data="points" :loading="loading" :error="error"
      caption="Published calendar-year observations. County data source is the KNBS/NIPFN-hosted workbook with underlying source attributed to Kilimodata; this is not the same measure as KNBS marketed maize output."
      empty-reason="No production series for this crop.">
      <div class="trend-wrap">
        <MiniSparkline :points="points" color="#4EF0C8" :height="120" />
        <div class="trend-axis"><span>{{ points[0]?.year }}</span><span>peak {{ formatCompactNumber(peak) }} t</span><span>{{ points[points.length - 1]?.year }}</span></div>
      </div>
    </ChartContainer>

    <ChartContainer eyebrow="GEOGRAPHY" :title="`Top producing counties · ${year}`" :data="topCounties" :loading="loading"
      empty-reason="This crop is not recorded in any county for the selected year.">
      <div v-for="c in topCounties" :key="c.code" class="dossier-bar-row">
        <span class="dossier-bar-label">{{ c.name }}</span>
        <div class="dossier-bar-track"><div class="dossier-bar-fill" :style="{ width: c.pct + '%' }" /></div>
        <span class="dossier-bar-value">{{ formatCompactNumber(c.value) }} t</span>
      </div>
    </ChartContainer>

    <ChartContainer eyebrow="LIVESTOCK" :title="`National herd &amp; flock · ${year}`" :data="livestockTotals" :loading="loading"
      :caption="livestockRows.length ? (livestockEstimated ? 'Some livestock values are estimates; consult the source record.' : 'Source values for the selected calendar year.') : `No livestock observations are loaded for calendar year ${year}.`"
      empty-reason="No livestock records for the selected year.">
      <div v-for="l in livestockTotals" :key="l.label" class="dossier-bar-row">
        <span class="dossier-bar-label">{{ l.label }}</span>
        <div class="dossier-bar-track"><div class="dossier-bar-fill" style="background:#FFD166" :style="{ width: l.pct + '%' }" /></div>
        <span class="dossier-bar-value">{{ formatCompactNumber(l.value) }}</span>
      </div>
    </ChartContainer>
  </div>
</template>
