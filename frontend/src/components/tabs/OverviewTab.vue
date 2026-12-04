<script setup>
import { computed } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { useCountyStore } from '../../stores/countyStore.js'
import RevenueExpChart from '../charts/RevenueExpChart.vue'
import GaugeChart from '../charts/GaugeChart.vue'
import AnomalyFeed from '../AnomalyFeed.vue'
import NationalReconciliation from '../NationalReconciliation.vue'
import { formatCompactKES, formatCompactNumber, formatPercent } from '../../utils/formatters.js'

const fiscal = useFiscalStore()
const county = useCountyStore()
const budget = computed(() => fiscal.currentBudget || {})
const fmtKES = (value) => value == null ? '—' : formatCompactKES(value)
const fmtPct = (value, digits = 1) => value == null ? '—' : formatPercent(value, digits)
</script>
<template>
  <div class="section-stack dock-stack">
    <section class="hero-strip dock-hero">
      <div><div class="eyebrow">NATIONAL COMMAND OVERVIEW</div><h2>Fiscal position · FY {{ fiscal.currentYear || '—' }}</h2><p>Click any county on the map to open its dossier.</p></div>
    </section>

    <v-row dense>
      <v-col cols="6"><v-card class="metric-card"><div class="eyebrow">TAX + NON-TAX REVENUE</div><div class="metric-large">{{ fmtKES(budget.revenue_actual) }}</div></v-card></v-col>
      <v-col cols="6"><v-card class="metric-card"><div class="eyebrow">EXPENDITURE</div><div class="metric-large">{{ fmtKES(budget.actual_expenditure) }}</div></v-card></v-col>
      <v-col cols="6"><v-card class="metric-card"><div class="eyebrow">PUBLIC DEBT</div><div class="metric-large red-accent">{{ fmtKES(budget.public_debt) }}</div></v-card></v-col>
      <v-col cols="6"><v-card class="metric-card"><div class="eyebrow">GDP GROWTH</div><div class="metric-large green-accent">{{ fmtPct(fiscal.gdpGrowth,2) }}</div></v-card></v-col>
    </v-row>

    <v-card class="command-panel risk-panel"><div class="panel-heading"><div><div class="eyebrow">SOVEREIGN RISK</div><h2>Debt Exposure</h2></div><i class="mdi mdi-alert-circle-outline risk-icon"/></div><GaugeChart :value="fiscal.debtToGdp" :no-data="fiscal.nominalGdp == null || fiscal.nominalGdp <= 0 || fiscal.debtToGdp == null"/><div class="gauge-note">Published debt-to-GDP ratio where available; retained denominator and publication vintage are not recalculated.</div></v-card>

    <v-card class="command-panel fiscal-records"><div class="panel-heading"><div><div class="eyebrow">FISCAL RECORDS</div><h2>System Position</h2></div></div><div class="record-row"><span>REVENUE LESS EXPENDITURE · EXCL. BORROWING</span><strong :class="fiscal.treasuryBalance != null && fiscal.treasuryBalance<0?'red-accent':'green-accent'">{{ fmtKES(fiscal.treasuryBalance) }}</strong></div><div class="record-row"><span>EXECUTION RATE</span><strong>{{ fmtPct(fiscal.executionRate,1) }}</strong></div><div class="record-row"><span>COUNTIES LOADED</span><strong>{{ formatCompactNumber(county.counties.length) }}/47</strong></div><div class="record-row"><span>MACRO OBSERVATIONS</span><strong>{{ Object.keys(fiscal.macroData).filter((key) => key !== 'fiscal_year').length }}</strong></div></v-card>

    <v-card class="command-panel chart-panel"><div class="panel-heading"><div><div class="eyebrow">FISCAL TRAJECTORY</div><h2>Revenue vs Expenditure</h2></div></div><RevenueExpChart/></v-card>

    <NationalReconciliation class="dock-gazette" />
    <AnomalyFeed class="dock-gazette" />
  </div>
</template>
