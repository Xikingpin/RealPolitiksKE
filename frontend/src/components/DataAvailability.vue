<script setup>
import { SECTOR_NOTE } from '../constants/sectorAvailability.js'
defineProps({
  sector: { type: Object, required: true },
  scope: { type: String, default: '' }, // e.g. a county name
})
const LABEL = { not_loaded: 'Not loaded', partial: 'Partially loaded', available: 'Available' }
</script>
<template>
  <section class="data-availability" :aria-label="`${sector.title} data availability`" data-test="data-availability">
    <div class="eyebrow">DATA AVAILABILITY · LAYER 2</div>
    <h3>{{ sector.title }}<template v-if="scope"> · {{ scope }}</template></h3>
    <span class="evidence-chip ev-unmapped" data-test="availability-status">{{ LABEL[sector.status] }}</span>
    <p>{{ sector.summary }}</p>
    <h4 class="da-h">Available now</h4>
    <ul data-test="available-now"><li v-for="t in sector.availableNow" :key="t">{{ t }}</li></ul>
    <h4 class="da-h">Planned (not started)</h4>
    <ul data-test="planned"><li v-for="t in sector.planned" :key="t">{{ t }}</li></ul>
    <h4 class="da-h">Candidate sources</h4>
    <ul data-test="candidate-sources"><li v-for="t in sector.candidateSources" :key="t">{{ t }}</li></ul>
    <p class="metric-note">{{ SECTOR_NOTE }}</p>
  </section>
</template>
