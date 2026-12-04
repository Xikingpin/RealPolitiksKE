<script setup>
import { computed } from 'vue'

const props = defineProps({
  points: { type: Array, default: () => [] }, // [{ year, value, is_estimated }]
  color: { type: String, default: '#00D4FF' },
  height: { type: Number, default: 50 },
})

const W = 300
const path = computed(() => {
  const pts = props.points.filter((p) => p.value != null)
  if (pts.length < 2) return { line: '', dots: [] }
  const values = pts.map((p) => p.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const step = W / (pts.length - 1)
  const coords = pts.map((p, i) => ({
    x: i * step,
    y: props.height - 6 - ((p.value - min) / span) * (props.height - 12),
    is_estimated: p.is_estimated,
    year: p.year,
    value: p.value,
  }))
  return { line: coords.map((c) => `${c.x},${c.y}`).join(' '), dots: coords }
})
</script>
<template>
  <svg :viewBox="`0 0 ${W} ${height}`" class="mini-sparkline" preserveAspectRatio="none">
    <polyline :points="path.line" fill="none" :stroke="color" stroke-width="2"/>
    <circle v-for="d in path.dots" :key="d.year" :cx="d.x" :cy="d.y" r="2.6"
            :fill="d.is_estimated ? 'transparent' : color" :stroke="color" stroke-width="1.4"/>
  </svg>
</template>
