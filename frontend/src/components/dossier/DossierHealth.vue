<script setup>
import { computed } from 'vue'
import { useEnrichmentStore } from '../../stores/enrichmentStore.js'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { formatCompactNumber } from '../../utils/formatters.js'

const enrichment = useEnrichmentStore()
const fiscal = useFiscalStore()
const health = computed(() => (enrichment.countyHealth || [])[0] || null)

const CATEGORY_LABELS = ['Dispensary', 'Medical Clinic', 'Stand Alone', 'Health Centre', 'Medical Centre', 'Nursing Home', 'Primary Care Hospitals', 'Secondary/Tertiary Hospitals']
const breakdown = computed(() => {
  const raw = health.value?.category_breakdown?.raw_values_in_column_order
  if (!Array.isArray(raw)) return []
  // last value is the total, drop it for the per-category display
  return raw.slice(0, -1).map((v, i) => ({ label: CATEGORY_LABELS[i] || `Category ${i + 1}`, value: v }))
})
const maxCategory = computed(() => Math.max(1, ...breakdown.value.map((b) => b.value || 0)))
</script>
<template>
  <div v-if="!health && enrichment.tabLoading" class="dossier-empty">Loading health data…</div>
  <div v-else-if="!health" class="dossier-empty">No curated county health-facility data is loaded for FY {{ fiscal.currentYear }}.</div>
  <div v-else class="dossier-stack">
    <div class="dossier-metrics">
      <div><span>TOTAL FACILITIES</span><strong>{{ formatCompactNumber(health.total_facilities) }}</strong><em v-if="health.is_estimated">est.</em></div>
      <div><span>BEDS</span><strong>{{ health.beds != null ? formatCompactNumber(health.beds) : '—' }}</strong></div>
      <div><span>COTS</span><strong>{{ health.cots != null ? formatCompactNumber(health.cots) : '—' }}</strong></div>
    </div>

    <div class="dossier-section">
      <div class="dossier-section-title">Facility mix · {{ health.data_year }}</div>
      <div v-for="b in breakdown" :key="b.label" class="dossier-bar-row">
        <span class="dossier-bar-label">{{ b.label }}</span>
        <div class="dossier-bar-track"><div class="dossier-bar-fill" style="background:#4EF0C8" :style="{ width: ((b.value || 0) / maxCategory * 100) + '%' }"/></div>
        <span class="dossier-bar-value">{{ b.value != null ? b.value : '—' }}</span>
      </div>
      <div class="dossier-caption">Individual category counts are indicative — the source table leaves a cell blank rather than 0 for a missing facility type, which makes exact column alignment uncertain for a few counties. Treat "Total Facilities" above as the reliable figure.</div>
    </div>
  </div>
</template>
