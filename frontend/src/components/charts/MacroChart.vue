<script setup>
import { toNumber } from '../../utils/valueState.js'
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Chart, BarController, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js'
Chart.register(BarController, CategoryScale, LinearScale, BarElement, Tooltip)
const props = defineProps({ history: { type: Array, default: () => [] }, label: { type: String, default: 'Value' } })
const canvas = ref(null)
const chartLabel = (item) => {
  const date = item?.date || item?.observation_date
  if (!date) return item?.fiscal_year || ''
  const value = String(date).slice(0, 10)
  if (/^\d{4}-12-31$/.test(value)) return value.slice(0, 4)
  const parsed = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(parsed.getTime())
    ? value
    : new Intl.DateTimeFormat('en-KE', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(parsed)
}
let chart
const render = async () => {
  await nextTick()
  if (!canvas.value) return
  chart?.destroy()
  chart = new Chart(canvas.value, {
    type: 'bar',
    data: { labels: props.history.map(chartLabel), datasets: [{ label: props.label, data: props.history.map((h) => toNumber(h.value)), backgroundColor: 'rgba(255,209,102,.78)', borderColor: '#FFD166', borderWidth: 1, borderRadius: 4 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } }, scales: { x: { ticks: { color: '#7F8FA4', maxRotation: 0 }, grid: { display: false } }, y: { ticks: { color: '#7F8FA4' }, grid: { color: 'rgba(42,59,76,.55)' } } } },
  })
}
onMounted(render)
watch(() => props.history, render, { deep: true })
onBeforeUnmount(() => chart?.destroy())
</script>
<template><div class="chart-wrap"><canvas ref="canvas" /></div></template>
