<script setup>
import EvidenceBadge from './EvidenceBadge.vue'
import { formatCompactKES, formatFiscalPeriod, UNAVAILABLE } from '../utils/formatters.js'
defineProps({ derived: { type: Object, default: null }, title: { type: String, default: 'Tax and non-tax revenue less expenditure' } })
</script>
<template>
  <div class="derived-card" data-test="derived-card">
    <div class="eyebrow">{{ title }} · DERIVED</div>
    <template v-if="derived">
      <div class="derived-value mono">{{ formatCompactKES(derived.value) }}</div>
      <EvidenceBadge :evidence="{ evidence_class: derived.evidenceClass, verification_status: 'PENDING_REVIEW' }" />
      <dl class="metric-facts">
        <dt>Formula</dt><dd>{{ derived.formula }}</dd>
        <dt>Scope</dt><dd>{{ derived.scope }}</dd>
        <dt>Period</dt><dd>FY {{ derived.period.label || UNAVAILABLE }} · {{ formatFiscalPeriod({ start_date: derived.period.start, end_date: derived.period.end }) }}</dd>
        <dt>Inputs</dt>
        <dd><div v-for="i in derived.inputs" :key="i.name">{{ i.name }} = {{ formatCompactKES(i.value) }}<template v-if="i.source"> · {{ i.source }}</template><template v-if="i.table"> · {{ i.table }}</template></div></dd>
      </dl>
    </template>
    <p v-else class="dossier-empty" data-test="derived-unavailable">Not calculated: one or more inputs are not available for this fiscal year.</p>
  </div>
</template>
