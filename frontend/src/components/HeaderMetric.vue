<script setup>
import { computed } from 'vue'
import EvidenceBadge from './EvidenceBadge.vue'
import { formatDate, UNAVAILABLE } from '../utils/formatters.js'

const props = defineProps({
  label: { type: String, required: true },
  display: { type: String, default: UNAVAILABLE },
  tone: { type: String, default: 'cyan' },
  icon: { type: String, default: 'mdi-information-outline' },
  definition: { type: String, default: '' },
  entry: { type: Object, default: null },         // macro-data record (value, unit, source_name, notes, period…)
  basis: { type: Object, default: null },         // optional { kind: 'published'|'derived', formula }
})
const period = computed(() => {
  const e = props.entry
  if (!e) return UNAVAILABLE
  if (e.period_start && e.period_end) return `${formatDate(e.period_start, { timeZone: 'UTC' })} – ${formatDate(e.period_end, { timeZone: 'UTC' })}`
  return e.date ? formatDate(e.date, { timeZone: 'UTC' }) : UNAVAILABLE
})
</script>
<template>
  <v-menu location="bottom" :close-on-content-click="false" max-width="360">
    <template #activator="{ props: menu }">
      <button v-bind="menu" class="metric-unit metric-button" :class="`metric-${tone}`" :aria-label="`${label}: ${display}. Show definition and source`">
        <i class="mdi" :class="icon" aria-hidden="true" />
        <div><span class="metric-label">{{ label }}</span><strong>{{ display }}</strong></div>
      </button>
    </template>
    <v-card class="metric-popover">
      <div class="eyebrow">{{ label }}</div>
      <p class="metric-def">{{ definition }}</p>
      <dl class="metric-facts">
        <dt>Value</dt><dd>{{ display }}<template v-if="entry?.unit"> · {{ entry.unit }}</template></dd>
        <dt>Period</dt><dd>{{ period }}</dd>
        <dt>Source</dt>
        <dd>
          <template v-if="entry?.source_name">{{ entry.source_name }}<template v-if="entry.source_url"> · <a :href="entry.source_url" target="_blank" rel="noopener noreferrer">link</a></template></template>
          <template v-else>{{ UNAVAILABLE }} (no source recorded)</template>
        </dd>
        <template v-if="basis"><dt>Basis</dt><dd>{{ basis.kind === 'published' ? 'Published ratio' : 'Calculated by the platform (DERIVED)' }}<template v-if="basis.formula"> — {{ basis.formula }}</template></dd></template>
        <dt>Notes</dt><dd>{{ entry?.notes || UNAVAILABLE }}</dd>
      </dl>
      <EvidenceBadge :evidence="basis?.kind === 'derived' ? { evidence_class: 'DERIVED', verification_status: 'PENDING_REVIEW' } : entry?.evidence" />
      <p class="metric-note">Historical record for the fiscal year selected; not a current statistic.</p>
    </v-card>
  </v-menu>
</template>
