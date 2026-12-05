<script setup>
import { computed, ref, watch } from 'vue'
import { getCountyExecutionMap } from '../api/index.js'
import { useFiscalStore } from '../stores/fiscalStore.js'
import { buildVarianceObservations } from '../utils/variance.js'
import EvidenceBadge from './EvidenceBadge.vue'

const fiscal = useFiscalStore()
const result = ref(null)
const error = ref(null)
watch(() => fiscal.currentYear, async (year) => {
  result.value = null; error.value = null
  if (!year) return
  try {
    const res = await getCountyExecutionMap(year)
    result.value = buildVarianceObservations(res?.data?.data || [], year)
  } catch (e) { error.value = e.message }
}, { immediate: true })
const open = (code) => document.dispatchEvent(new CustomEvent('county:select', { detail: { county_code: code } }))
const msg = computed(() => ({
  insufficient_coverage: 'Too few counties report this measure for the selected year to compute a meaningful comparison.',
  no_measure_defined: 'No execution measure is defined for this fiscal year.',
}[result.value?.status] || ''))
</script>
<template>
  <v-card class="command-panel" data-test="variance-panel">
    <div class="panel-heading"><div><div class="eyebrow">COMPARABILITY</div><h2>Variance observations</h2></div></div>
    <div v-if="error" class="dossier-empty">Could not load county execution data: {{ error }}</div>
    <div v-else-if="!result" class="dossier-empty">Loading…</div>
    <div v-else-if="result.status !== 'ok'" class="dossier-empty">{{ msg }}</div>
    <template v-else>
      <p class="variance-measure"><strong>Measure:</strong> {{ result.measure.label }}. {{ result.reporting }}/{{ result.total }} counties report. Measures differ by fiscal year and are not comparable across years.</p>
      <div v-for="o in result.observations" :key="o.county_code" class="record-row variance-row" role="button" tabindex="0" @click="open(o.county_code)" @keydown.enter="open(o.county_code)">
        <span>{{ o.text }}</span>
      </div>
      <EvidenceBadge :evidence="{ evidence_class: 'DERIVED', verification_status: 'PENDING_REVIEW' }" />
      <div class="gauge-note">{{ result.disclaimer }}</div>
    </template>
  </v-card>
</template>
