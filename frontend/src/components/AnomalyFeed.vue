<script setup>
import { computed } from 'vue'
import { useCountyStore } from '../stores/countyStore.js'
import { flagCounties } from '../utils/flags.js'
import { formatCompactKES } from '../utils/formatters.js'

const county = useCountyStore()
// const enrichment = useEnrichmentStore()
const SEVC = { critical: '#ff4d5e', high: '#ffb84d', medium: '#7a8699' }

const hasAssessableData = computed(() => county.counties.some((item) => Number(item.allocation_records || 0) > 0))
const flags = computed(() => hasAssessableData.value ? flagCounties(county.counties).slice(0, 8) : [])
const atRisk = computed(() => flags.value.reduce((s, f) => s + (f.amount || 0), 0))

function open(code) {
  // reuses your existing click path so the map zoom behaves identically
  document.dispatchEvent(new CustomEvent('county:select', { detail: { county_code: code } }))
}
</script>

<template>
  <v-card class="command-panel">
    <div class="panel-heading">
      <div><div class="eyebrow red-accent">FISCAL INTEGRITY RADAR</div><h2>Anomaly feed</h2></div>
      <div class="metric-large" style="font-size:20px">{{ hasAssessableData ? formatCompactKES(atRisk) : '—' }}<div class="eyebrow" style="margin-top:2px">{{ hasAssessableData ? 'FLAGGED AT RISK' : 'NOT ASSESSED' }}</div></div>
    </div>
    <div v-if="!hasAssessableData" class="dossier-empty">No curated FY {{ county.year || '2013/14' }} county allocation or release data is loaded, so fiscal anomalies cannot yet be assessed.</div>
    <div v-else-if="!flags.length" class="dossier-empty">No anomalies detected against the loaded county allocation data.</div>
    <div v-for="f in flags" :key="f.rule + f.county_code" class="record-row" style="cursor:pointer" @click="open(f.county_code)">
      <span><i :style="{ color: SEVC[f.sev] }" class="mdi mdi-circle" style="font-size:8px;margin-right:6px"/>{{ f.county }} · {{ f.title }}</span>
      <strong :style="{ color: SEVC[f.sev] }">{{ formatCompactKES(f.amount) }}</strong>
    </div>
    <div v-if="hasAssessableData" class="gauge-note">{{ flags.length }} active flags · click a row to open the county dossier</div>
  </v-card>
</template>