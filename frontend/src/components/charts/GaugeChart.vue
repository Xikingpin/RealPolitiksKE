<script setup>
import { computed } from 'vue'
const props = defineProps({ value: { type: Number, default: 0 }, noData: { type: Boolean, default: false } })
const normalized = computed(() => Math.max(0, Number(props.value || 0)))
const display = computed(() => props.noData ? '—' : `${normalized.value.toFixed(1)}%`)
const tone = computed(() => props.noData ? '#4A5C78' : normalized.value >= 80 ? '#FF4D4D' : normalized.value >= 60 ? '#FFD166' : '#4EF0C8')
const dash = computed(() => props.noData ? '0 100' : `${Math.min(100, normalized.value * 0.72)} 100`)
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
    <div v-if="noData" class="gauge-nodata">Nominal GDP not available for this fiscal year</div>
  </div>
</template>
