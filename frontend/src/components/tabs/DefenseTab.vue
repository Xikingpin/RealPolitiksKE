<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Chart, BarController, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { formatCompactKES, formatCompactNumber, formatPercent } from '../../utils/formatters.js'
Chart.register(BarController, CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const fiscal = useFiscalStore()
const canvas = ref(null)
let chart
const d = computed(() => fiscal.defenseData || {})
const history = computed(() => fiscal.defenseHistory || [])
const render = async () => {
  await nextTick()
  if (!canvas.value) return
  chart?.destroy()
  chart = new Chart(canvas.value, { type: 'bar', data: { labels: history.value.map(r => r.fiscal_year), datasets: [{ label: 'Budget Allocation', data: history.value.map(r => Number(r.budget_allocation || 0) / 1e12), backgroundColor: 'rgba(239,71,111,.72)', borderColor: '#EF476F', borderWidth: 1, borderRadius: 3 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `KES ${Number(c.raw || 0).toFixed(2)}T` } } }, scales: { x: { ticks: { color: '#7F8FA4', maxRotation: 0 }, grid: { display: false } }, y: { ticks: { color: '#7F8FA4', callback: v => `KES ${v}T` }, grid: { color: 'rgba(42,59,76,.55)' } } } } })
}
onMounted(render)
watch(history, render, { deep: true })
onBeforeUnmount(() => chart?.destroy())
</script>

<template>
  <div class="section-stack">
    <div class="hero-strip"><div><div class="eyebrow">DEFENSE COMMAND</div><h1>Security Expenditure · {{ fiscal.currentYear }}</h1><p>Defense allocation, execution and personnel indicators exposed by the API.</p></div></div>
    <v-row dense>
      <v-col cols="6" md="3"><v-card class="metric-card"><div class="eyebrow">BUDGET</div><div class="metric-large">{{ formatCompactKES(d.budget_allocation) }}</div></v-card></v-col>
      <v-col cols="6" md="3"><v-card class="metric-card"><div class="eyebrow">ACTUAL</div><div class="metric-large">{{ formatCompactKES(d.actual_expenditure) }}</div></v-card></v-col>
      <v-col cols="6" md="3"><v-card class="metric-card"><div class="eyebrow">EXECUTION</div><div class="metric-large">{{ formatPercent(d.execution_rate, 1) }}</div></v-card></v-col>
      <v-col cols="6" md="3"><v-card class="metric-card"><div class="eyebrow">ACTIVE DUTY</div><div class="metric-large">{{ d.active_duty_personnel ? formatCompactNumber(d.active_duty_personnel) : '—' }}</div></v-card></v-col>
    </v-row>
    <v-card class="command-panel chart-panel"><div class="panel-heading"><div><div class="eyebrow">HISTORY</div><h2>Defense Budget Trend</h2></div></div><div class="chart-wrap tall"><canvas ref="canvas" /></div></v-card>
    <v-row dense><v-col cols="12" md="6"><v-card class="command-panel pa-4"><div class="eyebrow">COST STRUCTURE</div><div class="line-stat"><span>Personnel</span><strong>{{ formatCompactKES(d.personnel_cost) }}</strong></div><div class="line-stat"><span>Operations & Maintenance</span><strong>{{ formatCompactKES(d.operations_maintenance) }}</strong></div><div class="line-stat"><span>Development</span><strong>{{ formatCompactKES(d.development_expenditure) }}</strong></div><div class="line-stat"><span>Procurement</span><strong>{{ formatCompactKES(d.procurement_expenditure) }}</strong></div></v-card></v-col><v-col cols="12" md="6"><v-card class="command-panel pa-4"><div class="eyebrow">PERSONNEL</div><div class="line-stat"><span>Active duty</span><strong>{{ d.active_duty_personnel ? formatCompactNumber(d.active_duty_personnel) : '—' }}</strong></div><div class="line-stat"><span>Civilian</span><strong>{{ d.civilian_personnel ? formatCompactNumber(d.civilian_personnel) : '—' }}</strong></div></v-card></v-col></v-row>
  </div>
</template>
