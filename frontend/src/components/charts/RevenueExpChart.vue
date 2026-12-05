<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Chart, LineController, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler } from 'chart.js'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { toNumber } from '../../utils/valueState.js'

Chart.register(LineController, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)
const canvas = ref(null)
const fiscal = useFiscalStore()
let chart
const rows = computed(() => fiscal.budgetHistory || [])
const labels = computed(() => rows.value.map((r) => r.fiscal_year))
const toTrillions = (value) => { const n = toNumber(value); return n === null ? null : n / 1e12 }

const render = async () => {
  await nextTick()
  if (!canvas.value) return
  chart?.destroy()
  const selectedIndex = labels.value.indexOf(fiscal.currentYear)
  chart = new Chart(canvas.value, {
    type: 'line',
    data: {
      labels: labels.value,
      datasets: [
        { label: 'Revenue', data: rows.value.map((r) => toTrillions(r.revenue_actual)), borderColor: '#FFD166', backgroundColor: 'rgba(255,209,102,.08)', tension: .32, fill: true, pointRadius: 2.5, pointHoverRadius: 5 },
        { label: 'Expenditure', data: rows.value.map((r) => toTrillions(r.actual_expenditure)), borderColor: '#EF476F', backgroundColor: 'rgba(239,71,111,.04)', tension: .32, fill: true, pointRadius: 2.5, pointHoverRadius: 5 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { labels: { color: '#A8B2C8', boxWidth: 12, usePointStyle: true } },
        tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: KES ${ctx.parsed.y.toFixed(2)}T` } },
      },
      scales: {
        x: { ticks: { color: '#7F8FA4', maxRotation: 0 }, grid: { color: 'rgba(42,59,76,.55)' } },
        y: { ticks: { color: '#7F8FA4', callback: (v) => `KES ${v}T` }, grid: { color: 'rgba(42,59,76,.55)' }, beginAtZero: true },
      },
    },
  })
  if (selectedIndex >= 0) chart.setActiveElements([{ datasetIndex: 0, index: selectedIndex }, { datasetIndex: 1, index: selectedIndex }])
}

onMounted(render)
watch([rows, () => fiscal.currentYear], render, { deep: true })
onBeforeUnmount(() => chart?.destroy())
</script>

<template><div class="chart-wrap"><canvas ref="canvas" /></div></template>
