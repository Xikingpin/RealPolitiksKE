<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch, computed } from 'vue'
import { Chart, DoughnutController, PieController, ArcElement, Tooltip, Legend } from 'chart.js'
import { useFiscalStore } from '../../stores/fiscalStore.js'

Chart.register(DoughnutController, PieController, ArcElement, Tooltip, Legend)
const canvas = ref(null)
const fiscal = useFiscalStore()
let chart
const budget = computed(() => fiscal.currentBudget || {})
const render = async () => {
  await nextTick()
  if (!canvas.value) return
  chart?.destroy()
  chart = new Chart(canvas.value, {
    type: 'doughnut',
    data: {
      labels: ['Recurrent', 'Development'],
      datasets: [{ data: [Number(budget.value.recurrent_expenditure || 0), Number(budget.value.development_expenditure || 0)], backgroundColor: ['#FFD166', '#06D6A0'], borderWidth: 1, borderColor: '#1B263B', hoverOffset: 4 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      plugins: { legend: { position: 'bottom', labels: { color: '#A8B2C8', usePointStyle: true, padding: 18 } }, tooltip: { callbacks: { label: (ctx) => `${ctx.label}: KES ${(Number(ctx.raw || 0) / 1e12).toFixed(2)}T` } } },
    },
  })
}
onMounted(render)
watch(budget, render, { deep: true })
onBeforeUnmount(() => chart?.destroy())
</script>

<template><div class="chart-wrap chart-doughnut"><canvas ref="canvas" /></div></template>
