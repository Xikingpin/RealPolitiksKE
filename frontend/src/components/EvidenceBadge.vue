<script setup>
// Shows the two independent evidence axes. Unmapped values are stated plainly, never defaulted.
const props = defineProps({
  evidence: { type: Object, default: null },        // { evidence_class, verification_status, source_status }
  compact: { type: Boolean, default: false },
})
const cls = () => props.evidence?.evidence_class || null
const ver = () => props.evidence?.verification_status || null
const label = (v) => String(v).replaceAll('_', ' ')
</script>
<template>
  <span class="evidence-badge" :title="evidence?.source_status ? `Recorded status: ${evidence.source_status}` : 'No status recorded in the source record'">
    <span class="evidence-chip" :class="cls() ? `ev-${cls().toLowerCase()}` : 'ev-unmapped'" data-test="evidence-class">{{ cls() ? label(cls()) : 'Class not assigned' }}</span>
    <span class="evidence-chip" :class="ver() ? `vr-${ver().toLowerCase()}` : 'ev-unmapped'" data-test="verification-status">{{ ver() ? label(ver()) : (compact ? 'Review not recorded' : 'Verification not recorded') }}</span>
  </span>
</template>
