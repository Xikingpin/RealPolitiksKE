<script setup>
import { computed } from 'vue'
import { useCountyStore } from '../../stores/countyStore.js'
import { formatCompactKES, formatPercent } from '../../utils/formatters.js'

const countyStore = useCountyStore()
const county = computed(() => countyStore.selectedCounty || {})
const summary = computed(() => county.value.allocation_summary || {})
const approved = computed(() => summary.value.approved_amount == null ? null : Number(summary.value.approved_amount))
const disbursed = computed(() => summary.value.actual_disbursed == null ? null : Number(summary.value.actual_disbursed))
const executionRate = computed(() => (approved.value > 0 && disbursed.value != null ? (disbursed.value / approved.value) * 100 : null))
const fmtMoney = (value) => value == null ? '—' : formatCompactKES(value)
const fmtPct = (value) => value == null ? '—' : formatPercent(value, 1)
const topPrograms = computed(() => [...(county.value.allocations || [])]
  .sort((a, b) => Number(b.approved_amount || 0) - Number(a.approved_amount || 0))
  .slice(0, 6))
</script>
<template>
  <div>
    <div class="dossier-head">
      <div class="eyebrow">COUNTY DOSSIER · {{ county.county_code }}</div>
      <h2>{{ county.county_name }}</h2>
      <div class="dossier-sub">{{ county.capital ? `Capital: ${county.capital} · ` : '' }}{{ county.region || 'Kenya' }}<span v-if="county.area_km2"> · {{ Number(county.area_km2).toLocaleString() }} km²</span></div>
    </div>

    <div class="dossier-metrics">
      <div><span>APPROVED</span><strong>{{ fmtMoney(approved) }}</strong></div>
      <div><span>DISBURSED</span><strong>{{ fmtMoney(disbursed) }}</strong></div>
      <div><span>EXECUTION</span><strong :class="executionRate != null && executionRate < 60 ? 'red-accent' : 'green-accent'">{{ fmtPct(executionRate) }}</strong></div>
    </div>

    <div class="dossier-section">
      <div class="dossier-section-title">Top funded programmes</div>
      <div v-if="!topPrograms.length" class="dossier-empty">No allocation programmes recorded for FY {{ county.fiscal_year }}.</div>
      <div v-for="program in topPrograms" :key="program.id" class="dossier-program">
        <div class="dossier-program-top"><strong>{{ program.program_name || program.sector || 'Unnamed programme' }}</strong><span>{{ formatCompactKES(program.approved_amount) }}</span></div>
        <div class="dossier-program-meta">{{ program.sector || 'General' }} · {{ program.allocation_type || 'Development' }}</div>
      </div>
    </div>
  </div>
</template>
