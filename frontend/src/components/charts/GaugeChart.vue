<script setup>
import { computed } from 'vue'
import { toNumber } from '../../utils/valueState.js'
const props = defineProps({ value: { type: Number, default: null }, noData: { type: Boolean, default: false } })
const known = computed(() => (props.noData ? null : toNumber(props.value)))
const missing = computed(() => known.value === null)
const normalized = computed(() => Math.max(0, known.value ?? 0))
const display = computed(() => missing.value ? '—' : `${known.value.toFixed(1)}%`)
// Neutral single tone: no unsourced severity thresholds (decision A4).
const tone = computed(() => missing.value ? '#4A5C78' : '#4EF0C8')
const dash = computed(() => missing.value ? '0 100' : `${Math.min(100, normalized.value * 0.72)} 100`)
</script>
<template>
  <div class="gauge-wrap">
    <svg viewBox="0 0 240 145" class="gauge" aria-label="Debt to GDP gauge">
      <path d="M28 119 A92 92 0 0 1 212 119" fill="none" stroke="#24364B" stroke-width="18" pathLength="100" stroke-linecap="round"/>
      <path d="M28 119 A92 92 0 0 1 212 119" fill="none" :stroke="tone" stroke-width="18" pathLength="100" stroke-linecap="round" :stroke-dasharray="dash"/>
      <line x1="120" y1="119" x2="120" y2="31" stroke="#667A91" stroke-width="2" opacity=".35"/>
    </svg>
    <div class="gauge-center"><strong :style="{color:tone}">{{ display }}</strong><span>DEBT / GDP</span></div>
    <div class="gauge-scale"><span>0</span><span>50</span><span>100+</span></div>
    <div v-if="missing" class="gauge-nodata">Ratio not available for this fiscal year</div>
  </div>
</template>
