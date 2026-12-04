<script setup>
import { computed } from 'vue'
import { useEnrichmentStore } from '../../stores/enrichmentStore.js'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { formatCompactKES, formatCompactNumber, formatPercent } from '../../utils/formatters.js'
import MiniSparkline from './MiniSparkline.vue'

const enrichment = useEnrichmentStore()
const fiscal = useFiscalStore()
const data = computed(() => enrichment.countyEconomy)

const latest = (rows, key) => {
  if (!rows?.length) return null
  return rows[rows.length - 1]
}
const points = (rows, key) => (rows || []).map((r) => ({ year: r.data_year, value: Number(r[key]), is_estimated: r.is_estimated }))

const latestPopulation = computed(() => latest(data.value?.population))
const latestGdpConstant = computed(() => (data.value?.gdp || []).filter((g) => g.price_basis === 'constant_2016').slice(-1)[0])
const latestPerCapita = computed(() => latest(data.value?.gdp_per_capita))
const latestPoverty = computed(() => latest(data.value?.poverty))
const latestWorkingPop = computed(() => latest(data.value?.working_population))

const gvaYears = computed(() => Object.keys(data.value?.gva_by_activity || {}).sort())
const latestGvaYear = computed(() => gvaYears.value[gvaYears.value.length - 1])
const topActivities = computed(() => {
  const y = latestGvaYear.value
  if (!y) return []
  return (data.value.gva_by_activity[y].activities || []).slice(0, 5)
})
const maxActivityValue = computed(() => Math.max(1, ...topActivities.value.map((a) => a.value_ksh_million)))
const activityLabel = (key) => key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
</script>
<template>
  <div v-if="!data && enrichment.tabLoading" class="dossier-empty">Loading economy data…</div>
  <div v-else-if="!data" class="dossier-empty">No curated county economy dataset is loaded for FY {{ fiscal.currentYear }}.</div>
  <div v-else class="dossier-stack">

    <div class="dossier-metrics">
      <div><span>POPULATION</span><strong>{{ latestPopulation ? formatCompactNumber(latestPopulation.population) : '—' }}</strong><em v-if="latestPopulation?.is_estimated">est.</em></div>
      <div><span>REAL GDP</span><strong>{{ latestGdpConstant ? formatCompactKES(latestGdpConstant.gcp_ksh_million * 1e6) : '—' }}</strong><em v-if="latestGdpConstant?.is_estimated">est.</em></div>
      <div><span>GDP / CAPITA</span><strong>{{ latestPerCapita ? formatCompactKES(latestPerCapita.gcp_per_capita_ksh) : '—' }}</strong><em v-if="latestPerCapita?.is_estimated">est.</em></div>
    </div>

    <div class="dossier-section">
      <div class="dossier-section-title">Population trend</div>
      <MiniSparkline :points="points(data.population, 'population')" color="#00D4FF"/>
    </div>

    <div class="dossier-section">
      <div class="dossier-section-title">Poverty rate <span v-if="latestPoverty" class="dossier-inline-value" :class="latestPoverty.poverty_rate_pct > 40 ? 'red-accent' : 'green-accent'">{{ formatPercent(latestPoverty.poverty_rate_pct, 1) }}</span></div>
      <MiniSparkline :points="points(data.poverty, 'poverty_rate_pct')" color="#FFD166"/>
      <div class="dossier-caption">{{ latestPoverty?.survey_round || 'KIHBS' }} · flat-carried outside published survey years</div>
    </div>

    <div class="dossier-section" v-if="latestWorkingPop">
      <div class="dossier-section-title">Working population · {{ latestWorkingPop.data_year }}</div>
      <div class="dossier-split-bar">
        <div class="dossier-split-seg" style="background:#00D4FF" :style="{ width: (latestWorkingPop.male / latestWorkingPop.total * 100) + '%' }"/>
        <div class="dossier-split-seg" style="background:#FF9F6B" :style="{ width: (latestWorkingPop.female / latestWorkingPop.total * 100) + '%' }"/>
      </div>
      <div class="dossier-split-legend"><span>Male {{ formatCompactNumber(latestWorkingPop.male) }}</span><span>Female {{ formatCompactNumber(latestWorkingPop.female) }}</span></div>
    </div>

    <div class="dossier-section" v-if="topActivities.length">
      <div class="dossier-section-title">Top sectors by GVA · {{ latestGvaYear }}</div>
      <div v-for="a in topActivities" :key="a.activity" class="dossier-bar-row">
        <span class="dossier-bar-label">{{ activityLabel(a.activity) }}</span>
        <div class="dossier-bar-track"><div class="dossier-bar-fill" :style="{ width: (a.value_ksh_million / maxActivityValue * 100) + '%' }"/></div>
        <span class="dossier-bar-value">{{ formatCompactKES(a.value_ksh_million * 1e6) }}</span>
      </div>
    </div>
  </div>
</template>
